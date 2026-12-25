# Ownership Structure & Early Loading: Two Open Decisions for v2

> **Older chapter.** It uses our earlier plan of 25- or 50-wafer runs, so its prices, days and tool counts are out of date. We now suggest [5-wafer runs on about 83 tools](fifty-chips-thirty-days.md).

> **Status: Draft for discussion (December 2026).** Written in response to the first round of reviewer feedback on the v1 whitepaper. Entity and tax notes are working hypotheses, not legal or tax advice. Commitment figures come from [`models/loading_model.py`](../models/loading_model.py) and are illustrative assumptions, not offers.

Early reviewers agreed on the goal — an open-access 200 mm fab — and raised two questions the v1 draft answered too briefly:

1. **Who should own the fab?** Reviewers put three alternatives next to the draft's nonprofit-parent model: a joint venture of companies that owns the fab with a separate operating company, a nonprofit member consortium that owns and operates it, and a for-profit vehicle that raises about $100M and buys a fab outright.
2. **What keeps the fab busy while it loses money?** The v1 answer was that unsold reticle slots fill with experiments and open IP. A reviewer proposed minimum annual purchase commitments, the way Hollywood studios keep Kodak's film line running.

**Where this memo lands:**

- The four structures disagree about less than they appear to. The $100M purchase is Phase 2 of every option; the real choice is which entity holds the fab and who can overrule the open track. We still recommend a nonprofit parent with a taxable operating subsidiary, and we propose folding the consortium and joint-venture ideas into it as **founding-member purchase commitments with board seats** rather than as ownership.
- Experiment fill and purchase commitments solve different problems. Experiment fill keeps a *shuttle* from flying with empty slots; it earns no cash. The fab's fixed cost is a cash gap of roughly **$59M over five years** for a right-sized overseas fab and **$194M** for a US one under the ramp assumed below, and something has to pay it. Minimum-purchase commitments are the right tool, but they have to be sized against fixed cost and bought as production wafers, not prototype tiles.

---

## 1. The Four Structures on the Table

| | **A. Nonprofit parent + taxable subsidiary** *(v1 draft)* | **B. Joint venture owns the fab, separate OpCo runs it** | **C. Nonprofit member consortium owns and operates** | **D. For-profit vehicle raises ~$100M and buys a fab** |
|---|---|---|---|---|
| **Who holds final control** | Independent board with user and staff seats | The JV partners, in proportion to equity | The members | The investors |
| **Money it can take** | Donations, donated tools, grants, sovereign R&D awards; commercial revenue and debt through the subsidiary | Partner equity, project debt, some industrial grants | Member dues and purchase commitments, grants | Venture, private equity, strategic and sovereign equity, debt |
| **Donated tools deductible to the donor** | Yes, if the parent is a public charity | No | Only if organized as a charity rather than a trade association | No |
| **Speed to $100M+** | Slow unless a sovereign or major donor anchors it | Fast if two or three partners commit | Slow; dues rarely reach fab scale | Fastest when capital markets are open |
| **What protects open publication** | Charter and a non-veto covenant on the subsidiary | Whatever the partners agree to, revisable by the partners | Member vote | Nothing structural |
| **Typical failure** | Under-capitalized; never gets past hosted runs | Partners' own volume takes priority; outsiders get leftovers | Free riders; largest member dominates | Investors need a return on a fab that loses money for years, then sell or pivot to commodity wafers |
| **Public precedent** | Foundation-plus-operating-company structures; imec (nonprofit R&D hub funded by partner programs) | ESMC Dresden (TSMC with Bosch, Infineon and NXP); VSMC Singapore (VIS and NXP) | SEMATECH (1987, member companies plus matching federal funds) | SkyWater's 2017 purchase of Cypress Fab 4 for $30M ([`fab-deals-and-targets.md`](fab-deals-and-targets.md)) |

Precedents are listed to show that each structure has been used for semiconductor capacity, not as evidence that any of them fits this project.

---

## 2. Why the Draft Prefers A — and What It Gives Up

**Reasons for A:**

