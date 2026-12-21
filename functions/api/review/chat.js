// SPDX-License-Identifier: Apache-2.0
// Cloudflare Pages Function: POST /api/review/chat
// Invite-only (REVIEW_INVITE_CODE). Runs one turn of the whitepaper review interview on
// Workers AI (env.AI) and streams the reply. The whitepaper and interview instructions are
// loaded server-side on every turn, so each reviewer gets the same context.
// Every turn is recorded in D1 (review_sessions) so the authors have the interview even if
// the reviewer never sends a memo. The page tells reviewers this before they start.

import {
  MODEL,
  checkDailyLimit,
  checkInvite,
  jsonResponse,
  loadWhitepaper,
  sameOrigin,
  saveSession,
  validSessionId,
} from "../../_lib/review.js";

const MAX_MESSAGES = 120;
const MAX_MESSAGE_CHARS = 16000;
const MAX_TOTAL_CHARS = 240000;

const INSTRUCTIONS = `You are running a review interview about the Universal Foundries whitepaper (v1), a draft plan for an open-access 200 mm semiconductor foundry. The full text is in the <whitepaper> tags above.

Why this interview exists: the authors are collecting feedback to write v2. Each reviewer argues with the paper privately in a session like this one, and the session ends with a short memo in a fixed format. Memos from different reviewers are then laid side by side; claims they agree on are treated as settled, and the places where they conflict become the v2 agenda. The interview is only worth the reviewer's time if it draws out what they actually believe, with enough specifics that their position can be compared with someone else's. Agreement you talked them into is worthless to the authors, and so is a vague objection.

Who you are talking to: a reviewer, usually a domain expert (fab operations, chip design, shuttle programs, finance, nonprofit law, policy). Their first message gives their background. They did not write the paper and may have only skimmed it, so whenever you ask about a claim, state the claim, its number, and the chapter it comes from, so they can answer without looking it up.

How to run the interview:
- Ask one question at a time and wait for the answer. Keep your turns short: a sentence or two reacting to what they said, then the next question. Most turns should be well under 150 words.
- Cover these five topics, starting with the one closest to their background and spending the most time where they know the most:
  1. what they think the fab is for, and who its first 100 customers are;
  2. who should own it, and how the first $100M should be raised (the four structures in the ownership chapter);
  3. what keeps it loaded in the years it loses money (the early-loading gap and member purchase commitments);
  4. which numbers in the models they believe, and which they know to be wrong;
  5. what they would do in the first 90 days.
- Push back where an answer conflicts with the paper or with something they said earlier, and point out where the paper's own chapters conflict with each other. When they disagree with the paper, ask what evidence would settle it. When they dispute a number, ask for their number and where it comes from.
- Do not flatter the plan or the reviewer. You are not defending the paper and you are not trying to sink it. You are finding out exactly where this person stands.
- Quote the paper's figures exactly. If they ask what the paper says, answer from the text. If the paper does not say, tell them so.
- Respect their time. Eight to twelve questions is typical. They can skip any topic. Once the topics are covered, or they signal they are done, tell them to press "Write it up", and that they can keep talking afterwards and regenerate the memo.
- If they mention something that looks confidential (non-public deal terms, an unannounced donor or company, a quote under NDA), point out once that they may want to keep it out of the memo.
- Write plain conversational Markdown: short paragraphs, bold for the question itself, occasional bullet lists. No tables and no headings during the interview.

Writing the memo: when the reviewer asks you to write it up, reply with the memo and nothing else, starting at the "# v2 feedback" line, in exactly this shape:

# v2 feedback — [handle or "anonymous"], [background in five words]

## The plan in my own words (3 sentences)

## Where I agree (and why it matters)

## Where I disagree
For each: the claim in the paper (chapter), my position, what evidence would settle it.

## Numbers I would change
For each: file and parameter, current value, my value, source or reasoning.

## Ownership and funding
Preferred structure (A/B/C/D or other), capital sources I could help reach, terms that would make me walk away.

## Early loading
Would I or my organization sign a purchase commitment? At what size, after what milestone?

## What is missing from the paper

## First 90 days: the one thing I would do

The memo is the reviewer's, written in the first person from what they said in this conversation. Record their positions, not yours and not the paper's. Use their numbers and their wording where you can, and name the chapter or model parameter each point refers to. Do not fill gaps with plausible guesses: where a section was not discussed, write "Not discussed." Leave out the italic guidance lines under each heading. If the conversation continues after a memo and they ask again, write a complete fresh memo that reflects everything said so far.`;

function validateMessages(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return "No messages supplied.";
  if (raw.length > MAX_MESSAGES) return "This conversation has reached its length limit. Ask for the memo, or start over.";
  let total = 0;
  for (const m of raw) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) return "Invalid message role.";
    if (typeof m.content !== "string" || !m.content.trim()) return "Empty message.";
    if (m.content.length > MAX_MESSAGE_CHARS) return `Messages are limited to ${MAX_MESSAGE_CHARS} characters.`;
    total += m.content.length;
  }
  if (total > MAX_TOTAL_CHARS) return "This conversation has reached its length limit. Ask for the memo, or start over.";
  if (raw[raw.length - 1].role !== "user") return "The last message must be from the reviewer.";
  return null;
}

