# Questions for a Fab Engineer

> **Status: Draft (25 December 2026).** The answers that would change [our plan](small-fab-evidence.md) most, for anyone who has run or maintained a 200 mm line. Rough numbers from memory are welcome. Please share only public or general experience: nothing confidential, under NDA or export-controlled ([`SCOPE.md`](../SCOPE.md)).

**The plan in brief:** a nonprofit, open 180 nm fab built from about 85 used 200 mm tools in an existing cleanroom ([`small-fab-evidence.md`](small-fab-evidence.md), [`used-tool-fab.md`](used-tool-fab.md)). It would run up to 360 shared runs a year, of 10 wafers or 5 for express, — starting with 3.3 V chips, promising 60 days first and aiming for 30. The [second-draft flow](process-flow.md) has 130 steps, 25 exposures and five aluminum metal layers (114 steps and 20 exposures for 3.3 V only). Questions Q1 to Q8 also cite our earlier [90- to 111-tool, 50-wafer study](optimized-plan.md), which tests the same tool groups under heavier load.

**The question we most want answered:** how often is an old tool down for more than a week, and which part usually causes it? Our [latest evidence](small-fab-evidence.md) says this could decide the plan.

**If you have ten minutes, answer Q1 to Q3.** We have also collected [what public sources say](engineer-question-research.md).

## Keeping used tools running

**Q1. How much of the time is a well-kept used tool ready to run?** We assume 75% for every type. With 111 tools, dropping to 65% takes our average run from 52 days to 73. Which types are much better or worse?

**Q2. How long does a typical repair take, including getting parts and requalifying the tool?** We assume 24 hours. At 72 hours, only about a third of our runs make 60 days. At 10 hours, with tools ready 80% of the time, 90 tools would be enough.

**Q3. Which used tools should we avoid,** because parts are gone, the software is locked, or only the maker can fix them? Which models would you buy?

**Q4. How many hours of hands-on work does an old tool need each week, and how many maintenance people would 90 to 111 tools need?** Our assumptions imply 28 to 43 breakdowns a day.

## The tool list

**Q5. Which tools can safely share work, and which must stay apart?** Our 85-tool plan has 5 wet benches (8 in the 50-wafer study), split only into before metal and after metal. We suspect that is too simple.

**Q6. Is anything missing, or badly short?** The 85-tool bay list is in [`fab-walkthrough.md`](fab-walkthrough.md) (and the 50-wafer list in [`optimized-plan.md`](optimized-plan.md)). For example, do we need a tool to clean the back of the wafer?

**Q7. How much time goes to things we left out?** We allow one hour each time an implanter changes element. We leave out scheduled maintenance, first-wafer checks, and time limits between cleaning and furnace steps.

**Q8. Is 30 minutes a visit fair for moving and loading a lot** without automated handling? Could more operators halve it? Each run makes 301 tool visits in our model.

## The process

**Q9. Can 5, 6 and 10 V PMOS share one extension and pocket implant with 1.8 V and 3.3 V?** [Two published processes](process-flow.md#what-the-sources-say-about-each-choice) share an extension mask up to 3.3 V. Would the pocket hurt leakage or breakdown at 5 to 10 V?

**Q10. Can the well implants set every turn-on voltage,** with no threshold masks, across three gate oxides? GF180MCU uses two masks for this. Which transistor most needs its own?

**Q11. How would you protect a 4 nm gate oxide** from boron, and from the oxide etches before it is grown?

**Q12. How would you build the 10 V transistors** without adding masks?

## Small, fast runs

These are for our newer goal: [50 chips in 30 days](fifty-chips-thirty-days.md), in runs of 5 wafers, which are now our express option. Standard runs are [10 wafers](speed-curve.md).

**Q13. How long does a 5-wafer lot tie up each kind of tool before and after its wafers run?** Count loading, pumping down, recipe changes and first-wafer checks. We assume 15 minutes everywhere. At 30, our nine-in-ten time grows from 24 days to 28.

**Q14. How many test wafers does each kind of tool need a day when it runs few customer wafers?** How many times can each be used?

**Q15. In a calm, uncrowded fab, how much time do lots spend on hold?** We hope for 10% on top. We found no published figure.

**Q16. Has anyone run every lot at about 0.8 days a mask layer,** not just rushed ones? What broke first?

**Q17. From the end of writing, how many hours until a 180 nm mask plate is ready to use?** Count developing, etching, measuring, inspecting and cleaning.

**Q18. How many seconds does a basic test of a small mixed-signal chip take,** and how long does it take to set up a new design on the tester?

## What we will do with the answers

We will change the assumptions, rerun the [simulation](../models/fab_line_sim.py), and publish what moved. We will credit you or leave you out, as you prefer.

**To reply:** open a [GitHub issue](https://github.com/universalfoundries/universalfoundries/issues), which is public, or use the form on [universalfoundries.org](https://universalfoundries.org).