1. **The lean-fab plan depends on donated tools.** [`lean-fab-strategy.md`](lean-fab-strategy.md) assumes IDMs hand over retired 200 mm and mask-shop tools because a charitable deduction beats paying to scrap them. Only a qualified charity can offer that deduction. Structures B and D lose that source of tools, and C loses it unless the consortium is a charity.
2. **The owners of the fab would otherwise be its customers.** In B and C the people who control the fab are also the people buying its wafers and, often, competing with the long-tail customers the fab exists to serve. When capacity is short, an owner-customer's lot goes first. A board that no customer controls is the simplest protection for the open track and for small customers.
3. **The loss-making years need money that does not ask for a return.** The M&A record in this repository is blunt: three of onsemi's four 2022 fab divestitures failed within three and a half years. A for-profit buyer at $100M has to show investors a path to a return within a fund's life, and the fastest path is commodity wafers, which is the business that sank those fabs. Grants and donations can fund five years of ramp without that pressure.
4. **Commercial customers are still served.** The subsidiary signs proprietary MPW, production, and anchor contracts and pays ordinary tax. Nothing in A turns away a paying customer.
5. **A can add the others later; the reverse is hard.** The subsidiary can take project debt, hold the fab in a special-purpose entity for environmental ring-fencing, or sell a minority stake. A for-profit company cannot easily convert itself into a charity after investors are in.

**What A gives up:**

- **Speed and size of capital.** Charities rarely raise nine figures quickly. Without a sovereign program or one very large donor, A can stall at hosted shuttles while a for-profit group closes a purchase.
- **Equity upside.** There is no stock to offer early employees or backers. The subsidiary can pay market salaries and may be able to issue minority or profits interests, but the private-benefit rules that apply to a charity's subsidiary constrain this and need counsel.
- **Simplicity.** Two entities mean transfer pricing, a capacity-reservation covenant, and unrelated-business-income questions that a single company avoids.

**What would change the recommendation:**

- If tool donors do not materialize in Phase 1, reason 1 disappears and D's speed looks better. A second-round reviewer reports that tools normally come to market through creditors of failed foundries, which is evidence in that direction ([`v2-disagreement-map.md`](v2-disagreement-map.md), row 8).
- If a sovereign funder requires an ownership stake, the fab likely sits in a locally incorporated joint venture, with the nonprofit holding the open-track charter and a golden share (the sovereign archetype in [`governance.md`](governance.md)).
- If anchor customers will only commit volume in exchange for equity, a minority stake in the fab-holding entity is a smaller concession than giving up the board.

---

## 3. How the Four Fit Together

- **C becomes A's membership class.** The draft already calls for user-elected board seats. A founding-member tier — organizations that sign purchase commitments and elect a fixed minority of seats — gives a consortium its voice without making the fab a members' club. One legal point to confirm with counsel: a membership organization run for its members' benefit is normally a trade association, and gifts to trade associations are not charitable deductions. Keeping the parent a public charity, with members as purchasers and electors rather than beneficiaries, is what preserves the tool-donation path.
- **B's substance is the commitment, not the equity.** Companies join a fab joint venture to secure capacity. A multi-year take-or-pay commitment secures it too, and Section 4 shows those commitments are also what the fab needs. Partners that insist on equity can hold a minority of the fab-holding entity.
- **D is Phase 2, not a rival plan.** The capital roadmap in [`governance.md`](governance.md) already budgets $120M–$180M to acquire and equip a fab. The open question is whose balance sheet carries it. One workable blend: the subsidiary borrows or raises minority equity against signed member commitments, the way infrastructure projects finance against offtake contracts, while the parent keeps control.

### Which money fits which entity

| Capital source | Nonprofit parent | Taxable subsidiary or fab-holding entity |
|---|---|---|
| Individual donors and foundations | Gifts and grants | Program-related investments or loans, if the funder's own rules allow |
| Year-end corporate and individual giving | Gifts (the reason to form the parent before a year-end giving cycle) | — |
| IDMs retiring tools | In-kind equipment donations | Sale or lease at salvage value |
| Governments and sovereign programs | R&D and workforce grants | Capital grants, equity, or operating subsidy tied to a local site |
| Companies that need wafers | Sponsorship of open-track runs | Member purchase commitments, anchor supply agreements, minority equity |
| Lenders | Tax-exempt facility financing where available | Project debt secured by commitments and equipment |