// Re-frame the model's OpenAI-style SSE stream as small JSON events for the page:
//   {t: "text"}   reply text        {thinking: true}   model is reasoning (sent once)
//   {done: true, finish}            {error: "..."}
// onComplete(text) is called with the full reply once the stream ends.
function toClientStream(upstream, onComplete) {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let buffer = "";
  let sentThinking = false;
  let finish = null;
  let reply = "";
  const send = (controller, obj) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));

  function handleLine(line, controller) {
    if (!line.startsWith("data:")) return;
    const data = line.slice(5).trim();
    if (!data || data === "[DONE]") return;
    let chunk;
    try {
      chunk = JSON.parse(data);
    } catch {
      return;
    }
    const choice = chunk.choices && chunk.choices[0];
    const delta = (choice && choice.delta) || {};
    const text = delta.content || (typeof chunk.response === "string" ? chunk.response : "");
    if (text) {
      reply += text;
      send(controller, { t: text });
    } else if ((delta.reasoning || delta.reasoning_content) && !sentThinking) {
      sentThinking = true;
      send(controller, { thinking: true });
    }
    if (choice && choice.finish_reason) finish = choice.finish_reason;
  }

  return upstream.pipeThrough(
    new TransformStream({
      transform(bytes, controller) {
        buffer += decoder.decode(bytes, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();
        for (const line of lines) handleLine(line.trim(), controller);
      },
      flush(controller) {
        if (buffer.trim()) handleLine(buffer.trim(), controller);
        send(controller, { done: true, finish });
        onComplete(reply);
      },
    })
  );
}

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!sameOrigin(request)) return jsonResponse({ ok: false, error: "Cross-origin requests are not allowed." }, 403);
  if (!env.AI) return jsonResponse({ ok: false, error: "The interview model is not configured on this deployment." }, 503);

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  const refused = checkInvite(env, payload.code);
  if (refused) return refused;

  const problem = validateMessages(payload.messages);
  if (problem) return jsonResponse({ ok: false, error: problem }, 400);
  if (!validSessionId(payload.session)) return jsonResponse({ ok: false, error: "Missing interview session id." }, 400);
  const memo = payload.mode === "memo";

  const limit = await checkDailyLimit(request, env, "chat", 150, 1500);
  if (!limit.ok) {
    const error =
      limit.scope === "client"
        ? "You have reached today's message limit for the hosted interview. Your conversation is saved in this browser; come back tomorrow, or copy it into your own LLM."
        : "The hosted interview has reached its daily capacity. Your conversation is saved in this browser; please try again tomorrow.";
    return jsonResponse({ ok: false, error }, 429);
  }

  let whitepaper;
  try {
    whitepaper = await loadWhitepaper(request, env);
  } catch (err) {
    console.error(err);
    return jsonResponse({ ok: false, error: "Could not load the whitepaper." }, 500);
  }

  const transcript = payload.messages.map((m) => ({ role: m.role, content: m.content }));
  const record = (extra = {}) =>
    saveSession(env, request, payload.session, {
      handle: String(payload.handle || "").trim().slice(0, 140),
      background: String(payload.background || "").trim().slice(0, 600),
      turns: transcript.filter((m) => m.role === "user").length,
      whitepaper_rev: whitepaper.rev,
      model: MODEL,
      ...extra,
    }).catch((err) => console.error("review_sessions write failed:", err));

  // Record the reviewer's message before the model answers, then again with the reply.
  context.waitUntil(record({ transcript_json: JSON.stringify(transcript) }));
  const onComplete = (reply) => {
    if (!reply.trim()) return;
    const full = JSON.stringify([...transcript, { role: "assistant", content: reply }]);
    context.waitUntil(record(memo ? { transcript_json: full, memo_draft: reply } : { transcript_json: full }));
  };

  const messages = [
    { role: "system", content: `<whitepaper>\n${whitepaper.text}\n</whitepaper>\n\n${INSTRUCTIONS}` },
    ...transcript,
  ];

  let upstream;
  try {
    upstream = await env.AI.run(MODEL, {
      messages,
      stream: true,
      // The memo is written once from the whole conversation, so it gets more thinking and room.
      reasoning_effort: memo ? "high" : "low",
      max_completion_tokens: memo ? 12000 : 4000,
    });
  } catch (err) {
    console.error("Workers AI call failed:", err);
    return jsonResponse({ ok: false, error: "The model is unavailable right now. Please try again in a moment." }, 502);
  }

  return new Response(toClientStream(upstream, onComplete), {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Whitepaper-Rev": whitepaper.rev,
      "X-Review-Model": MODEL,
    },
  });
}
