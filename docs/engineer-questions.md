# Questions for a Fab Engineer

> **Status: Draft (25 December 2026).** The answers that would change [our plan](optimized-plan.md) most, for anyone who has run or maintained a 200 mm line. Rough numbers from memory are welcome. Please share only public or general experience: nothing confidential, under NDA or export-controlled ([`SCOPE.md`](../SCOPE.md)).

**The plan in brief:** a nonprofit, open 180 nm fab built from used 200 mm tools. It would make 1,500 wafers a month in shared runs of 50 wafers. The [draft flow](process-flow.md) has 146 steps, 30 exposures and five aluminum metal layers. Our goal is nine runs in ten back within 60 days.

**If you have ten minutes, answer Q1 to Q3.** We have also collected [what public sources say](engineer-question-research.md).

## Keeping used tools running

**Q1. How much of the time is a well-kept used tool ready to run?** We assume 75% for every type. At 65%, our average run slips from 51 days to 71. Which types are much better or worse?

**Q2. How long does a typical repair take, including getting parts and requalifying the tool?** We assume 24 hours. At 72 hours, fewer than half our runs make 60 days.

**Q3. Which used tools should we avoid,** because parts are gone, the software is locked, or only the maker can fix them? Which models would you buy?

**Q4. How many maintenance people would 110 tools need?** Our assumptions imply about 28 breakdowns a day.

## The tool list

**Q5. Which tools can safely share work, and which must stay apart?** We have 8 wet benches, split only into before metal and after metal. We suspect that is too simple.

**Q6. Is anything missing, or badly short?** The full list of 110 is in [the plan](optimized-plan.md). For example, do we need a tool to clean the back of the wafer?

**Q7. How much time goes to things we left out?** These are changing implant species, scheduled maintenance, first-wafer checks, and time limits between cleaning and furnace steps.

**Q8. Is 30 minutes a visit fair for moving and loading a lot** without automated handling? Each run makes 301 tool visits in our model.

## The process

**Q9. Can the 1.8 V PMOS share its extension implant with the other PMOS transistors?** We assume the P+ plate can serve them all. If it is too deep for a 0.18 µm gate, we need another plate.

**Q10. Can we use the three threshold plates twice,** for the threshold and extension implants? If not, we need three more plates a run.

**Q11. How would you protect a 4 nm gate oxide** from boron, and from the oxide etches before it is grown?

**Q12. How would you build the 10 V transistors** without adding masks?

## What we will do with the answers

We will change the assumptions, rerun the [simulation](../models/fab_line_sim.py), and publish what moved. We will credit you or leave you out, as you prefer.

**To reply:** open a [GitHub issue](https://github.com/universalfoundries/universalfoundries/issues), which is public, or use the form on [universalfoundries.org](https://universalfoundries.org).
