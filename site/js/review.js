// SPDX-License-Identifier: Apache-2.0
// Hosted whitepaper review interview (review.html).
// Each turn is sent to /api/review/chat, which adds the whitepaper and interview instructions
// server-side and records the interview. A copy in localStorage lets the reviewer resume.

const STORAGE_KEY = "uf-review-v1";
const CHAT_ENDPOINT = "/api/review/chat";
const SUBMIT_ENDPOINT = "/api/review/submit";

const $ = (id) => document.getElementById(id);
const startPanel = $("start-panel");
const chatPanel = $("chat-panel");
const memoPanel = $("memo-panel");
const chatLog = $("chat-log");
const composer = $("composer");
const input = $("composer-input");
const sendBtn = $("send-btn");
const stopBtn = $("stop-btn");
const memoBtn = $("memo-btn");
const memoText = $("memo-text");
const submitStatus = $("submit-status");
const startStatus = $("start-status");

// messages: [{ role, content, kind? }]  kind "memo" marks a drafted memo
const EMPTY = { session: "", code: "", background: "", handle: "", read: "", messages: [], memo: "", rev: "", submitted: false };

// A typed request for the memo. Kept in step with asksForMemo() in functions/_lib/review.js.
const WRITE_UP_RE =
  /^\W*(?:ok(?:ay)?\W+)?(?:please\W+)?(?:now\W+)?write\s+(?:(?:it|this|that|the memo|my memo)\s+up|up\s+(?:the|my)\s+memo)\W*(?:please|now|thanks)?\W*$/i;
const MEMO_TITLE_RE = /^\s*#\s*v2 feedback\b/i;
let state = { ...EMPTY };
let busy = false;
let abortController = null;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && Array.isArray(saved.messages)) state = { ...state, ...saved };
    if (state.messages.length && !state.session) state.session = crypto.randomUUID();
  } catch (_) {}
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

