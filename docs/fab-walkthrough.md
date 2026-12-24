# Walking Through the Concept Fab

> **Status: Draft (24 December 2026).** A bay-by-bay walkthrough of our planned 1,500 wafer-a-month, 200 mm, 180 nm open fab, tied directly to the tool counts and costs in [`used-tool-fab.md`](used-tool-fab.md) and the interactive 3D tour at [universalfoundries.org/fab-tour.html](https://universalfoundries.org/fab-tour.html). Room sizes and bay positions are illustrative planning layouts, not architectural drawings, and no fab engineer has checked them yet.

Most people who design chips never walk onto a fab floor. When fabs do appear in public videos or virtual tours, they are almost always $10–20B, 300 mm leading-edge plants: vast ballrooms with miles of ceiling-mounted overhead hoist tracks (OHT), sealed FOUP pods queueing at 95%-loaded tools, closed vendor control software, and external mask shops and packaging houses weeks away.

Our concept fab is built for a different job: **fast (60-day, then <30-day) shared runs of 50 wafers (two 25-wafer cassettes), an open process that anyone can study and improve, and the lowest fixed cost that can support 360 runs a year.** Walking through the building makes every difference concrete.

---

## 1. At a Glance: Standard 300 mm Mega-Fab vs. Our Concept Fab

| System | Standard 300 mm Commercial Fab | Universal Foundries Concept Fab (180 nm · 200 mm) |
|---|---|---|
| **Size & floor** | 30,000–100,000+ wafers/month ballroom; $10B+ | **1,500 wafers/month** in **25,000–35,000 sq ft** of ISO 5/4 bay-and-chase cleanroom (**82 used 200 mm tools**, plus mask and test/carrier bays) |
| **Photomasks** | Bought from merchant mask shops (3–5 weeks) | **Co-located captive mask bay (Bay 0):** automated reticle tiling, 1-shift Mycronic SLX (or revived open-control ALTA), AI defect classification, and **45-minute scrap-and-rewrite instead of a $1M FIB repair tool** (~2-day masks; [`mask-shop.md`](mask-shop.md)) |
| **Moving wafers** | $20–50M+ ceiling OHT tracks and matched FOUP load ports | **No ceiling OHT.** Wide human-ergonomic corridors where operators with **AI dispatch tablets** move two 25-wafer cassettes on smart carts (Years 1–3), keeping the floor ready for **cleanroom-shrouded mobile manipulators / humanoids** on night shifts (Years 3–5; [`lean-fab-strategy.md`](lean-fab-strategy.md)) |
| **Tool fleet** | Uniform, vendor-matched machines | **Heterogeneous used 200 mm tools** segregated by contamination group with spares; vacuum tools keep real **dual cassette load locks and central vacuum transfer robots**, unified by open software and per-chamber drift models rather than identical hardware |
| **Queueing regime** | 95%+ tool utilization → deep WIP queues, 3–4 month cycle | **Speed-buffered capacity (~55% useful-hours share):** tools wait for shuttle cassettes rather than cassettes queueing at tools (~26–33 day target from run close; 40–60 days in Years 1–2; [`vision.md`](vision.md)) |
| **Control & sensors** | Closed OEM GUIs and monolithic legacy MES | **Open control plane + aftermarket telemetry:** OES plasma fibers, post-matchbox RF V/I probes, foreline RGAs, pump vibration clamps, and SECS/GEM or KVM+OCR edge gateways feeding an on-prem Unified Namespace — **physically air-gapped from hardwired SEMI S2 PLC/EMO safety interlocks** ([`agent-architecture.md`](agent-architecture.md), [`ai-instrumentation.md`](ai-instrumentation.md)) |
| **Back-end boundary** | Stops at wafer probe; ships wafers out to OSATs | **Under-one-roof KGD probe, mixed sub-tile saw & carrier assembly (Bay 7):** one shared-padring probe card tests all 63–252 projects per reticle, straight saw streets cut mixed full/half/quarter tiles, and verified Known-Good Dies wire-bond onto **0.1-inch castellated breadboard carrier modules** (or ship as bare die; [`subtile-carrier-plan.md`](subtile-carrier-plan.md)) |
| **Unsold reticle slots** | Dummy fill or delayed shuttle launch | **Zero-Idle-Silicon flywheel:** unsold slots run open SPICE device arrays, recipe splits, and free silicon-proven open IP blocks, publishing wafer maps and sensor traces while customer GDS stays private ([`mpw-business-model.md`](mpw-business-model.md)) |

---

## 2. Why Bay-and-Chase (Two Levels: `L1` Cleanroom + `B1` Sub-Fab)

Modern 300 mm fabs use one open ballroom because overhead robots carry sealed FOUP pods above the floor. With open 25-wafer cassettes (or portable SMIF boxes) and 82 used 200 mm machines of mixed vintage, a classic **bay-and-chase** layout works better and costs less to build and run:

- **Clean wafer bays (ISO Class 5, with ISO Class 4 mini-environments in lithography and mask making):** Operators — and later mobile robots — walk a single central spine corridor and enter short, clean process bays where only the wafer load ports and operator panels face the aisle.
- **Service chases (ISO Class 6–7 behind bulkhead walls):** Vacuum roughing lines, RF generators, gas sticks, power racks, heat exchangers, and legacy controller cabinets face the rear service chase. Technicians can pull a pump line, probe an undocumented controller bus, or refurbish a spare chamber without bringing particles into the wafer aisle.
- **Lower sub-fab / utility spine (`B1` or adjacent utility hall):** Dry and turbo backing pumps, toxic and bulk gas cabinets, point-of-use scrubbers, ultra-pure water (UPW) polishing, chillers, and acid-waste neutralization sit below a perforated waffle slab (or directly behind the chases in a single-story shell).

---

## 3. Bay-by-Bay Floorplan (`L1`: All 82 Used Tools + Mask & Carrier Cells)

Every process and metrology tool in [`models/used_tool_fab_assumptions.json`](../models/used_tool_fab_assumptions.json) is accounted for across Bays 1–6 (**82 tools total**), flanked by the co-located **Captive Mask Cell (Bay 0)** at the front of the corridor and the **KGD & Carrier Assembly Cell (Bay 7)** at the exit:

| Bay | Zone & Cleanliness | Installed Tools (Exact Model Counts) | Contamination Split & Physical Topology |
|---|---|---|---|
| **Bay 0** | **Captive Photomask Cell** *(ISO 4/5, budgeted at $12–25M)* | • 1 Mycronic SLX laser writer *(or revived open-control ALTA + donor)*<br>• 1 enclosed develop/etch/clean mask track<br>• 1 KLA die-to-database defect inspector + AI ADC cluster<br>• 1 registration/CD metrology tool + semi-auto pellicle mounter | Pre-coated 6025 chrome-on-quartz blanks only (no in-house resist coater). **No FIB mask-repair tool:** any printable defect flagged by AI ADC routes to 45-minute **auto-scrap-and-rewrite** |
| **Bay 1** | **Thermal & Rapid Heating** *(14 of 82 tools · ISO 5)* | • **11** vertical quartz furnace tubes *(13 process steps, 17 WPH)*<br>• **3** rapid thermal processors / RTP *(5 steps, 20 WPH)* | Banked 4-tube vertical towers with bottom quartz-boat elevators (25–50 wafers/load). Strictly split between **clean pre-gate/well oxidation** tubes, **LPCVD nitride/poly** tubes, and **post-implant/doped anneal** tubes |
| **Bay 2** | **Amber-Lit Photolithography** *(13 of 82 tools · ISO 4/5, yellow light)* | • **3** KrF 248 nm DUV scanners *(14 critical steps, 50 WPH)*<br>• **2** full-field i-line 365 nm scanners *(11 coarse steps, 50 WPH)*<br>• **4** coat-and-develop tracks *(25 steps, 50 WPH)*<br>• **2** line-width CD-SEMs *(2 steps, 25 WPH)*<br>• **2** optical overlay tools *(2 steps, 40 WPH)* | Warm amber/yellow lighting blocks UV/blue wavelengths below ~500 nm. Scanners sit **physically bridged inline** to coat/develop tracks so wafers move from spin-coat → soft-bake → scanner exposure → post-exposure bake → develop without human handling |
| **Bay 3** | **Plasma Etch & Resist Strip** *(10 of 82 tools · ISO 5)* | • **7** dry etchers *(19 steps, 15 WPH)*<br>• **3** downstream plasma resist strippers *(26 steps, 40 WPH)* | Multi-chamber **200 mm vacuum cluster tools** (AMAT Centura / P5000 / Lam TCP class): **dual cassette load locks → central hexagonal/pentagonal vacuum transfer chamber with articulated robot → bolt-on ICP/RIE chambers**. Segregated into silicon/poly, dielectric/contact, and aluminum/tungsten metal-etch clusters |
| **Bay 4** | **Thin Films & Ion Implantation** *(17 of 82 tools · ISO 5)* | • **6** insulator CVD tools *(19 steps, 15 WPH)*<br>• **4** PVD metal sputterers *(14 steps, 15 WPH)*<br>• **2** CVD tungsten plug tools *(6 steps, 15 WPH)*<br>• **5** ion implanters *(19 steps, 40 WPH)* | CVD and PVD tools are multi-chamber vacuum clusters with dual load locks and central transfer robots (strictly separating pre-metal dielectrics from Al/Ti/TiN/W metallization). Implanters sit in shielded enclosures (**ion source → 90° mass-analyzer magnet → acceleration column → endstation**) |
| **Bay 5** | **Wet Clean, CMP & Wafer Handling** *(18 of 82 tools · ISO 5)* | • **8** exhausted polypropylene wet benches *(45 steps, 100 WPH)*<br>• **5** rotary multi-platen CMP polishers *(13 steps, 20 WPH)*<br>• **5** wafer sorters, laser markers & post-CMP brush scrubbers | Wet benches use automated cassette hoists across cascading chemical and DI-water baths, split between **RCA pre-diffusion/pre-gate cleans** (zero metal allowed) and **post-etch / post-metal solvent cleans**. CMP sits in an isolated slurry chase with dedicated post-CMP scrubbers |
| **Bay 6** | **Inline Metrology, Defectivity & Parametric** *(10 of 82 tools · ISO 5)* | • **2** spectroscopic ellipsometers / film-thickness tools *(6 steps, 30 WPH)*<br>• **2** patterned-wafer defect inspectors *(2 steps, 10 WPH)*<br>• **2** defect-review microscopes & particle counters<br>• **4** sheet-resistance, film-stress & PCM electrical testers | Placed directly across the central spine from Etch, Films, and CMP so every shuttle cassette logs film thickness, particle adders, stress, and Process Control Monitor (PCM) transistor curves into the Unified Namespace without detours |
| **Bay 7** | **KGD Probe, Sub-Tile Saw & Carrier Cell** *(ISO 6 back-end bay)* | • Automated 200 mm wafer prober with **one shared standardized-padring probe card**<br>• Straight-street wafer dicing saw *(mixed full / half / quarter tiles)*<br>• Automated KGD pick-and-place sorter + chip-on-board wire bonder | Tests all 63 full tiles (or up to 252 quarter tiles) across 50 wafers using the shared padring/BIST harness, generates a wafer-level KLARF Known-Good-Die map, saws straight streets, and bonds verified working dies onto **0.1-inch castellated carrier modules** (or packs bare dies / QFNs) |

---

## 4. Inside the Tools and Below the Floor (`X-Ray` and `B1` Sub-Fab)

Two things are invisible from a cleanroom hallway in any fab, and both are central to our plan:

### A. Authentic Vacuum Topology + Open-Control Telemetry (`X-Ray` View)
In a real 200 mm plasma etcher or PVD/CVD sputterer, wafers **never** ride an open conveyor into a process chamber — doing so would vent high vacuum (10⁻³ to 10⁻⁸ Torr) to cleanroom air, contaminate the chamber with moisture, and destroy throughput. Instead:
1. An operator (or mobile robot) places a 25-wafer cassette into one of **two atmospheric-to-vacuum load locks**, which pump down while the main **central vacuum transfer chamber** stays permanently under vacuum.
2. An articulated frog-leg or SCARA vacuum robot inside the transfer hub picks one 200 mm wafer at a time through slit valves into surrounding process chambers (for example, Ti/TiN barrier + AlCu sputter + cool-down on one mainframe without breaking vacuum).
3. **Where our fab differs — the Strangler-Fig Sensor & Open-Control Layer:** Around each vintage tool, decoupled aftermarket sensors bypass the aging OS/2, WinNT, or DOS controller:
   - **Optical Emission Spectroscopy (OES)** fiber probes on chamber quartz viewports track plasma species and etch endpoints at 10–50 Hz;
   - **Inline RF V/I impedance probes** after the matchbox catch micro-arcing and chamber drift invisible to generator power setpoints;
   - **Foreline Residual Gas Analyzers (RGAs)** verify moisture and O₂ base pressure before slit valves open;
   - **SECS-I/HSMS edge gateways** (or non-invasive **KVM video splitters + edge OCR** on non-GEM wet benches and furnaces) stream state into an on-prem MQTT/Kafka Unified Namespace, followed tool-by-tool by open control software ([`agent-architecture.md`](agent-architecture.md)).
4. **The Air-Gapped Safety Boundary:** Every gas valve, chamber lid, RF interlock, thermal cutout, and Emergency Off (EMO) mushroom button stays wired to an independent **SEMI S2 hardware safety PLC ring**. AI agents and open dispatch software cannot override hardware interlocks under any failure mode.

### B. The `B1` Sub-Fab & Facility Spine ("What AI Does Not Cut")
Dropping one level below the cleanroom waffle slab shows why our opening budget is still **$238–704M** in Southeast Asia (**$168–513M** in an existing cleanroom) even under a tenfold AI reduction in staff and build time ([`used-tool-fab.md`](used-tool-fab.md)):
- **Dry & turbomolecular vacuum pumps** ($5–15M in spares and rebuilds across ~40+ vacuum chambers), instrumented with clamp-on **Motor Current Signature Analysis (MCSA) and vibration accelerometers** to catch bearing wear weeks before a mid-lot crash.
- **Gas and chemical delivery ($12–35M):** Bulk N₂, O₂, Ar, and H₂ plus double-contained toxic/pyrophoric specialty gas cabinets (SiH₄, WF₆, Cl₂, BCl₃, NF₃, dopants) with continuous hydride/halide gas detectors and hardwired pneumatic shutoffs.
- **Water, power, exhaust & waste treatment ($20–50M):** Ultra-pure water (UPW) RO/EDI polishing loop, point-of-use burn/wet scrubbers on etch and CVD forelines, acid-waste neutralization (AWN), and dual-temperature chillers feeding cleanroom make-up air units (MAUs) and dynamic fan-filter units (FFUs — where supervisory AI trims facility electricity 10–15% without touching wafer recipes).
- **Cleanroom & building shell ($45–133M new; ~65–75% lower when retrofitting an existing shell such as Pocatello or Eugene).**

---

## 5. Walking Route vs. Wafer Route: Following One 30-Day Shuttle

A visitor walks down the central corridor once from Bay 0 to Bay 7 (~80 meters). **A wafer lot does not.** A 24-mask 180 nm planar CMOS shuttle lot is **re-entrant**: its two 25-wafer cassettes cycle back into Bay 2 (Photolithography) **24 separate times**, visiting Thermal, Implant, Etch, Deposition, Wet Clean, CMP, and Inline Metrology after each mask layer (~220–280 individual steps).

Commercial foundries take 60–110 days in the wafer line alone — plus months waiting for shuttle aggregation, external masks, and external packaging — because 95%-loaded tools force lots to sit in queues before every re-entrant step. Keeping spare tool capacity (~55% useful-hours share) removes the queue without needing faster chemistry:

| Timeline | Where the Lot Is | What Happens — and Why It Moves Faster |
|---|---|---|
| **Day 0 (Tue 24:00)** | **Open-PDK Intake & Tiler** | Shuttle window closes on schedule regardless of paid fill (e.g., 42 paid customer slots + 18 unsold slots auto-filled by the AI Experiment Planner with open SPICE test arrays, process splits, and free open IP blocks + 3 PCM tiles). Automated DRC/LVS, reticle tiling, and MEBES/OASIS fracturing finish overnight |
| **Days 1–2** | **Bay 0 · Captive Mask Cell** | Reusable frozen masks (passivation, pad, seal ring) are pulled from stock; ~20 layer-specific 6025 plates are written on the 1-shift Mycronic SLX (~35–45 min/plate), processed in the enclosed track, inspected on KLA D2DB with AI ADC, pelliclized, and walked 15 meters into Bay 2 |
| **Day 3** | **Bay 5 · Sorters & Corridor** | Two 25-wafer prime 200 mm p-type cassettes (**50 wafers = 1,300 raw full-tile dies per slot**) are laser-scribed with wafer genealogy IDs and dispatched by an operator's AI tablet into Bay 5 RCA pre-clean |
| **Days 4–8** | **Bays 1, 2, 5, 4 · FEOL Wells, STI & Gate** | Shallow trench isolation (oxide/nitride, KrF litho, trench etch, CVD oxide fill, Bay 5 STI CMP), twin/triple-well implants (Bay 4 implanters + Bay 1 anneal), ultra-clean pre-gate wet clean, thermal gate-oxide growth (Bay 1 clean furnace), poly-Si LPCVD, and critical 180 nm KrF gate lithography (Bay 2 scanner + inline track) |
| **Days 9–14** | **Bays 3, 4, 5, 6 · Gate Etch, Spacers, S/D & Silicide** | Gate poly cluster etch (Bay 3, with live OES endpoint + CD-SEM feedback), LDD/halo & source/drain ion implants (Bay 4), nitride/oxide sidewall spacers, spike/RTP dopant activation (Bay 1), self-aligned silicide (CoSi₂ or TiSi₂), and pre-metal dielectric deposition + contact CMP |
| **Days 15–23** | **Bays 2, 3, 4, 5, 6 · 4–6 Metal & Via Loops (BEOL)** | Re-entrant back-end loops segregated from front-end tools: contact/via KrF litho & high-aspect oxide etch → Ti/TiN liner + CVD tungsten plug fill → tungsten CMP → PVD AlCu stack sputter → metal i-line/KrF litho & chlorine cluster metal etch → PECVD inter-metal dielectric → oxide CMP, ending with passivation & pad open |
| **Days 24–25** | **Bay 6 → Bay 7a · PCM & Shared-Padring KGD Probe** | Bay 6 parametric testers verify PCM threshold voltage, drive current, contact/via chains, and gate-oxide breakdown; Bay 7's automated prober steps a **single shared-padring probe card** across every customer tile and emerald R&D tile on all 50 wafers, writing a wafer-level KLARF KGD map |
| **Days 26–28** | **Bay 7b · Straight-Street Saw & Carrier Module Assembly** | Straight saw cuts singulate mixed full (`3.48 × 3.48 mm`), half (`1.70 × 3.48 mm`), and quarter (`1.70 × 1.70 mm`) dies; automated pick-and-place pulls **only verified Known-Good Dies** (tolerating 20–60% early raw yield) and wire-bonds prototypes onto **0.1-inch castellated breadboard carrier modules** (or packs bare dies) |
| **Day 29** | **Unified Namespace & Shipping** | Tested carrier modules ship ready to plug into a breadboard the day they arrive. Spatial KGD failure maps and high-Hz chamber traces publish openly alongside updated BSIM models and free IP Characterization reports, while customer GDS/OASIS files stay private |

> **Honest schedule note:** Hitting ~26–29 days assumes captive masks (2 days) and ~0.75–0.85 days per mask layer with zero unscheduled single-point tool stalls. In Years 1–2 — or whenever masks are bought externally (21–35 days) — expect **40–60 days**, which is still four to six times faster than today's 6–13 month low-cost shuttle wait ([`vision.md`](vision.md), [`mask-shop-first.md`](mask-shop-first.md)).

---

## 6. What We Want Fab and Equipment Engineers to Check

No veteran 200 mm integration, equipment, or facilities engineer has audited this floorplan yet. If you have built, maintained, or run a 200 mm CMOS line, we actively want you to poke holes in six specific assumptions — either through the **"Challenge this bay"** links at `universalfoundries.org/fab-tour.html`, our `/review` interview, or a GitHub Issue (public experience and public sources only, per [`SCOPE.md`](../SCOPE.md)):

1. **Contamination segregation vs. spare count (82 tools):** Are 7 dry etchers, 8 wet benches, 11 furnace tubes, and 5 CMP polishers enough to maintain strict pre-metal (FEOL) vs. post-metal (Al/Cu/W/Co/Ti) separation *and* survive a single tool down without stalling a 30-day hot lot?
2. **Track-to-scanner pairing (4 tracks, 5 scanners):** In Bay 2 we budget 3 KrF scanners and 2 full-field i-line scanners against 4 coat/develop tracks. Should that be 5 inline tracks (1:1 bridged) plus a standalone rework/offline developer, or is 1 offline scanner workable at 1,500 WSPM?
3. **Cluster mainframe vs. chamber counting:** Our model prices `Dry etcher` (7), `Metal deposition` (4), `Insulator deposition` (6), and `Tungsten deposition` (2) as complete tool footprints ($90k–$500k used, plus $250k–$500k move/install each). Does each count match multi-chamber cluster mainframes (e.g., Centura / Endura / Novellus Concept) at our step count and WPH?
4. **Cleanroom square footage (25,000–35,000 sq ft):** Does 25,000–35,000 sq ft comfortably hold all 82 tools, service chases, the Bay 0 captive mask cell, and the Bay 7 probe/saw/carrier cell with wide enough aisles for carts and future mobile manipulators?
5. **Sub-fab utilities & gas safety Staffing Floor:** In our 10× AI scenario, total staff drops from 270 to **27 (~5–6 people on site per shift, 24/7)**. What is the true regulatory and EHS minimum shift headcount for emergency response on toxic/pyrophoric specialty gases (SiH₄, Cl₂, WF₆, dopants) and HF wet benches?
6. **Humanoid / mobile-manipulator readiness:** Before cleanroom-shrouded bimanual robots earn a night-shift role in Years 3–5, what physical aisle widths, floor-loading limits, SMIF vs. open-cassette latch standards, and ISO Class 5 particle envelopes should be frozen on Day 1?
