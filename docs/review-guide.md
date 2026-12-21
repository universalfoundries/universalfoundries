# Reviewing the Whitepaper with an LLM

> **Status: Process note (December 2026).** How we are collecting feedback on v1 so it can be merged into a v2 plan.

The fastest way to find where reviewers disagree is for each reviewer to argue with the whitepaper privately, then send back a short structured memo. Memos in the same shape can be laid side by side, and the places where they conflict become the v2 agenda.

**Invited reviewers:** if you were sent an invite code, the same interview is hosted at <https://universalfoundries.org/review> with the whitepaper and prompt already loaded. That interview is recorded for the authors. The steps below are for running the review privately in your own LLM.

## 1. Load the whitepaper

To read the paper yourself, use the PDF. To load it into an LLM, use the single-file Markdown edition, which reads better in a chat. Both are built from the same sources in one step and contain every chapter and the live model outputs:

- **PDF (for people):** <https://universalfoundries.org/downloads/Universal-Foundries-Whitepaper.pdf>
- **Markdown (for LLMs):** <https://universalfoundries.org/downloads/Universal-Foundries-Whitepaper.md>

If your tool can read a repository, point it at <https://github.com/universalfoundries/universalfoundries> instead so it can run the models.

## 2. Start with this prompt

```text
I've attached the Universal Foundries whitepaper, a draft plan for an open-access
200 mm semiconductor foundry. I am reviewing it as someone with experience in
[your background: fab operations / chip design / shuttle programs / finance /
nonprofit law / policy].

Interview me before you summarize anything. Ask me one question at a time about:
 1. what I think the fab is for and who its first 100 customers are;
 2. who should own it and how the first $100M should be raised;
 3. what keeps it loaded in the years it loses money;
 4. which numbers in the models I believe, and which I know to be wrong;
 5. what I would do in the first 90 days.

Ask exactly one short question per turn. Start from my own experience and numbers;
if I have not read the paper closely, do not ask me to find its errors. Say my
numbers back in my units before you build on them, and show any arithmetic you do
with them so I can correct it. Tell me plainly where my experience conflicts with
the paper, without arguing the paper's side. Do not flatter the plan. If I change
the subject or just want to talk the plan through, follow me and drop the list.

When I say "write it up", produce the feedback memo in the format I give you. Put
in it only what I said: nothing you inferred, no totals you computed, and "Not
discussed." for anything I skipped.
```

Then argue with it for as long as is useful. The two decisions we most want pressure on are in [`ownership-and-early-loading.md`](ownership-and-early-loading.md). Since the second review round we also want pressure on the customer model: the three segments and prices in [`subtile-carrier-plan.md`](subtile-carrier-plan.md), and the example products and part prices in [`build-cost-comparison.md`](build-cost-comparison.md). A real part list for a real product is worth more than any opinion on ours.

## 3. Ask for the memo in this shape

```markdown
# v2 feedback — [handle or "anonymous"], [background in five words]

## The plan in my own words (3 sentences)

## Where I agree (and why it matters)

## Where I disagree
For each: the claim in the paper (chapter), my position, what evidence would settle it.

## Numbers I would change
For each: file and parameter, current value, my value, source or reasoning.

## Ownership and funding
Preferred structure (A/B/C/D or other), capital sources I could help reach,
terms that would make me walk away.

## Early loading
Would I or my organization sign a purchase commitment? At what size, after what milestone?

## What is missing from the paper

## First 90 days: the one thing I would do

## Anything else
```

Edit the memo until it says what you think, and delete anything you did not say. In our first hosted interview the draft memo credited the reviewer with the interviewer's own arithmetic and with a conclusion they had not drawn. The LLM's wording is not the point.

## 4. Send it back

Open a GitHub issue using the **v2 feedback** template, or send the memo to whoever shared the paper with you. Before posting publicly, check it against [`SCOPE.md`](../SCOPE.md): no confidential quotes, no non-public deal terms, no names of donors or companies that have not agreed to be named.

## 5. What happens next

Memos are merged into a disagreement map ([`v2-disagreement-map.md`](v2-disagreement-map.md)): one row per contested claim, with each reviewer's position and the evidence that would settle it. Claims where reviewers agree go into v2 as settled. Claims where they split become the agenda for the next working session, and v2 will state both positions where no evidence settles them.