---

## 4. Keeping the Fab Busy While It Loses Money

### Two different kinds of empty

- **Empty slots on a shuttle.** A shuttle at 55% paid fill still launches on schedule because experiments and open IP blocks take the unsold slots. This protects turnaround time and improves the process. It brings in no cash.
- **An empty fab.** A right-sized fab costs $28M a year overseas and $65M in the US before it makes a single wafer ([`mpw_assumptions.json`](../models/mpw_assumptions.json)). At 52 shuttles a year the fab is using about 9% of its capacity. That gap is cash.

The v1 draft described the first and implied it answered the second. It does not.

### How big the gap is

`python3 models/loading_model.py` runs an illustrative five-year ramp (12 → 52 → 150 → 250 → 500 shuttles a year, organic paid fill rising from 40% to 70%) against three fixed-cost floors:

| Year | Shuttles | Paid fill | Tape-outs | Experiment tiles | MPW + graduation contribution | Same, if every slot sold | Gap: overseas 5k | Gap: US 5k | Gap: US hybrid 20k |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 12 | 40% | 288 | 468 | −$1.69M | $0.51M | $29.69M | $66.69M | $36.69M |
| 2 | 52 | 55% | 1,716 | 1,560 | $4.07M | $11.22M | $23.93M | $60.93M | $30.93M |
| 3 | 150 | 70% | 6,300 | 3,150 | $23.04M | $36.78M | $4.96M | $41.96M | $11.96M |
| 4 | 250 | 70% | 10,500 | 5,250 | $40.65M | $63.55M | $0 | $24.35M | $0 |
| 5 | 500 | 70% | 21,000 | 10,500 | $84.67M | $130.48M | $0 | $0 | $0 |
| **5-year total** | | | | | | | **$58.57M** | **$193.92M** | **$79.57M** |

Each shuttle is the standard 63-tile reticle of `3.48 × 3.48 mm` tiles (60 customer slots plus 3 process monitors) at $2,500 a tile.

The "US hybrid 20k" column is the $35M a year that an anchor supply agreement is assumed *not* to cover in a 20k WSPM acquired fab.

Two things follow:

1. **Selling every slot would not close the gap in the first two years.** In Year 2, a sold-out shuttle program contributes $11.22M against a $28M floor overseas, and against a $65M US floor it falls short until Year 5. A commitment to buy prototype tiles is therefore too small when it matters most. The commitments have to buy production wafers.
2. **The gap shrinks as the long tail arrives.** This is the mirror image of the "taper cliff" that sank the onsemi carve-outs, where the anchor tapered and nothing replaced it. Commitments here should be written to step down on a schedule, with the step-downs conditional on MPW contribution actually reaching the level that replaces them.

> **Updated evidence (22 December 2026):** these figures assume 12% of designs reorder in the year they tape out. With later, longer reorders the overseas gap is $73–89M even at full demand, and larger if demand falls short. See [`market-evidence.md`](market-evidence.md) §7.

### The Kodak precedent

In February 2015 Kodak finalized multi-year film-supply agreements with all six major Hollywood studios — 20th Century Fox, Disney, Warner Bros., NBCUniversal, Paramount, and Sony — covering camera negative and intermediate stocks. Kodak's motion-picture film sales had fallen 96% since 2006, and the company said the agreements were what let it keep manufacturing film ([American Society of Cinematographers](https://theasc.com/news/kodak-announces-deals-with-6-studios), [Post Magazine](https://www.postmagazine.com/Press-Center/Daily-News/2015/Kodak-supplying-film-to-6-major-studios.aspx), [Fox Business](https://www.foxbusiness.com/markets/on-with-the-show-rochester-based-kodak-reaches-film-supply-agreement-with-6-hollywood-studios)).

What transfers: buyers who want a capability to exist can keep a high-fixed-cost line open by promising volume, without owning it. What does not: the studios were sustaining a mature product with proven demand. A new fab's members would be committing before the process is qualified, so the commitments need delivery milestones and an exit if the fab misses them.

The semiconductor version already exists as the anchor wafer supply agreement. In SkyWater's purchase of Infineon's Fab 25, the take-or-pay agreement was appraised at $120M, more than the $86.5M of cash paid ([`fab-deals-and-targets.md`](fab-deals-and-targets.md)).