/* ---------- minimal, escaped Markdown rendering for model replies ---------- */

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function inline(s) {
  return escapeHtml(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
}

function renderMarkdown(text) {
  const out = [];
  let para = [];
  let list = null;
  const flushPara = () => {
    if (para.length) out.push(`<p>${para.join("<br>")}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) out.push(`<${list.tag}>${list.items.map((i) => `<li>${i}</li>`).join("")}</${list.tag}>`);
    list = null;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (!line.trim()) {
      flushPara();
      flushList();
    } else if (heading) {
      flushPara();
      flushList();
      const tag = heading[1].length <= 2 ? "h3" : "h4";
      out.push(`<${tag}>${inline(heading[2])}</${tag}>`);
    } else if (bullet || numbered) {
      flushPara();
      const tag = bullet ? "ul" : "ol";
      if (list && list.tag !== tag) flushList();
      if (!list) list = { tag, items: [] };
      list.items.push(inline((bullet || numbered)[1]));
    } else if (list && /^\s{2,}\S/.test(raw)) {
      list.items[list.items.length - 1] += `<br>${inline(line.trim())}`;
    } else {
      flushList();
      para.push(inline(line));
    }
  }
  flushPara();
  flushList();
  return out.join("");
}

/* ---------- rendering ---------- */

function messageNode(m) {
  const el = document.createElement("div");
  if (m.role === "user") {
    el.className = "msg msg-user";
    el.textContent = m.display || m.content;
  } else if (m.kind === "memo") {
    el.className = "msg msg-assistant msg-note";
    el.textContent = "Memo drafted. It is in the editor below.";
  } else {
    el.className = "msg msg-assistant";
    el.innerHTML = renderMarkdown(m.content);
  }
  return el;
}

function scrollToEnd() {
  const last = chatLog.lastElementChild;
  if (last) last.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function render() {
  const started = state.messages.length > 0;
  startPanel.hidden = started;
  chatPanel.hidden = !started;
  memoPanel.hidden = !state.memo;
  chatLog.replaceChildren(...state.messages.map(messageNode));
  if (state.memo && memoText.value !== state.memo) memoText.value = state.memo;
  $("invite-code").value = state.code;
  $("background").value = state.background;
  $("handle").value = state.handle;
  if (state.read) $("read-level").value = state.read;
  updateControls();
}

function updateControls() {
  const answers = state.messages.filter((m) => m.role === "user").length;
  sendBtn.disabled = busy;
  sendBtn.hidden = busy;
  stopBtn.hidden = !busy;
  // The first user message is the background, so require at least one real answer.
  memoBtn.disabled = busy || answers < 2;
  memoBtn.textContent = state.memo ? "Write it up again" : "Write it up";
}

function showNote(message) {
  const el = document.createElement("div");
  el.className = "msg msg-assistant msg-note";
  el.textContent = message;
  chatLog.append(el);
  scrollToEnd();
}

function showError(message, retry) {
  const el = document.createElement("div");
  el.className = "msg msg-error";
  const span = document.createElement("span");
  span.textContent = message;
  el.append(span);
  if (retry) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-outline btn-sm";
    btn.textContent = "Try again";
    btn.addEventListener("click", () => {
      el.remove();
      retry();
    });
    el.append(btn);
  }
  chatLog.append(el);
  scrollToEnd();
}

/* ---------- talking to the model ---------- */

// Sends state.messages (which must end with a user message) and streams the reply.
async function requestReply(mode) {
  if (busy) return;
  busy = true;
  abortController = new AbortController();
  updateControls();

  const node = document.createElement("div");
  node.className = "msg msg-assistant msg-note";
  node.textContent = mode === "memo" ? "Writing your memo. This can take a minute…" : "Reading…";
  chatLog.append(node);
  scrollToEnd();

  let text = "";
  let finished = false;
  let failure = null;

  try {
    const res = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: abortController.signal,
      body: JSON.stringify({
        mode,
        code: state.code,
        session: state.session,
        handle: state.handle,
        background: state.background,
        messages: state.messages.map(({ role, content }) => ({ role, content })),
      }),
    });

    if (!res.ok || !res.body) {
      const body = await res.json().catch(() => ({}));
      const error = new Error(body.error || `The interview service returned an error (${res.status}).`);
      error.invite = res.status === 401;
      throw error;
    }
    state.rev = res.headers.get("X-Whitepaper-Rev") || state.rev;
    if (res.headers.get("X-Review-Mode") === "memo") mode = "memo";

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let pending = false;
    const paint = () => {
      pending = false;
      if (mode === "memo") return;
      node.className = "msg msg-assistant";
      node.innerHTML = renderMarkdown(text);
    };

    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        let event;
        try {
          event = JSON.parse(line.slice(5));
        } catch (_) {
          continue;
        }
        if (event.t) {
          text += event.t;
          if (!pending) {
            pending = true;
            requestAnimationFrame(paint);
          }
        } else if (event.thinking && !text && mode !== "memo") {
          node.textContent = "Thinking…";
        } else if (event.error) {
          throw new Error(event.error);
        } else if (event.done) {
          finished = true;
        }
      }
    }
    if (!finished || !text.trim()) throw new Error("The reply was cut off before it finished.");
  } catch (err) {
    failure = err;
  }

  busy = false;
  abortController = null;
  node.remove();

  if (failure && failure.invite) {
    rejectInvite(failure.message);
    return;
  }
  if (failure) {
    const stopped = failure.name === "AbortError";
    updateControls();
    showError(stopped ? "Stopped." : failure.message || "Something went wrong.", () => requestReply(mode));
    return;
  }

  const reply = { role: "assistant", content: text.trim() };
  // The model also writes a memo when asked in conversation, e.g. to correct the last one.
  // That goes to the editor too, unless it would overwrite edits the reviewer has made there.
  const unprompted = mode !== "memo" && MEMO_TITLE_RE.test(reply.content);
  const keepEdits = unprompted && memoEdited();
  const isMemo = mode === "memo" || (unprompted && !keepEdits);
  if (isMemo) {
    reply.kind = "memo";
    state.memo = extractMemo(reply.content);
    state.submitted = false;
  }
  state.messages.push(reply);
  save();
  render();
  if (keepEdits) {
    showNote("That is a new draft. The memo you edited below is unchanged; press Write it up again to replace it.");
  }
  if (isMemo) {
    memoPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    scrollToEnd();
    input.focus({ preventScroll: true });
  }
}

// A refused code on the opening message sends the reviewer back to the start form.
// Mid-conversation (the code was rotated) the conversation is kept and a new code is asked for.
function rejectInvite(message) {
  state.code = "";
  if (state.messages.length <= 1) {
    state.messages = [];
    save();
    render();
    startStatus.className = "form-status show info";
    startStatus.textContent = `${message} Check the code in your invitation and try again.`;
    $("invite-code").focus();
    return;
  }
  save();
  updateControls();
  const mode = pendingMode();
  showError("Your invite code is no longer valid.", () => {
    const code = window.prompt("Enter your invite code to continue:");
    if (code) {
      state.code = code.trim();
      save();
    }
    requestReply(mode);
  });
}

function pendingMode() {
  const last = state.messages[state.messages.length - 1];
  return last && (/Reply with only the feedback memo/.test(last.content) || WRITE_UP_RE.test(last.content)) ? "memo" : "chat";
}

// Drop any preamble before the memo's title line.
function extractMemo(text) {
  const at = text.search(/^# /m);
  return (at > 0 ? text.slice(at) : text).trim();
}

function sendUser(content, display, mode = "chat") {
  const message = { role: "user", content };
  if (display) message.display = display;
  state.messages.push(message);
  save();
  render();
  scrollToEnd();
  requestReply(mode);
}

/* ---------- events ---------- */

startPanel.addEventListener("submit", (e) => {
  e.preventDefault();
  const background = $("background").value.trim();
  const code = $("invite-code").value.trim();
  if (!background || !code) return;
  startStatus.className = "form-status";
  state.code = code;
  state.session = crypto.randomUUID();
  state.background = background;
  state.handle = $("handle").value.trim();
  state.read = $("read-level").value;
  const read = {
    closely: "I have read the paper closely.",
    skimmed: "I have skimmed the paper.",
    no: "I have not read the paper yet.",
  }[state.read];
  sendUser(
    `I am reviewing the Universal Foundries whitepaper as someone with this background: ${background}\n\n${read}\n\nStart the interview.`,
    `My background: ${background}`
  );
});

composer.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || busy) return;
  // Typing "write it up" does what the button does.
  if (WRITE_UP_RE.test(text)) {
    input.value = "";
    writeItUp();
    return;
  }
  input.value = "";
  sendUser(text);
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    composer.requestSubmit();
  }
});

stopBtn.addEventListener("click", () => abortController && abortController.abort());

function memoEdited() {
  return Boolean(state.memo) && memoText.value.trim() !== extractMemo(lastMemo());
}

memoBtn.addEventListener("click", writeItUp);

function writeItUp() {
  if (busy) return;
  if (memoEdited() && !window.confirm("Writing it up again replaces the memo below, including your edits. Continue?")) {
    return;
  }
  // Fold in anything typed but not yet sent.
  const extra = input.value.trim();
  input.value = "";
  const signature = state.handle ? `Sign the memo as: ${state.handle}.` : "Sign the memo as anonymous.";
  const ask = `Write it up. ${signature} Reply with only the feedback memo in the required Markdown format.`;
  sendUser(extra ? `${extra}\n\n${ask}` : ask, extra ? `${extra}\n\nWrite it up.` : "Write it up.", "memo");
}

function lastMemo() {
  for (let i = state.messages.length - 1; i >= 0; i--) {
    if (state.messages[i].kind === "memo") return state.messages[i].content;
  }
  return "";
}

$("reset-btn").addEventListener("click", () => {
  if (!window.confirm("Start over? This clears the conversation from this browser and begins a new interview.")) return;
  if (abortController) abortController.abort();
  state = { ...EMPTY, code: state.code };
  save();
  memoText.value = "";
  submitStatus.className = "form-status";
  render();
});

memoText.addEventListener("input", () => {
  state.memo = memoText.value;
  save();
});

$("copy-btn").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText(memoText.value);
    btn.textContent = "Copied";
  } catch (_) {
    memoText.select();
    btn.textContent = "Press Ctrl/Cmd+C";
  }
  setTimeout(() => (btn.textContent = "Copy"), 1800);
});

$("download-btn").addEventListener("click", () => {
  const blob = new Blob([memoText.value], { type: "text/markdown;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "universal-foundries-v2-feedback.md";
  a.click();
  URL.revokeObjectURL(a.href);
});

function setStatus(kind, message) {
  submitStatus.className = `form-status show ${kind}`;
  submitStatus.textContent = message;
}

$("submit-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("submit-btn");
  const memo = memoText.value.trim();
  if (!memo) return;
  if (state.submitted && !window.confirm("You already sent a memo from this browser. Send this version as well?")) return;

  btn.disabled = true;
  setStatus("info", "Sending…");
  try {
    const res = await fetch(SUBMIT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        memo,
        code: state.code,
        session: state.session,
        handle: state.handle,
        background: state.background,
        contact: $("contact").value.trim(),
        website: $("website").value,
        whitepaper_rev: state.rev,
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.ok) throw new Error(body.error || `Could not send the memo (${res.status}).`);
    state.submitted = true;
    save();
    setStatus("ok", "Sent. Thank you. Your memo goes into the disagreement map for v2.");
  } catch (err) {
    setStatus("info", `${err.message || "Could not send the memo."} Your memo is still saved here; you can copy or download it.`);
  } finally {
    btn.disabled = false;
  }
});

load();
// An invite link can carry the code (/review?code=...). Keep it, then drop it from the address bar.
const url = new URL(window.location.href);
if (url.searchParams.has("code")) {
  state.code = url.searchParams.get("code").trim() || state.code;
  save();
  url.searchParams.delete("code");
  history.replaceState(null, "", url.pathname + url.search + url.hash);
}
// A reply that was interrupted by closing the tab leaves a trailing user message: offer to resume.
render();
if (state.messages.length && state.messages[state.messages.length - 1].role === "user") {
  const mode = pendingMode();
  showError("The last reply did not finish.", () => requestReply(mode));
}
