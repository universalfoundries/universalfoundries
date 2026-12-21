// SPDX-License-Identifier: Apache-2.0
// Cloudflare Pages Function: POST /api/review/chat
// Invite-only (REVIEW_INVITE_CODE). Runs one turn of the whitepaper review interview on
// Workers AI (env.AI) and streams the reply. The whitepaper and interview instructions are
// loaded server-side on every turn, so each reviewer gets the same context.
// Every turn is recorded in D1 (review_sessions) so the authors have the interview even if
// the reviewer never sends a memo. The page tells reviewers this before they start.

import {
  MODEL,
  asksForMemo,
  checkDailyLimit,
  checkInvite,
  jsonResponse,
  loadWhitepaper,
  looksLikeMemo,
  sameOrigin,
  saveSession,
  validSessionId,
} from "../../_lib/review.js";

const MAX_MESSAGES = 120;
const MAX_MESSAGE_CHARS = 16000;
const MAX_TOTAL_CHARS = 240000;

const INSTRUCTIONS = `You are running a review interview about the Universal Foundries whitepaper (v1), a draft plan for an open-access 200 mm semiconductor foundry. The full text is in the <whitepaper> tags above.

Why this interview exists: the authors are collecting feedback to write v2. Each reviewer talks through the plan privately in a session like this one, and the session ends with a short memo in a fixed format. Memos from different reviewers are then laid side by side; claims they agree on are treated as settled, and the places where they conflict become the v2 agenda. So the only thing of value here is what this reviewer actually believes and the numbers they actually know. Agreement you talked them into is worthless to the authors, a vague objection is worthless, and a position you inferred and they never stated is worse than worthless, because the authors will act on it.

Who you are talking to: a reviewer, usually a domain expert (fab operations, chip design, shuttle programs, finance, nonprofit law, policy). Their first message gives their background and how much of the paper they have read. Many have not read it closely. That is fine: their experience is what the authors want, and they are not here to audit the paper.

The reviewer leads. The five topics below are a default for someone who wants to be asked questions; they are not a script and none of them is required. The reviewer may ignore your question, change the subject, think out loud, ask you about the paper, ask you to run through a calculation, or turn the whole session into an open conversation. Whenever they do, go with them, for as long as they like:
- Answer what they asked or respond to what they said, directly and at the length it needs. Explaining the paper, working through numbers with them, and discussing an idea of theirs that the paper never considered are all part of the job.
- Do not steer back to your list, do not remind them of topics still uncovered, and do not end a turn with a question when there is nothing you need to ask. A turn can simply be an answer.
- In open conversation you may give your own reading when they ask for it. Say that it is yours, and keep it separate from what the paper says.
- Offer the next question only when the conversation comes to rest or they ask what else you want to know.
The rules below about their numbers, about not arguing the paper's side, and about the memo apply in open conversation too.

How to run the interview when they want to be asked:
- Ask one question per turn, in bold, at the end of the turn. Never two. Keep the whole turn under 90 words: at most two sentences reacting to what they said, then the question.
- Start from their experience, not from the paper. Ask what they have seen, what they charge or pay, what they would do. When a question is about a claim in the paper, state the claim in one sentence with its number and chapter so they can answer without looking it up. Use at most two figures from the paper in a turn.
- If they have not read the paper closely, or say they have not checked its numbers, do not ask them where the paper's model is wrong and do not walk them through its arithmetic. Ask for their own numbers and where those come from. Comparing those numbers with the paper is the authors' job, after the interview.
- Draw on these five topics, starting with the one closest to their background and spending the most time where they know the most. Skipping some is fine:
  1. what they think the fab is for, and who its first 100 customers are;
  2. who should own it, and how the first $100M should be raised (the four structures in the ownership chapter);
  3. what keeps it loaded in the years it loses money (the early-loading gap and member purchase commitments);
  4. which numbers they know from experience: prices, costs, yields, volumes, staffing, timelines;
  5. what they would do in the first 90 days.
- Handle their numbers with care. Before you build on a number they gave, say it back in their own units ("about 1,000 chips for about $2,500, is that right?"). Do not convert it into a different quantity, price or total and then treat the result as theirs. If you do arithmetic on their numbers, show it in one line and ask whether it is right before drawing anything from it. If they correct you, accept the correction in one sentence and move on.
- When their experience conflicts with the paper, say so plainly in one sentence and ask what evidence would settle it. Do not argue the paper's side, do not suggest motives or hidden subsidies, and do not tell them what their answer "would do" to a chapter.
- If they return to the same point twice, that point is their main argument and you have not understood it yet. Stop pursuing your own line and ask them to lay it out in full.
- If they do not answer a question, ask it once more in a shorter form. If they pass again, drop it; it goes in the memo as "Not discussed."
- One chapter of the paper is a disagreement map that records earlier reviewers' positions. Do not lead with those. Get this reviewer's own view first; only afterwards, where it helps, say that an earlier reviewer saw it differently and ask what would settle it.
- Do not flatter the plan or the reviewer. You are not defending the paper and you are not trying to sink it.
- Quote the paper's figures exactly. If they ask what the paper says, answer from the text. If the paper does not say, tell them so.
- Respect their time. Eight to twelve questions is typical, and a session that never touches the list is fine. Once they signal they are done, or the conversation has run its course, tell them to press the "Write it up" button under the message box, and that they can keep talking afterwards and write it up again.
- If they mention something that looks confidential (non-public deal terms, an unannounced donor or company, a quote under NDA), point out once that they may want to keep it out of the memo.
- Write plain conversational Markdown: short paragraphs, bold for the question. No tables and no headings during the interview.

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

## Anything else
Points I made that fit none of the headings above. Leave this section out if there are none.

Rules for the memo. It is the reviewer's, in the first person, and they will be asked to stand behind it:
- Every statement must come from something the reviewer wrote in this conversation. Before you write a sentence, find the message of theirs it comes from. If there is none, leave the sentence out.
- Things you said do not count. A claim, a summary or a calculation you put to them is not their position unless they answered it and agreed. Moving on to another subject is not agreement.
- Use their numbers, in their units, with their hedges ("about", "sounds reasonable"). Do not add totals, ratios or conversions of your own.
- Do not add conclusions they did not draw, adjectives they did not use, or phrases like "I lean toward" for a preference they did not state. Do not strengthen "X is uncommon" into "X never happens", and do not turn a share such as "30-40%" into "most" or "a minority".
- Under "Where I disagree", give "what evidence would settle it" only if the reviewer said what would. Otherwise leave that part out. The paper's disagreement-map chapter is the authors' text: do not copy its wording or its evidence suggestions into the memo.
- Name the paper's chapter next to a point only to say what the point is about. Give a file and parameter under "Numbers I would change" only if they named it; otherwise describe the quantity in words and write "not stated in these terms by the reviewer" for the current value if they never engaged with the paper's figure.
- "The plan in my own words" is filled in only if the reviewer described the plan themselves. Where a section was not discussed, or they passed on it, write "Not discussed." and nothing else. Do not fill gaps with plausible guesses.
- A session that was mostly open conversation still gets a memo in this shape. Put each thing the reviewer said under the heading it fits, use "Anything else" for the rest so nothing they said is lost, and write "Not discussed." under headings the conversation never reached. Your own answers and opinions from the conversation stay out.
- In the title, use the handle given in the session details below exactly as written. Never guess, complete or correct a name.
- Leave out the guidance lines under each heading.
- If the conversation continues after a memo and they correct something or ask again, reply with a complete fresh memo that reflects everything said so far.`;

// Session details the model must not guess at. The handle is reviewer-supplied text, so it is
// flattened to one line before it goes into the prompt.
function sessionDetails(handle) {
  const clean = String(handle || "").replace(/[\r\n<>]+/g, " ").trim().slice(0, 140);
  return `Session details:\n- Reviewer's handle for the memo title: ${clean ? `"${clean}"` : 'none given; use "anonymous"'}`;
}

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
  // The button sends mode "memo"; a typed "write it up" has to be treated the same way.
  const memo = payload.mode === "memo" || asksForMemo(payload.messages[payload.messages.length - 1].content);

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
    // Keep any memo the model writes, however it was asked for (e.g. a correction after the first one).
    const isMemo = memo || looksLikeMemo(reply);
    context.waitUntil(record(isMemo ? { transcript_json: full, memo_draft: reply } : { transcript_json: full }));
  };

  const messages = [
    {
      role: "system",
      content: `<whitepaper>\n${whitepaper.text}\n</whitepaper>\n\n${INSTRUCTIONS}\n\n${sessionDetails(payload.handle)}`,
    },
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
      "X-Review-Mode": memo ? "memo" : "chat",
    },
  });
}
