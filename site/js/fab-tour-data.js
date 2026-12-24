// SPDX-License-Identifier: Apache-2.0
// Model-synced dataset for the Universal Foundries 3D Concept-Fab Walkthrough (site/fab-tour.html).
// Parity with models/used_tool_fab_assumptions.json and models/used_tool_fab.py is enforced by
// models/test_fab_tour_sync.py so the static site (served from site/) and Python models never drift.

export const FAB_TOUR_DATA = /* BEGIN_FAB_TOUR_DATA_JSON */ {
  "meta": {
    "title": "Universal Foundries Concept Fab (180 nm · 200 mm · 1,500 WSPM)",
    "source_model": "models/used_tool_fab.py",
    "source_assumptions": "models/used_tool_fab_assumptions.json",
    "source_doc": "docs/fab-walkthrough.md",
    "repo_issues_url": "https://github.com/universalfoundries/universalfoundries/issues/new"
  },
  "summary": {
    "wspm": 1500,
    "node_nm": 180,
    "next_node_nm": 130,
    "wafer_mm": 200,
    "wafers_per_cassette": 25,
    "cassettes_per_shuttle": 2,
    "wafers_per_shuttle": 50,
    "shuttles_per_year_capacity": 360,
    "mask_layers": 24,
    "useful_hours_share": 0.55,
    "total_process_tools": 82,
    "cleanroom_sqft": [25000, 35000],
    "cleanroom_usd_per_sqft": [1000, 2500],
    "modeled_floor_m": [76, 36],
    "modeled_floor_sqft": 29450,
    "staff_baseline": 270,
    "ai_speedup": 10,
    "staff_ai": 27,
    "target_tat_days": [26, 33],
    "early_tat_days": [40, 60]
  },
  "capex_parts_usd": {
    "Used tools": [9800000.0, 31705000.0],
    "Refurbish": [4900000.0, 31705000.0],
    "Move and install": [20500000.0, 41000000.0],
    "First spare parts": [5000000.0, 15000000.0],
    "Gas and chemical systems": [12000000.0, 35000000.0],
    "Cleanroom": [25000000.0, 87500000.0],
    "Water, power and waste treatment": [20000000.0, 50000000.0],
    "Building": [20000000.0, 45000000.0],
    "Site, design and permits": [8000000.0, 25000000.0]
  },
  "other_capital_usd": {
    "Mask shop": [12000000.0, 25000000.0],
    "Bring up and qualify the open process": [20000000.0, 50000000.0]
  },
  "bays": [
    {
      "id": "bay-0",
      "num": "Bay 0",
      "short": "Mask Cell",
      "name": "Captive 180/130 nm Photomask Cell",
      "floor": "L1",
      "iso": "ISO Class 4 / 5",
      "bounds": { "x": [-36.0, -20.5], "z": [-15.5, -3.4] },
      "cam": { "pos": [-28.2, 10.5, 5.2], "target": [-28.2, 1.1, -9.5] },
      "color": "#38bdf8",
      "lighting": "cool",
      "tool_count_in_82": 0,
      "budget_note": "$12–25M dedicated captive mask-shop capital line",
      "headline": "2-day captive 6025 reticles via 1-shift Mycronic SLX, AI defect classification, and 45-min scrap-and-rewrite.",
      "vs_standard": {
        "standard": "Orders masks from external merchant shops ($40k–$110k/set, 21–35 day wait); relies on $1M+ FIB repair tools.",
        "concept": "Co-located 1-shift Mycronic SLX (4 FTEs) writes pre-coated 6025 blanks in ~35–45 min, skips FIB repair via auto-scrap-and-rewrite, and passes pelliclized plates straight into Bay 2 Litho."
      },
      "engineer_question": "At ~1,300–7,200 plates/yr (52–360 runs/yr), does our co-located SLX + enclosed mask track + KLA D2DB cell fit cleanly inside ~2,000 sq ft with ISO 4 mini-environments and no FIB repair tool?"
    },
    {
      "id": "bay-2",
      "num": "Bay 2",
      "short": "Amber Litho",
      "name": "Amber-Lit Photolithography Bay",
      "floor": "L1",
      "iso": "ISO Class 4 / 5 · 580 nm Yellow Light",
      "bounds": { "x": [-19.5, -0.8], "z": [-15.5, -3.4] },
      "cam": { "pos": [-10.2, 11.2, 5.8], "target": [-10.2, 1.2, -9.5] },
      "color": "#fbbf24",
      "lighting": "amber",
      "tool_count_in_82": 13,
      "budget_note": "13 of 82 process & metrology tools (3 KrF + 2 i-line scanners, 4 tracks, 2 CD-SEMs, 2 overlay)",
      "headline": "Full-field 25×33 mm KrF & i-line scanners bridged inline to coat/develop tracks at the center of the re-entrant loop.",
      "vs_standard": {
        "standard": "$180M–$380M EUV / ArF immersion scanners locked behind proprietary OPC and closed vendor interfaces.",
        "concept": "Used 248 nm KrF ($0.3–0.7M) and 365 nm full-field i-line ($0.2–0.5M) scanners printing 63 full tiles (or up to 252 quarter tiles) per reticle across 24 mask layers with zero commercial queue contention."
      },
      "engineer_question": "We budget 3 KrF scanners and 2 full-field i-line scanners against 4 coat/develop tracks. Should that be 5 inline tracks (1:1 bridged) plus an offline developer, or can 1 coarse i-line scanner share a track?"
    },
    {
      "id": "bay-1",
      "num": "Bay 1",
      "short": "Thermal / RTP",
      "name": "Thermal Oxidation, LPCVD & Rapid Heating Bay",
      "floor": "L1",
      "iso": "ISO Class 5",
      "bounds": { "x": [0.4, 18.2], "z": [-15.5, -3.4] },
      "cam": { "pos": [9.3, 11.0, 5.8], "target": [9.3, 1.4, -9.5] },
      "color": "#fb923c",
      "lighting": "clean",
      "tool_count_in_82": 14,
      "budget_note": "14 of 82 tools (11 vertical furnace tubes + 3 RTP chambers)",
      "headline": "25-to-50-wafer vertical quartz furnace banks and lamp-heated RTPs segregated between ultra-clean gate oxide and doped anneals.",
      "vs_standard": {
        "standard": "300 mm 100-wafer FOUP vertical furnaces optimized only for massive single-product batches.",
        "concept": "200 mm vertical quartz boats are natively built for 25–50 wafer loads — matching our 50-wafer (2-cassette) shuttle size with zero dummy-wafer waste."
      },
      "engineer_question": "Are 11 vertical furnace tubes and 3 RTPs sufficient to keep ultra-clean gate/well oxidation, LPCVD poly/nitride, and post-implant/silicide anneals strictly segregated with working spares?"
    },
    {
      "id": "bay-3",
      "num": "Bay 3",
      "short": "Plasma Etch",
      "name": "Vacuum Cluster Plasma Etch & Resist Strip Bay",
      "floor": "L1",
      "iso": "ISO Class 5",
      "bounds": { "x": [19.4, 36.0], "z": [-15.5, -3.4] },
      "cam": { "pos": [27.7, 10.8, 5.6], "target": [27.7, 1.1, -9.5] },
      "color": "#34d399",
      "lighting": "clean",
      "tool_count_in_82": 10,
      "budget_note": "10 of 82 tools (7 multi-chamber dry etchers + 3 plasma resist strippers)",
      "headline": "Dual-load-lock vacuum cluster dry etchers retrofitted with aftermarket OES viewport fibers and post-matchbox RF V/I probes.",
      "vs_standard": {
        "standard": "Closed-controller 300 mm ALE/HAR etchers where chamber sensor traces stay locked inside OEM service logs.",
        "concept": "Refurbished 200 mm vacuum cluster etchers (dual load locks -> central hexagonal vacuum robot -> ICP/RIE chambers) streaming 20–50 Hz OES & RF V/I telemetry into our open Unified Namespace."
      },
      "engineer_question": "Are 7 dry-etch cluster tools enough to keep silicon/STI, critical poly gate, oxide contact/via, and AlCu/TiN chlorine metal etch strictly separated while surviving a down mainframe?"
    },
    {
      "id": "bay-5",
      "num": "Bay 5",
      "short": "Wet & CMP",
      "name": "Wet Clean, Rotary CMP & Wafer Start Bay",
      "floor": "L1",
      "iso": "ISO Class 5",
      "bounds": { "x": [-36.0, -19.2], "z": [3.4, 15.5] },
      "cam": { "pos": [-27.6, 11.0, -5.8], "target": [-27.6, 1.1, 9.5] },
      "color": "#22d3ee",
      "lighting": "clean",
      "tool_count_in_82": 18,
      "budget_note": "18 of 82 tools (8 wet benches, 5 CMP polishers, 5 sorters/laser-marker/scrubbers)",
      "headline": "25-wafer cassette RCA/solvent wet benches, isolated rotary CMP planarization, and wafer genealogy laser scribing.",
      "vs_standard": {
        "standard": "High-throughput 300 mm stacked single-wafer spin cleaners tied to ceiling OHT stockers.",
        "concept": "8 exhausted polypropylene batch wet benches (45 steps, 100 WPH) built around 25-wafer cassettes, paired with 5 rotary CMP polishers and dedicated post-CMP brush scrubbers."
      },
      "engineer_question": "Does our split of 8 wet benches, 5 CMP polishers, and 5 sorters/markers/scrubbers adequately isolate pre-gate RCA cleans from post-CMP slurry and post-metal solvent steps?"
    },
    {
      "id": "bay-4",
      "num": "Bay 4",
      "short": "Films & Implant",
      "name": "Thin-Film Deposition & Ion Implantation Bay",
      "floor": "L1",
      "iso": "ISO Class 5",
      "bounds": { "x": [-18.0, 1.2], "z": [3.4, 15.5] },
      "cam": { "pos": [-8.4, 11.4, -6.0], "target": [-8.4, 1.2, 9.5] },
      "color": "#a78bfa",
      "lighting": "clean",
      "tool_count_in_82": 17,
      "budget_note": "17 of 82 tools (6 insulator CVD, 4 metal PVD, 2 tungsten CVD, 5 ion implanters)",
      "headline": "Multi-chamber PECVD/PVD/W vacuum clusters and 90-degree analyzer-magnet ion implanters with foreline RGA diagnostics.",
      "vs_standard": {
        "standard": "Copper damascene electroplating and ALD barriers requiring strict 300 mm Cu contamination zones.",
        "concept": "Proven 180/130 nm planar Ti/TiN + CVD tungsten plugs + PVD AlCu interconnect stack — avoiding a separate copper line while keeping FEOL dielectrics isolated from BEOL metals."
      },
      "engineer_question": "Do 5 ion implanters (medium-current, high-current, and high-energy well) and 12 CVD/PVD/W cluster tools cover all 180 nm CMOS steps with workable beamline maintenance redundancy?"
    },
    {
      "id": "bay-6",
      "num": "Bay 6",
      "short": "Metrology",
      "name": "Inline Metrology, Defectivity & Parametric Test Bay",
      "floor": "L1",
      "iso": "ISO Class 5",
      "bounds": { "x": [2.4, 19.2], "z": [3.4, 15.5] },
      "cam": { "pos": [10.8, 10.6, -5.4], "target": [10.8, 1.0, 9.5] },
      "color": "#60a5fa",
      "lighting": "clean",
      "tool_count_in_82": 10,
      "budget_note": "10 of 82 tools (2 film thickness, 2 defect inspect, 2 review/particle, 4 parametric/stress)",
      "headline": "Every shuttle logs ellipsometry, defect maps, film stress, and PCM transistor curves into the public open-PDK dataset.",
      "vs_standard": {
        "standard": "Parametric PCM and defectivity maps are NDA-locked; external designers receive only idealized corner SPICE decks.",
        "concept": "Publishes real measured lot-to-lot Vth/Ids distributions, chamber-drift correlations, and emerald-slot open IP Silicon reports while keeping customer GDS private."
      },
      "engineer_question": "At 10 WPH on patterned-wafer defect inspection (2 tools), where should sampling sit on 50-wafer shuttles so defect learning stays rich without bottlenecking <30-day cycle time?"
    },
    {
      "id": "bay-7",
      "num": "Bay 7",
      "short": "KGD & Carrier",
      "name": "Under-One-Roof KGD Probe, Sub-Tile Saw & Carrier Cell",
      "floor": "L1",
      "iso": "ISO Class 6 Back-End Cell",
      "bounds": { "x": [20.4, 36.0], "z": [3.4, 15.5] },
      "cam": { "pos": [28.2, 10.5, -5.4], "target": [28.2, 1.0, 9.5] },
      "color": "#10b981",
      "lighting": "clean",
      "tool_count_in_82": 0,
      "budget_note": "Co-located test, singulation & chip-on-board carrier assembly line",
      "headline": "One standardized probe card + straight-street sub-tile saw + 0.1-inch castellated carrier assembly turns 35% raw yield into 100% working deliverables.",
      "vs_standard": {
        "standard": "Ships probed wafers externally to overseas OSATs (adding 3–6 weeks and bespoke probe-card/package NRE per customer).",
        "concept": "Tests all 63–252 projects/reticle with one shared padring harness, saws mixed full/half/quarter tiles along straight streets, and wire-bonds verified KGDs onto breadboard-ready 0.1\" castellated modules."
      },
      "engineer_question": "For the 21×51 mm 40-pin 0.1\" castellated carrier module (and bare-die waffle-pack option), what automated die-sorter + COB wire-bonder pairing hits 5-day back-end turnaround cleanly?"
    }
  ],
  "subfab_zones": [
    {
      "id": "sub-vacuum",
      "num": "B1 · Zone A",
      "short": "Vacuum Forelines",
      "name": "Dry & Turbo Backing Pumps + MCSA Predictive Maintenance",
      "floor": "B1",
      "bounds": { "x": [1.0, 36.0], "z": [-15.5, 15.5] },
      "cam": { "pos": [22.0, -0.8, 22.5], "target": [18.5, -5.2, 0.0] },
      "color": "#34d399",
      "capex_label": "First spare parts & pump rebuilds: $5–15M",
      "headline": "40+ dry screw/roots backing pumps sit directly beneath Bays 3 & 4 vacuum clusters with clamp-on MCSA & vibration sensors.",
      "detail": "Clamp-on motor-current and vibration transducers give 2–4 weeks advance warning before a dry pump seizes mid-shuttle (modeled on ST Catania's ~85% unplanned-pump-failure cut)."
    },
    {
      "id": "sub-gas",
      "num": "B1 · Zone B",
      "short": "Gas & Chemicals",
      "name": "Bulk & Toxic Gas Bunker + Hardwired SEMI S2 Interlocks",
      "floor": "B1",
      "bounds": { "x": [-36.0, 0.0], "z": [3.5, 15.5] },
      "cam": { "pos": [-22.0, -0.8, 23.0], "target": [-18.0, -5.2, 9.5] },
      "color": "#fbbf24",
      "capex_label": "Gas and chemical systems: $12–35M",
      "headline": "Double-contained specialty gas cabinets (SiH4, Cl2, BCl3, NF3, WF6, dopants) wired to an air-gapped SEMI S2 hardware safety PLC.",
      "detail": "AI agents cannot open or override gas shutoffs. Hydride/halide sensors, seismic valves, and EMO mushroom loops remain 100% hardwired — and set the true minimum 24/7 EHS shift crew."
    },
    {
      "id": "sub-upw-abatement",
      "num": "B1 · Zone C",
      "short": "UPW & Scrubbers",
      "name": "Ultra-Pure Water Loop, POU Scrubbers & Acid-Waste Treatment",
      "floor": "B1",
      "bounds": { "x": [-36.0, -18.5], "z": [-15.5, -3.5] },
      "cam": { "pos": [-28.0, -0.8, -22.5], "target": [-27.0, -5.2, -9.5] },
      "color": "#38bdf8",
      "capex_label": "Water, power and waste treatment: $20–50M",
      "headline": "RO/EDI ultra-pure water polishing for Bay 5 wet benches/CMP plus point-of-use burn/wet exhaust scrubbers and AWN tanks.",
      "detail": "Shows why 'things AI does not cut' dominate our $240–700M budget — and why an existing semiconductor shell with intact UPW/AWN/power saves $70–190M."
    },
    {
      "id": "sub-hvac-uns",
      "num": "B1 · Zone D",
      "short": "Chillers & UNS",
      "name": "Dual-Temp Chillers, Dynamic FFU Air Return & On-Prem Unified Namespace",
      "floor": "B1",
      "bounds": { "x": [-17.5, 0.0], "z": [-15.5, -3.5] },
      "cam": { "pos": [-8.5, -0.8, -22.5], "target": [-8.8, -5.2, -9.5] },
      "color": "#a78bfa",
      "capex_label": "Cleanroom ($25–88M) + Building ($20–45M)",
      "headline": "Supervisory AI trims HVAC/chiller/FFU electricity 10–15% while an air-gapped SEMI E187 on-prem GPU/UNS rack logs all 82 tools.",
      "detail": "6–7 °C dehumidification + 16 °C sensible cooling coils feed the ISO 5 FFU ceiling; closed-loop inference runs 100% on-premises inside the segmented OT DMZ."
    }
  ],
  "tool_groups": [
    {
      "id": "krf-scanner",
      "tool": "KrF scanner",
      "bay_id": "bay-2",
      "archetype": "scanner_track",
      "count": 3,
      "steps": 14,
      "wafers_per_hour": 50,
      "min": 3,
      "price_usd": [300000, 700000],
      "contamination_zone": "Photo · ISO 4 mini-env (248 nm DUV)",
      "open_control_stage": "Stage 2 · SECS/GEM recipe envelope + overlay R2R",
      "sensors": ["Barometric/thermal lens drift", "Laser pulse energy", "SECS/GEM lot genealogy"],
      "notes": "25×33 mm full-field 4× reduction DUV step-and-scan for critical 180 nm (and future 130 nm) STI, gate, contact, and lower metal layers; bridged inline to coat/develop tracks."
    },
    {
      "id": "iline-scanner",
      "tool": "i-line scanner, full field",
      "bay_id": "bay-2",
      "archetype": "scanner_track",
      "count": 2,
      "steps": 11,
      "wafers_per_hour": 50,
      "min": 2,
      "price_usd": [200000, 500000],
      "contamination_zone": "Photo · ISO 4 mini-env (365 nm Hg lamp)",
      "open_control_stage": "Stage 2 · SECS/GEM bounded recipe dispatch",
      "sensors": ["365 nm lamp dose integrator", "Stage interferometer trace", "SECS/GEM"],
      "notes": "Full-field i-line scanner matching the exact 25×33 mm reticle grid for well implants, upper metals, and passivation layers without shrinking the 63-tile reticle."
    },
    {
      "id": "coat-develop-track",
      "tool": "Coat and develop track",
      "bay_id": "bay-2",
      "archetype": "track",
      "count": 4,
      "steps": 25,
      "wafers_per_hour": 50,
      "min": 4,
      "price_usd": [150000, 400000],
      "contamination_zone": "Photo · Amine-filtered DUV & i-line resist",
      "open_control_stage": "Stage 2 · SECS/GEM + hotplate thermal FDC",
      "sensors": ["Multi-zone PEB hotplate RTDs", "Spin-cup RPM & exhaust flow", "Chemical dispense flow"],
      "notes": "Spin-coat, soft-bake, post-exposure bake (PEB critical for DUV chemically amplified resist), and TMAH developer modules physically bridged to Bay 2 scanners."
    },
    {
      "id": "linewidth-sem",
      "tool": "Line-width microscope",
      "bay_id": "bay-2",
      "archetype": "metrology_sem",
      "count": 2,
      "steps": 2,
      "wafers_per_hour": 25,
      "min": 2,
      "price_usd": [100000, 300000],
      "contamination_zone": "Photo inline metrology (vacuum load-lock CD-SEM)",
      "open_control_stage": "Stage 3 candidate · Open measurement & image pipeline",
      "sensors": ["Top-down SEM waveform CD", "Vacuum column pressure", "Automated recipe feedback"],
      "notes": "Automated vacuum-load-lock CD-SEM measuring critical 180 nm gate poly and contact after-develop and after-etch line widths."
    },
    {
      "id": "overlay-metrology",
      "tool": "Overlay metrology",
      "bay_id": "bay-2",
      "archetype": "metrology_optical",
      "count": 2,
      "steps": 2,
      "wafers_per_hour": 40,
      "min": 2,
      "price_usd": [50000, 150000],
      "contamination_zone": "Photo inline metrology",
      "open_control_stage": "Stage 3 candidate · Open box-in-box optical solver",
      "sensors": ["Box-in-box / AIM grating translation, rotation & scale residuals"],
      "notes": "Optical overlay tool feeding run-to-run scanner alignment corrections into the Unified Namespace before wafers leave the yellow room."
    },
    {
      "id": "dry-etcher",
      "tool": "Dry etcher",
      "bay_id": "bay-3",
      "archetype": "vacuum_cluster",
      "count": 7,
      "steps": 19,
      "wafers_per_hour": 15,
      "min": 7,
      "price_usd": [90000, 220000],
      "contamination_zone": "Segregated: FEOL Si/Poly (2) · Dielectric/Via (3) · BEOL Metal (2)",
      "open_control_stage": "Stage 1–2 · OES/RF/RGA side-channel + SECS/GEM envelope",
      "sensors": ["Viewport OES plasma spectrometer", "Post-matchbox RF V/I/phase probe", "Foreline RGA", "Sub-fab dry-pump MCSA"],
      "notes": "Multi-chamber 200 mm vacuum cluster tools: dual atmospheric-to-vacuum cassette load locks -> central hexagonal vacuum transfer robot -> bolt-on ICP/RIE chambers."
    },
    {
      "id": "resist-strip",
      "tool": "Resist strip",
      "bay_id": "bay-3",
      "archetype": "strip_cluster",
      "count": 3,
      "steps": 26,
      "wafers_per_hour": 40,
      "min": 3,
      "price_usd": [50000, 120000],
      "contamination_zone": "Segregated: FEOL pre-metal (2) · BEOL post-metal (1)",
      "open_control_stage": "Stage 2–3 · Downstream microwave/RF O2/N2 asher",
      "sensors": ["Optical OH/CO endpoint diode", "Chuck temperature", "Foreline pressure"],
      "notes": "Downstream plasma ashers with vacuum load locks stripping photoresist without direct ion bombardment damage after etch or high-dose implant."
    },
    {
      "id": "wet-bench",
      "tool": "Wet bench",
      "bay_id": "bay-5",
      "archetype": "wet_bench",
      "count": 8,
      "steps": 45,
      "wafers_per_hour": 100,
      "min": 8,
      "price_usd": [150000, 400000],
      "contamination_zone": "Segregated: Pre-gate/RCA (3) · HF/Oxide (2) · Post-etch/BEOL solvent (3)",
      "open_control_stage": "Stage 1–3 · PLC/KVM tap -> open bath timer & hoist controller",
      "sensors": ["Bath resistivity & temp", "Megasonic power", "Exhaust differential pressure", "Hardwired HF/chemical interlocks"],
      "notes": "Exhausted polypropylene/PVDF wet hoods built natively around 25-wafer cassettes with automated transfer hoists and Marangoni/IPA dryers."
    },
    {
      "id": "ion-implanter",
      "tool": "Ion implanter",
      "bay_id": "bay-4",
      "archetype": "implanter",
      "count": 5,
      "steps": 19,
      "wafers_per_hour": 40,
      "min": 5,
      "price_usd": [300000, 900000],
      "contamination_zone": "FEOL dopant beamlines (3 medium-current · 2 high-current/well)",
      "open_control_stage": "Stage 1–2 · SECS/GEM + Faraday dose & RGA telemetry (leave HV last)",
      "sensors": ["Faraday cup dose integrator", "90° analyzer magnet current", "Endstation cryo/turbo RGA", "Hardwired X-ray/HV/arsine safety PLC"],
      "notes": "Shielded 200 mm ion implanters (ion source -> 90° mass-analyzing magnet -> acceleration column -> vacuum load-locked wafer endstation)."
    },
    {
      "id": "furnace-tube",
      "tool": "Furnace tube",
      "bay_id": "bay-1",
      "archetype": "vertical_furnace",
      "count": 11,
      "steps": 13,
      "wafers_per_hour": 17,
      "min": 11,
      "price_usd": [40000, 185000],
      "contamination_zone": "Segregated: Gate/well dry-wet ox (4) · LPCVD poly/SiN (4) · Anneal/alloy (3)",
      "open_control_stage": "Stage 2 · 3-zone thermocouple profile + SECS/PLC envelope",
      "sensors": ["3-zone spike/paddle thermocouples", "MFC gas flow traces", "Quartz boat elevator torque"],
      "notes": "Vertical quartz furnace tubes holding 50–100 wafers per batch (two 25-wafer shuttle cassettes plus monitor wafers) with zero single-wafer queue overhead."
    },
    {
      "id": "rapid-heating",
      "tool": "Rapid heating",
      "bay_id": "bay-1",
      "archetype": "rtp",
      "count": 3,
      "steps": 5,
      "wafers_per_hour": 20,
      "min": 3,
      "price_usd": [100000, 250000],
      "contamination_zone": "Segregated: Dopant spike activation (2) · Silicide RTA (1)",
      "open_control_stage": "Stage 2 · Multi-zone tungsten-halogen lamp pyrometry",
      "sensors": ["100 Hz optical pyrometer", "Lamp bank current balance", "Ambient O2 ppm analyzer"],
      "notes": "Load-locked single-wafer Rapid Thermal Processing (RTP) chambers for shallow junction activation and TiSi2/CoSi2 salicidation."
    },
    {
      "id": "metal-deposition",
      "tool": "Metal deposition",
      "bay_id": "bay-4",
      "archetype": "vacuum_cluster",
      "count": 4,
      "steps": 14,
      "wafers_per_hour": 15,
      "min": 4,
      "price_usd": [200000, 500000],
      "contamination_zone": "BEOL PVD Clusters (Ti/TiN liner + AlCu interconnect + Co/Ti salicide)",
      "open_control_stage": "Stage 1–2 · DC-magnetron V/I + cryo/RGA base-vacuum guard",
      "sensors": ["Magnetron target kWh & V/I", "Transfer-hub base-vacuum ion gauge & RGA", "Degasser heater trace"],
      "notes": "High-vacuum multi-chamber PVD sputter mainframes (Endura class): dual cassette load locks, degas chamber, pre-clean, and Ti/TiN/AlCu magnetron chambers around a central vacuum robot."
    },
    {
      "id": "insulator-deposition",
      "tool": "Insulator deposition",
      "bay_id": "bay-4",
      "archetype": "vacuum_cluster",
      "count": 6,
      "steps": 19,
      "wafers_per_hour": 15,
      "min": 6,
      "price_usd": [150000, 320000],
      "contamination_zone": "Segregated: FEOL STI/PMD oxide-nitride (3) · BEOL IMD/passivation PECVD (3)",
      "open_control_stage": "Stage 1–2 · NF3 remote-clean OES endpoint + RF V/I",
      "sensors": ["In-situ chamber-clean OES/FTIR", "RF shower-head V/I", "Heater susceptor temp", "Sub-fab scrubber status"],
      "notes": "Multi-chamber PECVD / HDP-CVD vacuum cluster tools depositing STI fill, pre-metal dielectric, inter-metal oxide, and SiN/oxynitride passivation."
    },
    {
      "id": "tungsten-deposition",
      "tool": "Tungsten deposition",
      "bay_id": "bay-4",
      "archetype": "vacuum_cluster",
      "count": 2,
      "steps": 6,
      "wafers_per_hour": 15,
      "min": 2,
      "price_usd": [150000, 300000],
      "contamination_zone": "BEOL WF6 contact & via plug fill (primary + hot spare)",
      "open_control_stage": "Stage 1–2 · WF6/H2 MFC + foreline RGA + sub-fab scrubber interlock",
      "sensors": ["WF6/SiH4/H2 mass-flow ratios", "Wafer chuck pressure", "Foreline RGA"],
      "notes": "Load-locked CVD tungsten cluster tools filling 180 nm contact and inter-metal via plugs prior to Bay 5 tungsten CMP."
    },
    {
      "id": "polisher",
      "tool": "Polisher",
      "bay_id": "bay-5",
      "archetype": "cmp",
      "count": 5,
      "steps": 13,
      "wafers_per_hour": 20,
      "min": 5,
      "price_usd": [90000, 600000],
      "contamination_zone": "Segregated slurry bay: STI/PMD oxide (2) · BEOL IMD oxide (2) · Tungsten CMP (1)",
      "open_control_stage": "Stage 2 · Motor-torque & optical endpoint +GAT virtual metrology",
      "sensors": ["Platen/carrier motor torque endpoint", "Pad conditioner downforce", "Slurry pH & flow"],
      "notes": "3-platen rotary 200 mm CMP polishers planarizing shallow trench isolation, inter-level dielectrics, and tungsten contact/via plugs."
    },
    {
      "id": "film-thickness",
      "tool": "Film thickness metrology",
      "bay_id": "bay-6",
      "archetype": "metrology_optical",
      "count": 2,
      "steps": 6,
      "wafers_per_hour": 30,
      "min": 2,
      "price_usd": [100000, 300000],
      "contamination_zone": "Shared non-contact optical metrology (cassette auto-loader)",
      "open_control_stage": "Stage 3 early target · Open spectroscopic ellipsometry fitter",
      "sensors": ["49-point wafer thickness & refractive-index map (gate ox, SiN, ILD)"],
      "notes": "Low-risk early candidate for 100% open control software: mistakes cost a re-measurement, never a batch of wafers."
    },
    {
      "id": "defect-inspection",
      "tool": "Defect inspection",
      "bay_id": "bay-6",
      "archetype": "metrology_sem",
      "count": 2,
      "steps": 2,
      "wafers_per_hour": 10,
      "min": 2,
      "price_usd": [200000, 600000],
      "contamination_zone": "Shared inline defectivity",
      "open_control_stage": "Stage 2 · KLARF wafer-map streaming + open AI ADC classifier",
      "sensors": ["Darkfield/brightfield die-to-die & cell scatter maps (KLARF)"],
      "notes": "Patterned-wafer optical defect scanners pinpointing which vintage chamber or wet hood added particles on a shuttle."
    },
    {
      "id": "defect-review",
      "tool": "Defect review microscope and particle counter",
      "bay_id": "bay-6",
      "archetype": "metrology_optical",
      "count": 2,
      "steps": 0,
      "wafers_per_hour": 1,
      "min": 2,
      "price_usd": [30000, 400000],
      "contamination_zone": "Unpatterned monitor & optical/SEM review",
      "open_control_stage": "Stage 3 early target · Open KLARF coordinate navigation & vision",
      "sensors": ["Unpatterned laser surfscan particle adders", "High-mag defect patch images"],
      "notes": "Daily chamber-qualification particle counters and KLARF-linked review microscopes feeding the open defect library."
    },
    {
      "id": "sorters-markers-scrubbers",
      "tool": "Wafer sorters, laser marker and scrubbers",
      "bay_id": "bay-5",
      "archetype": "sorter_scrubber",
      "count": 5,
      "steps": 0,
      "wafers_per_hour": 1,
      "min": 5,
      "price_usd": [30000, 400000],
      "contamination_zone": "Wafer start laser scribe (2) + Post-CMP double-sided brush scrubbers (3)",
      "open_control_stage": "Stage 3 early target · Open OCR/SEMI T7 wafer-ID & cassette map",
      "sensors": ["SEMI T7 laser-mark OCR reader", "PVA brush torque & DI spray"],
      "notes": "Scribes immutable wafer-genealogy IDs at shuttle launch, splits/merges experiment wafers, and scrubs post-CMP slurry."
    },
    {
      "id": "parametric-test",
      "tool": "Resistance, stress and electrical test",
      "bay_id": "bay-6",
      "archetype": "prober_parametric",
      "count": 4,
      "steps": 0,
      "wafers_per_hour": 1,
      "min": 4,
      "price_usd": [30000, 400000],
      "contamination_zone": "4-point probe, laser bow/stress & end-of-line PCM electrical test",
      "open_control_stage": "Stage 3 early target · Open SMU/LCR parametric test executive",
      "sensors": ["4-pt sheet resistance", "Wafer bow MPa film stress", "PCM NMOS/PMOS I-V, C-V & leakage"],
      "notes": "Measures the 3 dedicated Process Control Monitor (PCM) tiles on every reticle and publishes open BSIM/SPICE validation data."
    }
  ],
  "special_cells": [
    {
      "id": "mask-slx",
      "name": "Mycronic SLX Laser Mask Writer (or Open-Control ALTA)",
      "bay_id": "bay-0",
      "archetype": "mask_writer",
      "role": "Writes 520–900 nm 4×/5× features on pre-coated 6025 quartz blanks in ~35–45 min (1-shift covers ~1,850 plates/yr; 24/7 covers 7,500+)."
    },
    {
      "id": "mask-track",
      "name": "Enclosed 6025 Develop / Chrome-Etch / Clean MaskTrack",
      "bay_id": "bay-0",
      "archetype": "track",
      "role": "Processes pre-coated blanks without an in-house resist spin-coater; supports 30–60% blank savings via quartz reclamation."
    },
    {
      "id": "mask-kla-adc",
      "name": "KLA Die-to-Database Inspector + AI ADC & Pellicle Station",
      "bay_id": "bay-0",
      "archetype": "metrology_sem",
      "role": "Deep-learning AI ADC filters non-repeating MPW nuisance flags (-85% review labor) and triggers 45-min scrap-and-rewrite instead of $1M FIB repair."
    },
    {
      "id": "kgd-prober",
      "name": "Shared-Padring 200 mm Automated KGD Wafer Prober",
      "bay_id": "bay-7",
      "archetype": "prober_parametric",
      "role": "One standardized probe card tests all 63 full tiles (or 252 quarter tiles) across 50 wafers, turning 20–60% early raw yield into 100% verified Known-Good Dies."
    },
    {
      "id": "subtile-saw",
      "name": "Straight-Street Mixed Sub-Tile Wafer Dicing Saw",
      "bay_id": "bay-7",
      "archetype": "sorter_scrubber",
      "role": "Cuts full (3.48×3.48 mm), half (1.70×3.48 mm), and quarter (1.70×1.70 mm) dies on one reticle by halving selected row/column saw pitches."
    },
    {
      "id": "carrier-bonder",
      "name": "Automated KGD Pick-and-Place & 0.1\" Castellated Carrier Wire-Bonder",
      "bay_id": "bay-7",
      "archetype": "carrier_assembly",
      "role": "Picks verified green KGDs from the KLARF map onto 40-pin 0.1\" castellated breadboard carrier modules (with board-level ESD/flash) or bare-die waffle packs."
    }
  ],
  "shuttle_stops": [
    {
      "step": 1,
      "day": "Day 0 · Tue 24:00",
      "title": "Clockwork Shuttle Freeze & Zero-Idle-Silicon Tiling",
      "floor": "L1",
      "bay_id": "bay-0",
      "cam": { "pos": [-30.0, 9.5, 4.8], "target": [-28.2, 1.2, -9.5] },
      "mask_layer": "0 / 24",
      "summary": "Shuttle launches on schedule even at 70% paid fill: 42 paid customer slots (cyan) + 18 unsold slots auto-filled with open SPICE sweeps and free open IP blocks (emerald) + 3 PCM monitors (amber). Automated DRC/LVS and OASIS fracturing finish overnight."
    },
    {
      "step": 2,
      "day": "Days 1–2",
      "title": "Captive 6025 Mask Writing & Scrap-and-Rewrite",
      "floor": "L1",
      "bay_id": "bay-0",
      "cam": { "pos": [-25.5, 7.2, 1.6], "target": [-28.0, 1.1, -9.5] },
      "mask_layer": "Plates 1–24 ready",
      "summary": "Frozen reusable passivation/pad masks are pulled from stock while the 1-shift Mycronic SLX writes ~20 new 6025 plates (~40 min each). AI ADC classifies KLA D2DB scans and auto-rewrites any defective plate in 45 min — saving 3–5 weeks vs. merchant masks."
    },
    {
      "step": 3,
      "day": "Day 3",
      "title": "50-Wafer Cassette Launch & AI Tablet Dispatch (Zero OHT)",
      "floor": "L1",
      "bay_id": "bay-5",
      "cam": { "pos": [-20.0, 8.2, 0.0], "target": [-28.0, 1.0, 8.0] },
      "mask_layer": "Layer 1 / 24",
      "summary": "Two full 25-wafer cassettes (50 wafers = 1,300 raw full-tile dies/slot) receive SEMI T7 laser-scribed IDs in Bay 5 and roll out along the 6.4 m central corridor on an operator's AI-dispatched cart — skipping $20–50M of rigid ceiling OHT rails."
    },
    {
      "step": 4,
      "day": "Days 4–6",
      "title": "FEOL Wells, STI Planarization & Ultra-Clean Gate Oxide",
      "floor": "L1",
      "bay_id": "bay-1",
      "cam": { "pos": [9.3, 9.4, 4.6], "target": [9.3, 1.4, -9.5] },
      "mask_layer": "Layers 1–5 / 24",
      "summary": "Wafers cycle through Bay 5 RCA pre-cleans, Bay 1 vertical quartz furnaces (natively built for 25–50 wafer boats), Bay 5 STI CMP, and Bay 4 analyzer-magnet ion implanters — culminating in clean dry/wet thermal gate-oxide growth."
    },
    {
      "step": 5,
      "day": "Days 7–9",
      "title": "Amber-Bay 180 nm KrF Gate Lithography (Zero Queue Wait)",
      "floor": "L1",
      "bay_id": "bay-2",
      "cam": { "pos": [-10.2, 8.8, 4.4], "target": [-10.2, 1.2, -9.5] },
      "mask_layer": "Layers 6–8 / 24",
      "summary": "Inside the 580 nm yellow room, a 248 nm KrF scanner bridged inline to a coat/develop track prints 180 nm polysilicon gates across 26 scanner shots per wafer. Because tools run at ~55% useful-hours share, the scanner waits for the shuttle rather than the shuttle waiting in a 95%-loaded queue."
    },
    {
      "step": 6,
      "day": "Days 10–14",
      "title": "Vacuum Cluster Etch, Open Telemetry & Salicide",
      "floor": "L1",
      "bay_id": "bay-3",
      "cam": { "pos": [27.7, 8.5, 4.2], "target": [27.7, 1.1, -9.5] },
      "mask_layer": "Layers 9–12 / 24",
      "summary": "Cassettes pump down inside dual load locks on a Bay 3 cluster etcher while the central vacuum robot feeds ICP chambers. Toggle X-Ray (X) to see OES plasma fibers, post-matchbox RF V/I probes, and foreline RGAs streaming to the Unified Namespace — air-gapped from hardwired SEMI S2 safety interlocks."
    },
    {
      "step": 7,
      "day": "Days 15–23",
      "title": "Re-Entrant Back-End Metallization (W Plugs, AlCu & CMP)",
      "floor": "L1",
      "bay_id": "bay-4",
      "cam": { "pos": [-8.4, 9.5, -4.6], "target": [-8.4, 1.2, 9.5] },
      "mask_layer": "Layers 13–24 / 24",
      "summary": "Now isolated onto back-end-dedicated tools, the lot loops through PECVD inter-metal oxides, Bay 5 rotary oxide/tungsten CMP, CVD WF6 via plugs, and PVD Ti/TiN/AlCu sputter stacks — completing all 24 mask layers without needing a separate 90 nm copper line."
    },
    {
      "step": 8,
      "day": "Below the Slab · B1",
      "title": "Sub-Fab Reality Check: What AI Does Not Make Free",
      "floor": "B1",
      "bay_id": "sub-gas",
      "cam": { "pos": [0.0, 2.5, 27.0], "target": [0.0, -5.0, 0.0] },
      "mask_layer": "24/7 Infrastructure",
      "summary": "Drop below the perforated waffle slab: 40+ dry vacuum pumps (with MCSA PdM clamps), double-contained toxic gas cabinets ($12–35M), UPW & POU scrubbers ($20–50M), and chillers/cleanroom ($45–133M). Even if AI cuts staff 10× (270 -> 27), physical plant and gas safety dominate the budget."
    },
    {
      "step": 9,
      "day": "Days 24–28",
      "title": "Shared-Padring KGD Probe, Sub-Tile Saw & 0.1\" Carrier Module",
      "floor": "L1",
      "bay_id": "bay-7",
      "cam": { "pos": [28.2, 8.6, -4.2], "target": [28.2, 1.0, 9.5] },
      "mask_layer": "KGD & Assembly",
      "summary": "Bay 6 logs PCM transistor curves; Bay 7 steps one shared probe card across all 50 wafers, saws mixed full (3.48 mm), half, and quarter (1.70 mm) dies along straight streets, and wire-bonds verified Known-Good Dies onto 0.1\" castellated breadboard carrier modules."
    },
    {
      "step": 10,
      "day": "Day 29",
      "title": "Breadboard-Ready Chips Ship & Open Data Flywheel Publishes",
      "floor": "L1",
      "bay_id": "bay-6",
      "cam": { "pos": [0.0, 26.0, 28.0], "target": [0.0, 0.0, 0.0] },
      "mask_layer": "Run Complete (<30d target)",
      "summary": "Customers test modules on a breadboard the day they arrive. Wafer-level KGD failure maps and chamber traces publish openly with updated SPICE models and silicon-proven open IP blocks — feeding next Tuesday's shuttle while customer GDS stays private."
    }
  ]
} /* END_FAB_TOUR_DATA_JSON */;