### What the commitments would have to be

If members commit to production wafers at $2,400 each (the graduation price in the MPW model), about 67% of every committed dollar is left after the marginal cost of making those wafers. Covering the gap then requires:

| Fixed-cost floor | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 | Peak wafers / yr | Share of fab capacity |
|---|---:|---:|---:|---:|---:|---:|---:|
| Overseas 5k WSPM ($28M/yr) | $44.53M | $35.89M | $7.44M | $0 | $0 | 18,554 | 31% |
| US 5k WSPM ($65M/yr) | $100.03M | $91.39M | $62.94M | $36.52M | $0 | 41,679 | 69% |
| US hybrid 20k (after anchor) | $55.03M | $46.39M | $17.94M | $0 | $0 | 22,929 | 10% |

Split evenly at the peak year:

| Fixed-cost floor | 5 members | 10 members | 20 members |
|---|---:|---:|---:|
| Overseas 5k WSPM | $8.91M each | $4.45M each | $2.23M each |
| US 5k WSPM | $20.01M each | $10.00M each | $5.00M each |
| US hybrid 20k | $11.01M each | $5.50M each | $2.75M each |

**A reality check on those numbers.** Tim Ansell's [`foundry.api`](https://github.com/mithro/foundry.api) evidence collection derives, from Silex Microsystems' 2026 IPO prospectus, that a tail customer of a specialty foundry spends about €344,000 a year. At that size, covering the overseas fab's first-year gap by commitments alone would take more than 110 customers, not 10. Commitments from a handful of members only work if those members are companies with real production volume — the same companies that would otherwise form the joint venture in structure B. Commitments from many small members will not cover the gap and should not be expected to.

That leaves three sources for the early gap, and a realistic plan uses all of them:

1. **Grants and philanthropy** for the part of the gap that buys public goods: the experiment slots, the open PDK, the published recipes.
2. **A few large member commitments or one anchor agreement** for production wafers on the frozen baseline flow.
3. **Choosing the cheaper floor.** The five-year gap is $59M overseas and $194M for a dedicated US fab. Site choice moves the problem more than any commitment structure does.

### Proposed commitment terms *(for discussion)*

- **Term and taper:** three to five years, stepping down on a published schedule, with each step conditional on MPW and graduation contribution reaching a stated level.
- **Take-or-pay credits:** a member's annual commitment becomes credits redeemable for production wafers, MPW tiles, or sponsored process development at published prices.
- **A discount for committing:** members pay less per wafer than on-demand buyers, as cloud providers price reserved capacity. Small customers pay list price for the freedom not to commit.
- **Unused credits fund the open track:** credits a member does not redeem by year end convert to subsidized researcher slots instead of expiring. The member's money still does something it would endorse, and the fab is never paid for idle capacity twice.
- **Milestones and exit:** commitments begin when the baseline process passes a published qualification gate, and a member can exit if the fab misses delivery targets two quarters running.
- **No veto:** members elect a fixed minority of board seats. A commitment buys capacity and a voice, not control over what the open track publishes or which other customers the fab serves.

---

## 5. Questions for Reviewers

1. Which structure would you put your own organization's money or wafers into, and what term in the others rules them out?
2. Is there a set of 5–20 companies with $2M–$10M a year of mature-node wafer demand that would sign a multi-year commitment to an unqualified fab? What milestone would they need to see first?
3. Would a tool donor's tax position really favor donating to a charity over selling to a for-profit buyer at salvage value? Real examples wanted.
4. Does a founding-member tier with board seats put the parent's charitable status at risk?
5. Is the ramp in the model (12 to 500 shuttles a year in five years) believable, and what does the gap look like if it takes eight?
6. If a group can raise $100M of equity now, is it better to buy a fab under structure D and convert later, or to hold the purchase until the nonprofit parent exists?
7. Should the fab own the PDK and the process R&D at all? A second-round reviewer proposed that the PDK be shared infrastructure several foundries can manufacture, or community-owned, with the fab only running wafers ([`v2-disagreement-map.md`](v2-disagreement-map.md), row 7). Either changes what the nonprofit parent is for.