export function formatUsdRange(pair) {
  if (!Array.isArray(pair) || pair.length !== 2) return "";
  const fmt = (v) => {
    if (v >= 1e6) {
      const m = v / 1e6;
      return `$${Number.isInteger(m) ? m : m.toFixed(1)}M`;
    }
    if (v >= 1e3) return `$${Math.round(v / 1e3)}k`;
    return `$${v}`;
  };
  return `${fmt(pair[0])}–${fmt(pair[1])}`;
}

export function buildChallengeIssueUrl(item, bay) {
  const base = FAB_TOUR_DATA.meta.repo_issues_url;
  const label = item ? `${bay.num} (${bay.short}) — ${item.tool || item.name}` : `${bay.num} — ${bay.name}`;
  const title = `[Fab Walkthrough Review] ${label}`;
  const body = [
    `### Station / Bay Reviewed`,
    `- **Location:** ${bay.num} · ${bay.name} (${bay.floor})`,
    item && item.tool
      ? `- **Model Tool Group:** \`${item.tool}\` (count: **${item.count}**, steps: **${item.steps}**, WPH: **${item.wafers_per_hour}**, unit price: **${formatUsdRange(item.price_usd)}**)`
      : item
        ? `- **Cell Station:** ${item.name}`
        : `- **Bay Tool Count (of 82):** ${bay.tool_count_in_82}`,
    ``,
    `### Open Question on This Station`,
    `> ${bay.engineer_question || "Is the equipment topology, count, contamination split, or floor footprint realistic?"}`,
    ``,
    `### Your Critique / Correction`,
    `*(What is wrong or missing — e.g., load-lock/cluster config, contamination separation, spare count, WPH, chase clearance, or sub-fab hookup?)*`,
    ``,
    `### Public Reference or Operating Basis`,
    `*(Per SCOPE.md, please share only public sources, textbook/refurbisher specs, or general operating experience — no NDA, confidential quotes, or proprietary vendor data.)*`,
  ].join("\n");
  const params = new URLSearchParams({ title, body });
  return `${base}?${params.toString()}`;
}
