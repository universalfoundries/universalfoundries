// SPDX-License-Identifier: Apache-2.0
// Full-plant simulacrum dataset for Universal Foundries (site/fab-tour.html):
// Inbound Receiving -> N2 Reticle/Wafer/Cold Storage -> In-House Mask Shop ($12–25M) ->
// All 82 Used 200 mm Wafer Tools (Bays 1–6) + B1 Sub-Fab -> KGD Probe & Tartan Straight-Scribe
// Full/Half/Quad Saw -> 0.1" COB Castellated Carrier Packaging ($5–15M) -> ESD Packing & Shipping.
// Parity with models/used_tool_fab_assumptions.json, models/used_tool_fab.py, and
// models/public_fab_assumptions.json is enforced by models/test_fab_tour_sync.py.

export const FAB_TOUR_DATA = /* BEGIN_FAB_TOUR_DATA_JSON */ {
  "meta": {
    "title": "Universal Foundries Full-Plant Simulacrum (180 nm · 200 mm · 1,500 WSPM)",
    "source_model": "models/used_tool_fab.py",
    "source_assumptions": "models/used_tool_fab_assumptions.json",
    "source_budget": "models/public_fab_assumptions.json",
    "source_subtile": "docs/subtile-carrier-plan.md",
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
    "mask_layers": 26,
    "useful_hours_share": 0.55,
    "total_process_tools": 82,
    "cleanroom_sqft": [25000, 35000],
    "cleanroom_usd_per_sqft": [1000, 2500],
    "modeled_cleanroom_sqft": 29450,
    "modeled_plant_m": [96, 36],
    "modeled_plant_sqft": 37200,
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
  "plant_capital_lines_usd": {
    "Test and packaging line": [5000000.0, 15000000.0],
    "Working capital": [10000000.0, 18000000.0],
    "Sensors and open control software": [10000000.0, 15000000.0]
  },
  "tartan_and_cob": {
    "reticle_grid": [7, 9],
    "full_pitch_mm": 3.56,
    "half_pitch_mm": 1.78,
    "saw_street_um": 80,
    "scanner_field_mm": [25.0, 33.0],
    "carrier_module": {
      "dimensions_mm": [21, 51],
      "pins": 40,
      "usable_io_pins": 32,
      "pin_pitch_in": 0.1,
      "unit_cost_assumption_usd": 1.50,
      "onboard_components": [
        "Castellated 40-pin 0.1\" breadboard & SMT edge footprint",
        "COB wire-bonded silicon die under protective liquid glob-top epoxy dome",
        "System-level discrete ESD clamps on external pins (allowing a slimmer 0.15 mm die padring option)",
        "Optional SPI flash, MEMS oscillator, LDO & decoupling capacitors so first silicon boots immediately"
      ]
    },
    "cell_tiers": [
      {
        "id": "full",
        "name": "Full Cell",
        "die_mm": [3.48, 3.48],
        "projects_per_reticle": 63,
        "core_area_std_ring_mm2": 8.53,
        "core_area_slim_ring_mm2": 10.11,
        "pad_pitch_40_um": 318,
        "yield_bringup_pct": 58.9,
        "yield_mature_pct": 96.5,
        "direct_cost_100_modules_usd": 11.63,
        "direct_cost_1000_modules_usd": 3.36
      },
      {
        "id": "half",
        "name": "Half Cell",
        "die_mm": [1.70, 3.48],
        "projects_per_reticle": 126,
        "core_area_std_ring_mm2": 3.33,
        "core_area_slim_ring_mm2": 4.45,
        "pad_pitch_40_um": 229,
        "yield_bringup_pct": 75.9,
        "yield_mature_pct": 98.2,
        "direct_cost_100_modules_usd": 8.01,
        "direct_cost_1000_modules_usd": 2.68
      },
      {
        "id": "quad",
        "name": "Quad (Quarter) Cell",
        "die_mm": [1.70, 1.70],
        "projects_per_reticle": 252,
        "core_area_std_ring_mm2": 1.30,
        "core_area_slim_ring_mm2": 1.96,
        "pad_pitch_40_um": 140,
        "yield_bringup_pct": 87.0,
        "yield_mature_pct": 99.1,
        "direct_cost_100_modules_usd": 6.20,
        "direct_cost_1000_modules_usd": 2.26
      }
    ],
    "presets": [
      {
        "id": "tartan-mixed",
        "label": "Mixed Tartan Shuttle (30 Full · 54 Half · 24 Quad = 108 Slots)",
        "split_cols": [1, 5],
        "split_rows": [1, 4, 7],
        "note": "Splitting 2 full columns and 3 full rows to 1.78 mm half-pitch keeps every diamond-saw street 100% straight edge-to-edge across the 200 mm wafer — zero stop-cuts, zero break-and-remount."
      },
      {
        "id": "all-full",
        "label": "All Full Cells (7 × 9 = 63 Slots · 3.48 × 3.48 mm)",
        "split_cols": [],
        "split_rows": [],
        "note": "Baseline 3.56 mm uniform step pitch: 60 customer slots + 3 PCM monitors (650 raw dies/slot on 25 wafers; 1,300 on 50 wafers)."
      },
      {
        "id": "heavy-hobby",
        "label": "Maker / University Heavy (12 Full · 36 Half · 100 Quad = 148 Slots)",
        "split_cols": [0, 1, 3, 5, 6],
        "split_rows": [1, 2, 4, 6, 7],
        "note": "High-count $500 mission-tier quad cells (~55k GF180 gates each) mixed seamlessly with startup full and half tiles on the exact same straight-saw wafer."
      },
      {
        "id": "all-quad",
        "label": "All Quad Cells (14 × 18 = 252 Slots · 1.70 × 1.70 mm)",
        "split_cols": [0, 1, 2, 3, 4, 5, 6],
        "split_rows": [0, 1, 2, 3, 4, 5, 6, 7, 8],
        "note": "Every column and row halved to 1.78 mm pitch: 252 independent dies per reticle shot (87% bring-up yield even at D0 = 5 defects/cm2)."
      }
    ]
  },
  "bays": [
    {
      "id": "bay-store",
      "num": "Bay S",
      "short": "Storage & Vaults",
      "name": "N2 Reticle Library, 2–8 °C Cold Vault & Wafer Stocker",
      "floor": "L1",
      "iso": "ISO Class 5 / 6 Clean Stocker",
      "bounds": { "x": [-46.5, -34.0], "z": [-15.5, -3.4] },
      "cam": { "pos": [-40.2, 10.6, 5.4], "target": [-40.2, 1.2, -9.5] },
      "color": "#94a3b8",
      "lighting": "clean",
      "tool_count_in_82": 0,
      "budget_note": "$10–18M working capital + $5–15M first spare parts lines",
      "headline": "N2-purged 6025 reticle library (frozen layers + reorder masks), 2–8 °C DUV resist/COB epoxy cold vault, and prime 200 mm wafer stock.",
      "vs_standard": {
        "standard": "Ceiling-hung multi-floor 300 mm overhead FOUP stockers ($15M+) + proprietary reticle SMIF towers locked to OEM MES.",
        "concept": "Modular N2 cabinets storing reusable frozen pad/passivation plates (-15–25% masks/run) and archived shuttle sets for $0-mask re-runs, plus RFID shelf-life tracking on cold resists and COB epoxies."
      },
      "engineer_question": "How many 6025 reticle slots and 200 mm prime/monitor wafer boxes should our N2 vault hold to support 360 runs/yr plus 2–3 years of instant graduation re-runs?"
    },
    {
      "id": "bay-0",
      "num": "Bay 0",
      "short": "Mask Shop",
      "name": "In-House 180/130 nm Captive Photomask Shop",
      "floor": "L1",
      "iso": "ISO Class 4 / 5",
      "bounds": { "x": [-33.0, -19.5], "z": [-15.5, -3.4] },
      "cam": { "pos": [-26.2, 10.5, 5.2], "target": [-26.2, 1.1, -9.5] },
      "color": "#38bdf8",
      "lighting": "cool",
      "tool_count_in_82": 0,
      "budget_note": "$12–25M dedicated in-house mask-shop line in public_fab_budget.py",
      "headline": "Budgeted in our main plan ($12–25M): 1-shift Mycronic SLX writes 20 custom 6025 plates in ~2 days with AI ADC and 45-min scrap-and-rewrite.",
      "vs_standard": {
        "standard": "Orders masks from external merchant shops ($40k–$110k/set, 21–35 day wait); relies on $1M+ FIB repair tools.",
        "concept": "Co-located 1-shift Mycronic SLX (sized for 360+ runs/yr; 4 FTEs) writes pre-coated 6025 blanks in ~35–45 min, skips FIB repair via auto-scrap-and-rewrite, and passes pelliclized plates straight into Bay 2 Litho."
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
      "bounds": { "x": [-18.5, -1.5], "z": [-15.5, -3.4] },
      "cam": { "pos": [-10.0, 11.2, 5.8], "target": [-10.0, 1.2, -9.5] },
      "color": "#fbbf24",
      "lighting": "amber",
      "tool_count_in_82": 13,
      "budget_note": "13 of 82 wafer-line tools (3 KrF + 2 i-line scanners, 4 tracks, 2 CD-SEMs, 2 overlay)",
      "headline": "Full-field 25×33 mm KrF & i-line scanners bridged inline to coat/develop tracks, exposing mixed full, half, and quad tartan reticles.",
      "vs_standard": {
        "standard": "$180M–$380M EUV / ArF immersion scanners locked behind proprietary OPC and closed vendor interfaces.",
        "concept": "Used 248 nm KrF ($0.3–0.7M) and 365 nm full-field i-line ($0.2–0.5M) scanners printing 63 full, 126 half, or 252 quad cells per reticle across 26 masks with zero commercial queue contention."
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
      "bounds": { "x": [-0.5, 15.0], "z": [-15.5, -3.4] },
      "cam": { "pos": [7.2, 11.0, 5.8], "target": [7.2, 1.4, -9.5] },
      "color": "#fb923c",
      "lighting": "clean",
      "tool_count_in_82": 14,
      "budget_note": "14 of 82 wafer-line tools (11 vertical furnace tubes + 3 RTP chambers)",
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
      "bounds": { "x": [16.0, 30.5], "z": [-15.5, -3.4] },
      "cam": { "pos": [23.2, 10.8, 5.6], "target": [23.2, 1.1, -9.5] },
      "color": "#34d399",
      "lighting": "clean",
      "tool_count_in_82": 10,
      "budget_note": "10 of 82 wafer-line tools (7 multi-chamber dry etchers + 3 plasma resist strippers)",
      "headline": "Dual-load-lock vacuum cluster dry etchers retrofitted with aftermarket OES viewport fibers and post-matchbox RF V/I probes.",
      "vs_standard": {
        "standard": "Closed-controller 300 mm ALE/HAR etchers where chamber sensor traces stay locked inside OEM service logs.",
        "concept": "Refurbished 200 mm vacuum cluster etchers (dual load locks -> central hexagonal vacuum robot -> ICP/RIE chambers) streaming 20–50 Hz OES & RF V/I telemetry into our open Unified Namespace."
      },
      "engineer_question": "Are 7 dry-etch cluster tools enough to keep silicon/STI, critical poly gate, oxide contact/via, and AlCu/TiN chlorine metal etch strictly separated while surviving a down mainframe?"
    },
    {
      "id": "bay-8",
      "num": "Bay 8",
      "short": "COB Packaging",
      "name": "0.1\" Castellated COB Packaging, Glob-Top & Reel Line",
      "floor": "L1",
      "iso": "ISO Class 6 Clean Assembly",
      "bounds": { "x": [31.5, 46.5], "z": [-15.5, -3.4] },
      "cam": { "pos": [39.0, 10.5, 5.2], "target": [39.0, 1.0, -9.5] },
      "color": "#10b981",
      "lighting": "clean",
      "tool_count_in_82": 0,
      "budget_note": "Part of $5–15M in-house test & packaging capital line",
      "headline": "KLARF-driven KGD die attach, wedge/ball wire-bond onto 40-pin 0.1\" castellated carriers, glob-top cure, socket test, and waffle/reel output.",
      "vs_standard": {
        "standard": "Ships wafers to external OSATs (3–6 week queue, custom leadframe/substrate NRE, and QFN parts requiring a custom PCB before first bring-up).",
        "concept": "Standardizes the 21×51 mm 40-pin 0.1\" castellated carrier pinout (with onboard ESD/flash/oscillator): full, half, and quad dies wire-bond in house and plug straight into a breadboard on arrival."
      },
      "engineer_question": "For the 21×51 mm 40-pin 0.1\" castellated COB module (plus bare-die waffle-pack and 44 mm SMT tape-and-reel options), what die-bonder + wire-bonder + glob-top dispenser cell hits 3-day assembly?"
    },
    {
      "id": "bay-recv",
      "num": "Bay R",
      "short": "Receiving Dock",
      "name": "Inbound Receiving Dock, Lot QA & Wipe-Down Airlock",
      "floor": "L1",
      "iso": "Loading Dock -> ISO 7 -> ISO 5 Pass-Through",
      "bounds": { "x": [-46.5, -34.0], "z": [3.4, 15.5] },
      "cam": { "pos": [-40.2, 10.6, -5.4], "target": [-40.2, 1.1, 9.5] },
      "color": "#f59e0b",
      "lighting": "clean",
      "tool_count_in_82": 0,
      "budget_note": "Included in $20–45M building shell + $10–18M working capital",
      "headline": "Where prime 200 mm wafers, pre-coated 6025 quartz blanks, panelized 0.1\" castellated PCBs, chemicals, and used-tool crates enter.",
      "vs_standard": {
        "standard": "Separate remote warehouse + multi-building automated material tunnels.",
        "concept": "Direct West-wing receiving dock with barcode/COA intake verification, double-bag de-trashing, and a two-stage IPA wipe-down airlock feeding Bay S Storage and the 6.4 m cleanroom spine."
      },
      "engineer_question": "Is our West-wing dock clearance and staging bay sized adequately to rig in replacement 200 mm cluster mainframes and implanters without disrupting ISO 5 corridor pressure?"
    },
    {
      "id": "bay-5",
      "num": "Bay 5",
      "short": "Wet & CMP",
      "name": "Wet Clean, Rotary CMP & Wafer Start Bay",
      "floor": "L1",
      "iso": "ISO Class 5",
      "bounds": { "x": [-33.0, -16.5], "z": [3.4, 15.5] },
      "cam": { "pos": [-24.8, 11.0, -5.8], "target": [-24.8, 1.1, 9.5] },
      "color": "#22d3ee",
      "lighting": "clean",
      "tool_count_in_82": 18,
      "budget_note": "18 of 82 wafer-line tools (8 wet benches, 5 CMP polishers, 5 sorters/laser-marker/scrubbers)",
      "headline": "25-wafer cassette RCA/solvent wet benches, isolated rotary CMP planarization, and wafer genealogy laser scribing.",
      "vs_standard": {
        "standard": "High-throughput 300 mm stacked single-wafer spin cleaners tied to ceiling OHT stockers.",
        "concept": "8 exhausted polypropylene batch wet benches (47 steps, 100 WPH) built around 25-wafer cassettes, paired with 5 rotary CMP polishers and dedicated post-CMP brush scrubbers."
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
      "bounds": { "x": [-15.5, 2.0], "z": [3.4, 15.5] },
      "cam": { "pos": [-6.8, 11.4, -6.0], "target": [-6.8, 1.2, 9.5] },
      "color": "#a78bfa",
      "lighting": "clean",
      "tool_count_in_82": 17,
      "budget_note": "17 of 82 wafer-line tools (3 general insulator, 3 gap-fill oxide, 4 metal PVD, 2 tungsten CVD, 5 ion implanters)",
      "headline": "Multi-chamber PECVD/PVD/W vacuum clusters and 90-degree analyzer-magnet ion implanters with foreline RGA diagnostics.",
      "vs_standard": {
        "standard": "Copper damascene electroplating and ALD barriers requiring strict 300 mm Cu contamination zones.",
        "concept": "Proven 180/130 nm planar Ti/TiN + CVD tungsten plugs + PVD AlCu interconnect stack — avoiding a separate copper line while keeping FEOL dielectrics isolated from BEOL metals."
      },
      "engineer_question": "Are 2 medium-current, 1 high-current and 2 high-energy implanters enough, if the high-energy ones can also run source/drain implants? And do 12 CVD/PVD/W cluster tools cover our draft 180 nm flow?"
    },
    {
      "id": "bay-6",
      "num": "Bay 6",
      "short": "Metrology",
      "name": "Inline Metrology, Defectivity & Parametric Test Bay",
      "floor": "L1",
      "iso": "ISO Class 5",
      "bounds": { "x": [3.0, 17.5], "z": [3.4, 15.5] },
      "cam": { "pos": [10.2, 10.6, -5.4], "target": [10.2, 1.0, 9.5] },
      "color": "#60a5fa",
      "lighting": "clean",
      "tool_count_in_82": 10,
      "budget_note": "10 of 82 wafer-line tools (2 film thickness, 2 defect inspect, 2 review/particle, 4 parametric/stress)",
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
      "short": "Probe & Tartan Saw",
      "name": "Shared-Padring KGD Probe & Tartan Straight-Scribe Saw Bay",
      "floor": "L1",
      "iso": "ISO Class 6 Probe & Singulation",
      "bounds": { "x": [18.5, 32.0], "z": [3.4, 15.5] },
      "cam": { "pos": [25.2, 10.5, -5.4], "target": [25.2, 1.0, 9.5] },
      "color": "#34d399",
      "lighting": "clean",
      "tool_count_in_82": 0,
      "budget_note": "Part of $5–15M in-house test & packaging capital line",
      "headline": "Shared-padring wafer sort + straight-through diamond sawing of mixed full (3.48 mm), half (1.70×3.48 mm), and quad (1.70 mm) cells on one wafer.",
      "vs_standard": {
        "standard": "Requires custom $10k–$25k probe cards per chip or forces uniform die sizes across the reticle so the wafer saw can cut straight streets.",
        "concept": "Tartan row/column half-pitch splitting (`3.56 mm` & `1.78 mm`) keeps 100% of saw streets straight edge-to-edge across the 200 mm wafer — mixing full, half, and quad cells at zero extra scribing cost."
      },
      "engineer_question": "With 80 µm straight saw streets on mixed 3.56 mm / 1.78 mm tartan pitches, does a single dual-spindle 200 mm dicing saw easily clear 50 wafers/day with UV tape mount?"
    },
    {
      "id": "bay-ship",
      "num": "Bay X",
      "short": "Pack & Shipping",
      "name": "ESD Dry-Pack, QR Provenance Labeling & Outbound Courier Dock",
      "floor": "L1",
      "iso": "ESD-Controlled Fulfillment & Courier Bay",
      "bounds": { "x": [33.0, 46.5], "z": [3.4, 15.5] },
      "cam": { "pos": [39.8, 10.5, -5.4], "target": [39.8, 1.0, 9.5] },
      "color": "#38bdf8",
      "lighting": "clean",
      "tool_count_in_82": 0,
      "budget_note": "Fulfillment & express outbound dock (<30-day door-to-door)",
      "headline": "Vacuum moisture-barrier dry-pack for 0.1\" carrier tubes, bare-die waffle packs, and SMT reels, QR-linked to open wafer telemetry.",
      "vs_standard": {
        "standard": "Multi-hop freight from foundry -> probe house -> OSAT -> distributor -> customer (weeks of customs and broker handoffs).",
        "concept": "Tested 0.1\" breadboard modules, bare-die waffle packs, and SMT reels seal in dry packs with QR lot-genealogy links and leave the East courier dock the afternoon Bay 8 test passes."
      },
      "engineer_question": "For 40-pin 21×51 mm castellated modules supplied to PCB assembly houses as well as breadboard users, should standard carrier-tape reel or JEDEC matrix tray be our automated default?"
    }
  ],
  "subfab_zones": [
    {
      "id": "sub-vacuum",
      "num": "B1 · Zone A",
      "short": "Vacuum Forelines",
      "name": "Dry & Turbo Backing Pumps + MCSA Predictive Maintenance",
      "floor": "B1",
      "bounds": { "x": [1.0, 32.0], "z": [-15.5, 15.5] },
      "cam": { "pos": [20.0, -0.8, 22.5], "target": [16.5, -5.2, 0.0] },
      "color": "#34d399",
      "capex_label": "First spare parts & pump rebuilds: $5–15M",
      "headline": "40+ dry screw/roots backing pumps sit directly beneath Bays 3 & 4 vacuum clusters with clamp-on MCSA & vibration sensors.",
      "detail": "Clamp-on motor-current and vibration transducers give 2–4 weeks advance warning before a dry pump seizes mid-shuttle (modeled on ST Catania's ~85% unplanned-pump-failure cut).",
      "agent_control": {
        "legacy_limit": "Sub-fab dry pumps on vintage 200 mm lines run to failure or rely on fixed calendar rebuilds; an unexpected bearing or byproduct seizure mid-etch scraps a 50-wafer shuttle lot.",
        "open_stack": "Clamp-on 3-axis MEMS accelerometers + Motor Current Signature Analysis (MCSA) CTs streaming over MQTT Sparkplug B into an open anomaly model.",
        "performance_gain": "Detects rotor drag and bearing wear 2–4 weeks early (~85% fewer unplanned pump crashes per ST Catania benchmark), scheduling swaps between shuttles with zero lot loss.",
        "safety_bound": "Read-only clamp-on sensing; hardwired thermal/overcurrent trip relays and N2 purge interlocks remain on the pump controller."
      }
    },
    {
      "id": "sub-gas",
      "num": "B1 · Zone B",
      "short": "Gas & Chemicals",
      "name": "Bulk & Toxic Gas Bunker + Hardwired SEMI S2 Interlocks",
      "floor": "B1",
      "bounds": { "x": [-34.0, 0.0], "z": [3.5, 15.5] },
      "cam": { "pos": [-20.0, -0.8, 23.0], "target": [-17.0, -5.2, 9.5] },
      "color": "#fbbf24",
      "capex_label": "Gas and chemical systems: $12–35M",
      "headline": "Double-contained specialty gas cabinets (SiH4, Cl2, BCl3, NF3, WF6, dopants) wired to an air-gapped SEMI S2 hardware safety PLC.",
      "detail": "AI agents cannot open or override gas shutoffs. Hydride/halide sensors, seismic valves, and EMO mushroom loops remain 100% hardwired — and set the true minimum 24/7 EHS shift crew.",
      "agent_control": {
        "legacy_limit": "Cylinder pressure decay, regulator creep, and trace moisture/line-purge anomalies sit on isolated gas-cabinet PLCs until an inline tool alarms mid-run.",
        "open_stack": "Read-only Modbus/OPC-UA mirror from the gas management system into the Unified Namespace, correlating cylinder switchovers with wafer-level RGA and defect maps.",
        "performance_gain": "Predicts specialty-gas cylinder depletion before a 50-wafer batch starts, catches trace moisture/regulator drift early, and automates EHS audit logs.",
        "safety_bound": "Strictest air-gap in the fab: AI is 100% read-only; SEMI S2 pneumatic cylinder shutoffs, toxic-gas sniffers, seismic sensors, and EMO loops are hardwired."
      }
    },
    {
      "id": "sub-upw-abatement",
      "num": "B1 · Zone C",
      "short": "UPW & Scrubbers",
      "name": "Ultra-Pure Water Loop, POU Scrubbers & Acid-Waste Treatment",
      "floor": "B1",
      "bounds": { "x": [-34.0, -18.0], "z": [-15.5, -3.5] },
      "cam": { "pos": [-27.0, -0.8, -22.5], "target": [-26.0, -5.2, -9.5] },
      "color": "#38bdf8",
      "capex_label": "Water, power and waste treatment: $20–50M",
      "headline": "RO/EDI ultra-pure water polishing for Bay 5 wet benches/CMP plus point-of-use burn/wet exhaust scrubbers and AWN tanks.",
      "detail": "Shows why 'things AI does not cut' dominate our $240–700M budget — and why an existing semiconductor shell with intact UPW/AWN/power saves $70–190M.",
      "agent_control": {
        "legacy_limit": "UPW pumps and point-of-use scrubbers run at static worst-case flow/burn rates 24/7 even when bays sit between shuttle lots, wasting power, fuel gas, and RO membranes.",
        "open_stack": "Open BMS/PLC supervisory bridge linking Bay 3/4/5 tool state (SEMI E10 standby vs. processing) to UPW RO pressure staging and scrubber turndown modes.",
        "performance_gain": "~9% UPW pumping electricity cut via condition-based RO membrane cleaning and automated TOC/resistivity excursion correlation back to Bay 5 wet cleans.",
        "safety_bound": "Supervisory setpoints stay clamped inside hard PLC limits; scrubber flame/water-flow loss interlocks hard-halt upstream CVD/etch gas valves directly."
      }
    },
    {
      "id": "sub-hvac-uns",
      "num": "B1 · Zone D",
      "short": "Chillers & UNS",
      "name": "Dual-Temp Chillers, Dynamic FFU Air Return & On-Prem Unified Namespace",
      "floor": "B1",
      "bounds": { "x": [-17.0, 0.0], "z": [-15.5, -3.5] },
      "cam": { "pos": [-8.5, -0.8, -22.5], "target": [-8.5, -5.2, -9.5] },
      "color": "#a78bfa",
      "capex_label": "Cleanroom ($25–88M) + Building ($20–45M) + Open Control ($10–15M)",
      "headline": "Supervisory AI trims HVAC/chiller/FFU electricity 10–15% while an air-gapped SEMI E187 on-prem GPU/UNS rack logs all 82+ tools.",
      "detail": "6–7 °C dehumidification + 16 °C sensible cooling coils feed the ISO 5 FFU ceiling; closed-loop inference runs 100% on-premises inside the segmented OT DMZ.",
      "agent_control": {
        "legacy_limit": "Cleanroom FFUs and chillers consume 40–50% of fab electricity at fixed fan speeds, while legacy VAX/OpenVMS MES silos discard high-frequency sensor traces.",
        "open_stack": "On-prem SEMI E187 OT cluster (Kafka/MQTT + TimescaleDB/ClickHouse + BoTorch/PyTorch) running dynamic FFU airflow & dual-temp chiller staging.",
        "performance_gain": "15–20% FFU fan energy cut and ~12% chiller electricity cut with zero ISO-class particle excursions, while unifying every bay in one open time-series lineage.",
        "safety_bound": "Hard BMS minimums enforce positive cleanroom differential pressure and ISO 4/5 particle ceilings; zero cloud WAN dependency for fab operations."
      }
    }
  ],
  "tool_groups": [
    {
      "id": "krf-scanner",
      "tool": "KrF scanner",
      "bay_id": "bay-2",
      "archetype": "scanner_track",
      "count": 3,
      "steps": 11,
      "wafers_per_hour": 50,
      "min": 3,
      "price_usd": [300000, 700000],
      "contamination_zone": "Photo · ISO 4 mini-env (248 nm DUV)",
      "open_control_stage": "Stage 2 · SECS/GEM recipe envelope + overlay R2R + OPC loop",
      "sensors": ["Barometric/thermal lens drift", "Laser pulse energy", "Per-field aberration/CD feedback to Bay 0 OPC"],
      "notes": "25×33 mm full-field 4× reduction DUV step-and-scan for critical 180 nm (and future 130 nm) STI, gate, contact, and lower metal layers; bridged inline to coat/develop tracks.",
      "agent_control": {
        "legacy_limit": "Used 200 mm KrF scanners store local alignment tables, require manual send-ahead pilot wafers, and each aged projection lens has unique Zernike aberration/flare signatures that static foundry OPC rules ignore.",
        "open_stack": "Open secsgem HSMS gateway + Python cross-scanner R2R overlay/dose solver + closed-loop Bossung/CD-SEM telemetry feeding Bay 0's differentiable OPC/ILT mask optimizer.",
        "performance_gain": "Eliminates send-ahead pilot wafers (saving 1–2 days per shuttle), matches all 3 KrF scanners, and feeds real scanner lens/etch signatures back into Bay 0 mask optimization to widen 180 nm depth-of-focus and unlock 130 nm on the same scanners.",
        "safety_bound": "Agent adjusts only bounded recipe offsets (dose ±5%, translation/scale/rotation within signed limits); laser shutter and stage interlocks remain OEM-hardwired."
      }
    },
    {
      "id": "iline-scanner",
      "tool": "i-line scanner, full field",
      "bay_id": "bay-2",
      "archetype": "scanner_track",
      "count": 2,
      "steps": 19,
      "wafers_per_hour": 50,
      "min": 2,
      "price_usd": [200000, 500000],
      "contamination_zone": "Photo · ISO 4 mini-env (365 nm Hg lamp)",
      "open_control_stage": "Stage 2 · SECS/GEM bounded recipe dispatch",
      "sensors": ["365 nm lamp dose integrator", "Stage interferometer trace", "SECS/GEM"],
      "notes": "Full-field i-line scanner matching the exact 25×33 mm reticle grid for well implants, upper metals, and passivation layers without shrinking the tartan reticle.",
      "agent_control": {
        "legacy_limit": "Cross-generation mix-and-match overlay (365 nm i-line matching 248 nm KrF stage grids) suffers lens-distortion residuals, and static un-optimized masks force borderline metal/via layers onto scarce KrF scanners.",
        "open_stack": "Unified Namespace stage-grid distortion map + automated Hg-lamp aging dose compensator + Bay 0 agentic model-OPC / SRAF retargeting tuned on excess ramp-up test slots.",
        "performance_gain": "Pre-compensates KrF-to-i-line field magnification across 14 layers and uses in-house OPC (validated in unsold test slots) to pull borderline layers off 248 nm KrF onto cheaper 365 nm i-line capacity.",
        "safety_bound": "Bounded exposure-dose and alignment-offset envelope signed by litho integration engineer; UV lamp housing interlocks hardwired."
      }
    },
    {
      "id": "coat-develop-track",
      "tool": "Coat and develop track",
      "bay_id": "bay-2",
      "archetype": "track",
      "count": 4,
      "steps": 30,
      "wafers_per_hour": 50,
      "min": 4,
      "price_usd": [150000, 400000],
      "contamination_zone": "Photo · Amine-filtered DUV & i-line resist",
      "open_control_stage": "Stage 2 · SECS/GEM + hotplate thermal FDC",
      "sensors": ["Multi-zone PEB hotplate RTDs", "Spin-cup RPM & exhaust flow", "Chemical dispense flow"],
      "notes": "Spin-coat, soft-bake, post-exposure bake (PEB critical for DUV chemically amplified resist), and TMAH developer modules physically bridged to Bay 2 scanners.",
      "agent_control": {
        "legacy_limit": "Chemically amplified DUV resist changes gate CD by several nm per °C of Post-Exposure Bake (PEB) plate drift or per minute of post-exposure queue delay (T-topping).",
        "open_stack": "Side-channel multi-zone RTD & spin-exhaust DAQ + event-driven RL track-to-scanner pacing agent tracking wafer-level coat-to-expose-to-PEB seconds.",
        "performance_gain": "Enforces deterministic post-exposure delay (<90 s variance) and feeds per-hotplate thermal offsets into CD Virtual Metrology, cutting gate-CD 3σ spread across all 25 litho steps.",
        "safety_bound": "Solvent/TMAH dispense valves, spin-cup exhaust interlocks, and hotplate thermal cutoffs remain hardwired to track safety PLCs."
      }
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
      "notes": "Automated vacuum-load-lock CD-SEM measuring critical gate poly (0.18 µm for 1.8 V) and contact after-develop and after-etch line widths.",
      "agent_control": {
        "legacy_limit": "Vintage CD-SEMs run brittle pattern-recognition templates that stall on MPW reticles, and summary-only CD averages throw away the 2D corner-rounding/line-end data needed to improve mask OPC.",
        "open_stack": "Open Python SEM contour/linescan extractor & ViT pattern-locator measuring thousands of excess-slot OPC/ILT test gauges per shuttle -> feeds Bay 3 etch trim & Bay 0 mask-optimization models.",
        "performance_gain": "Eliminates manual pattern-assist holds, trims Bay 3 gate etch per wafer, and gives Bay 0's OPC/ILT agents dense 2D silicon contour ground truth from every ramp-up shuttle.",
        "safety_bound": "Measurement-only tool (zero wafer-batch scrap risk — prime early Stage 3 open-software target); high-voltage electron column vacuum interlocks stay hardware-enforced."
      }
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
      "notes": "Optical overlay tool feeding run-to-run scanner alignment corrections into the Unified Namespace before wafers leave the yellow room.",
      "agent_control": {
        "legacy_limit": "Legacy optical overlay tools run closed 1990s frame-grabbers and proprietary 6-parameter alignment solvers locked to a single scanner vendor.",
        "open_stack": "Modern industrial CMOS camera + open-source sub-pixel Fourier/box-in-box registration pipeline publishing vendor-neutral 10-parameter wafer/field models.",
        "performance_gain": "Revives $50k–$150k used overlay tools with sub-2 nm repeatability and unifies mixed-vendor KrF and i-line scanners under one shared alignment model.",
        "safety_bound": "Non-destructive optical measurement; auto-holds lot for human review if residual 3σ exceeds the 180 nm overlay budget (~35–45 nm)."
      }
    },
    {
      "id": "dry-etcher",
      "tool": "Dry etcher",
      "bay_id": "bay-3",
      "archetype": "vacuum_cluster",
      "count": 7,
      "steps": 16,
      "wafers_per_hour": 15,
      "min": 7,
      "price_usd": [90000, 220000],
      "contamination_zone": "Segregated: FEOL Si/Poly (2) · Dielectric/Via (3) · BEOL Metal (2)",
      "open_control_stage": "Stage 1–2 · OES/RF/RGA side-channel + SECS/GEM envelope",
      "sensors": ["Viewport OES plasma spectrometer", "Post-matchbox RF V/I/phase probe", "Foreline RGA", "Sub-fab dry-pump MCSA"],
      "notes": "Multi-chamber 200 mm vacuum cluster tools: dual atmospheric-to-vacuum cassette load locks -> central hexagonal vacuum transfer robot -> bolt-on ICP/RIE chambers.",
      "agent_control": {
        "legacy_limit": "Used ICP/RIE etchers differ chamber-to-chamber in wall polymer seasoning and RF matchbox wear; legacy SECS-I (~1 Hz) misses millisecond micro-arcs, and bringing up a new open etch recipe normally takes 100–200+ trial wafers.",
        "open_stack": "20–50 Hz viewport OES + inline post-matchbox RF V/I/harmonic DAQ + foreline RGA + 'human-first, computer-last' BoTorch Bayesian recipe optimizer (Lam Research Nature 2023 architecture).",
        "performance_gain": "Cuts open-process etch recipe development cost ~2× (and up to 10× on targeted deep-etch splits), stops plasma steps on exact OES chemical endpoint rather than conservative timed over-etches, and auto-holds a drifting chamber after wafer 1 instead of scrapping 50.",
        "safety_bound": "Agent selects parameters strictly inside engineer-signed RF/pressure/MFC bounds; Cl2/BCl3/HBr gas valves, slit-valve vacuum interlocks, and RF cover switches stay hardwired."
      }
    },
    {
      "id": "resist-strip",
      "tool": "Resist strip",
      "bay_id": "bay-3",
      "archetype": "strip_cluster",
      "count": 3,
      "steps": 30,
      "wafers_per_hour": 40,
      "min": 3,
      "price_usd": [50000, 120000],
      "contamination_zone": "Segregated: FEOL pre-metal (2) · BEOL post-metal (1)",
      "open_control_stage": "Stage 2–3 · Downstream microwave/RF O2/N2 asher",
      "sensors": ["Optical OH/CO endpoint diode", "Chuck temperature", "Foreline pressure"],
      "notes": "Downstream plasma ashers with vacuum load locks stripping photoresist without direct ion bombardment damage after etch or high-dose implant.",
      "agent_control": {
        "legacy_limit": "Fixed-time O2 plasma ashing either leaves crusted high-dose-implant resist residue or over-oxidizes exposed silicon/metal surfaces, adding unnecessary cycle minutes across 30 strip steps.",
        "open_stack": "Open optical CO/OH emission endpoint detector + chuck-temperature ramp guard replacing dead DOS/OS2 asher controllers.",
        "performance_gain": "Terminates each of the 30 strip steps within seconds of true resist clear — cutting cumulative batch strip time ~20–30% and preventing crust-popping particle bursts after high-current S/D implants.",
        "safety_bound": "Microwave/RF interlock, chamber over-temp cutout, and vacuum door switches stay hardwired."
      }
    },
    {
      "id": "wet-bench",
      "tool": "Wet bench",
      "bay_id": "bay-5",
      "archetype": "wet_bench",
      "count": 8,
      "steps": 47,
      "wafers_per_hour": 100,
      "min": 8,
      "price_usd": [150000, 400000],
      "contamination_zone": "Segregated: Pre-gate/RCA (3) · HF/Oxide (2) · Post-etch/BEOL solvent (3)",
      "open_control_stage": "Stage 1–3 · PLC/KVM tap -> open bath timer & hoist controller",
      "sensors": ["Bath resistivity & temp", "Megasonic power", "Exhaust differential pressure", "Hardwired HF/chemical interlocks"],
      "notes": "Exhausted polypropylene/PVDF wet hoods built natively around 25-wafer cassettes with automated transfer hoists and Marangoni/IPA dryers.",
      "agent_control": {
        "legacy_limit": "Wet cleans are the single highest step-count operation in the fab (47 steps!). Legacy benches often lack SECS/GEM entirely ('blind tools'), runs expire if pre-gate -> furnace Q-time exceeds ~2–4 hours, and chemical baths get dumped on wasteful fixed timers.",
        "open_stack": "PLC/Modbus + KVM-OCR bridge (upgrading to open hoist/bath PLC logic) coupled to the RL Q-time scheduler and real-time H2O2/NH4OH/HF concentration & DI-resistivity models.",
        "performance_gain": "Zeroes out pre-gate native-oxide Q-time expirations (coordinating Bay 5 RCA finish with Bay 1 furnace boat availability to the minute), cuts DI rinse time via live 18.2 MΩ-cm endpoint, and stretches bath life safely.",
        "safety_bound": "Hardwired sash/exhaust flow, liquid-level/over-temp heaters, and HF leak/drain-divert safety PLCs cannot be overridden by software."
      }
    },
    {
      "id": "medium-current-implanter",
      "tool": "Medium-current implanter",
      "bay_id": "bay-4",
      "archetype": "implanter",
      "count": 2,
      "steps": 11,
      "wafers_per_hour": 40,
      "min": 2,
      "price_usd": [200000, 600000],
      "contamination_zone": "Shallow well, threshold and 5–6 V extension implants",
      "open_control_stage": "Stage 1–2 · SECS/GEM + Faraday dose & RGA telemetry (leave HV last)",
      "sensors": [
        "Faraday cup dose integrator",
        "90° analyzer magnet current",
        "Endstation cryo/turbo RGA",
        "Hardwired X-ray/HV/arsine safety PLC"
      ],
      "notes": "Single-wafer beamline tool with precise dose and tilt. Every threshold implant runs here.",
      "agent_control": {
        "legacy_limit": "Beam species switches (B / P / As) and ion-source filament aging cause 30–90 min tuning stalls, while resist outgassing in the endstation skews Faraday dose integration.",
        "open_stack": "Read/advisory SECS/GEM + high-rate beam-current/magnet-B-field/endstation-RGA logger + species-grouped shuttle batching & auto-tune copilot (explicitly kept wrapped, not rewritten early, due to HV/X-ray/arsine hazards).",
        "performance_gain": "Sequences multi-shuttle well/LDD/S-D implants to minimize species changeovers, flags source-filament failure before beam drop mid-cassette, and applies real-time pressure-charge neutralization checks.",
        "safety_bound": "Left last in controller replacement: 100+ kV cages, X-ray lead shielding, and sub-atmospheric Arsine/Phosphine gas interlocks remain 100% OEM/SEMI S2 hardware-locked."
      }
    },
    {
      "id": "high-current-implanter",
      "tool": "High-current implanter",
      "bay_id": "bay-4",
      "archetype": "implanter",
      "count": 1,
      "steps": 6,
      "wafers_per_hour": 40,
      "min": 1,
      "price_usd": [300000, 900000],
      "contamination_zone": "1.8 and 3.3 V extension and source/drain implants",
      "open_control_stage": "Stage 1–2 · SECS/GEM + Faraday dose & RGA telemetry (leave HV last)",
      "sensors": [
        "Faraday cup dose integrator",
        "90° analyzer magnet current",
        "Endstation cryo/turbo RGA",
        "Hardwired X-ray/HV/arsine safety PLC"
      ],
      "notes": "High beam current for the heavy source/drain and gate-doping implants. Only one, so the high-energy tools must be able to cover for it.",
      "agent_control": {
        "legacy_limit": "Beam species switches (B / P / As) and ion-source filament aging cause 30–90 min tuning stalls, while resist outgassing in the endstation skews Faraday dose integration.",
        "open_stack": "Read/advisory SECS/GEM + high-rate beam-current/magnet-B-field/endstation-RGA logger + species-grouped shuttle batching & auto-tune copilot (explicitly kept wrapped, not rewritten early, due to HV/X-ray/arsine hazards).",
        "performance_gain": "Sequences multi-shuttle well/LDD/S-D implants to minimize species changeovers, flags source-filament failure before beam drop mid-cassette, and applies real-time pressure-charge neutralization checks.",
        "safety_bound": "Left last in controller replacement: 100+ kV cages, X-ray lead shielding, and sub-atmospheric Arsine/Phosphine gas interlocks remain 100% OEM/SEMI S2 hardware-locked."
      }
    },
    {
      "id": "high-energy-implanter",
      "tool": "High-energy implanter",
      "bay_id": "bay-4",
      "archetype": "implanter",
      "count": 2,
      "steps": 3,
      "wafers_per_hour": 40,
      "min": 2,
      "price_usd": [400000, 1200000],
      "contamination_zone": "Deep N-well, N-well and P-well implants",
      "open_control_stage": "Stage 1–2 · SECS/GEM + Faraday dose & RGA telemetry (leave HV last)",
      "sensors": [
        "Faraday cup dose integrator",
        "90° analyzer magnet current",
        "Endstation cryo/turbo RGA",
        "Hardwired X-ray/HV/arsine safety PLC"
      ],
      "notes": "Adds a second accelerator to reach the hundreds of keV to MeV that deep wells need. We want the combined high-current/high-energy type, so it can also back up the high-current tool.",
      "agent_control": {
        "legacy_limit": "Beam species switches (B / P / As) and ion-source filament aging cause 30–90 min tuning stalls, while resist outgassing in the endstation skews Faraday dose integration.",
        "open_stack": "Read/advisory SECS/GEM + high-rate beam-current/magnet-B-field/endstation-RGA logger + species-grouped shuttle batching & auto-tune copilot (explicitly kept wrapped, not rewritten early, due to HV/X-ray/arsine hazards).",
        "performance_gain": "Sequences multi-shuttle well/LDD/S-D implants to minimize species changeovers, flags source-filament failure before beam drop mid-cassette, and applies real-time pressure-charge neutralization checks.",
        "safety_bound": "Left last in controller replacement: 100+ kV cages, X-ray lead shielding, and sub-atmospheric Arsine/Phosphine gas interlocks remain 100% OEM/SEMI S2 hardware-locked."
      }
    },
    {
      "id": "furnace-tube",
      "tool": "Furnace tube",
      "bay_id": "bay-1",
      "archetype": "vertical_furnace",
      "count": 11,
      "steps": 12,
      "wafers_per_hour": 17,
      "min": 11,
      "price_usd": [40000, 185000],
      "contamination_zone": "Segregated: Gate/well dry-wet ox (4) · LPCVD poly/SiN (4) · Anneal/alloy (3)",
      "open_control_stage": "Stage 2 · 3-zone thermocouple profile + SECS/PLC envelope",
      "sensors": ["3-zone spike/paddle thermocouples", "MFC gas flow traces", "Quartz boat elevator torque"],
      "notes": "Vertical quartz furnace tubes holding 50–100 wafers per batch (two 25-wafer shuttle cassettes plus monitor wafers) with zero single-wafer queue overhead.",
      "agent_control": {
        "legacy_limit": "A 4–6 hour thermal oxidation or LPCVD SiN/poly cycle cannot be sped up physically, so any boat-position thermal gradient (±1.5 °C across top/center/bottom) or idle loading wait directly hurts Vth uniformity and TAT.",
        "open_stack": "Open SECS/Modbus bridge logging 3-zone/5-zone thermocouple ramps + Bay 6 ellipsometry feedback to fit per-tube Arrhenius zone-trim models and predictive boat pre-stabilization.",
        "performance_gain": "Flattens top-to-bottom 50-wafer boat gate-oxide thickness within sub-Ångström R2R targets across aged heater elements, and pre-ramps tubes just-in-time as cassettes finish Bay 5 RCA clean.",
        "safety_bound": "Over-temperature heater contactors, H2/O2 pyrogenic torch flame-out shutoffs, and boat-elevator torque stops remain hardwired."
      }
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
      "notes": "Load-locked single-wafer Rapid Thermal Processing (RTP) chambers for shallow junction activation and TiSi2/CoSi2 salicidation.",
      "agent_control": {
        "legacy_limit": "Multi-project MPW wafers vary in backside/pattern emissivity, causing legacy single-band pyrometers on 200 mm RTPs to overshoot or undershoot 1,000 °C spike anneals by 5–15 °C.",
        "open_stack": "100 Hz pyrometer + per-lamp-zone current/voltage DAQ feeding an open emissivity-compensated thermal observer calibrated against Bay 6 4-point sheet-resistance maps.",
        "performance_gain": "Tightens S/D dopant activation and CoSi2/TiSi2 sheet-resistance uniformity across wafers and flags aging tungsten-halogen bulbs before one blows during a spike ramp.",
        "safety_bound": "Quartz-chamber cooling-water flow, O2 ppm purge lock, and max lamp-power hardware limiters remain independent."
      }
    },
    {
      "id": "metal-deposition",
      "tool": "Metal deposition",
      "bay_id": "bay-4",
      "archetype": "vacuum_cluster",
      "count": 4,
      "steps": 11,
      "wafers_per_hour": 15,
      "min": 4,
      "price_usd": [200000, 500000],
      "contamination_zone": "BEOL PVD Clusters (Ti/TiN liner + AlCu interconnect + Co/Ti salicide)",
      "open_control_stage": "Stage 1–2 · DC-magnetron V/I + cryo/RGA base-vacuum guard",
      "sensors": ["Magnetron target kWh & V/I", "Transfer-hub base-vacuum ion gauge & RGA", "Degasser heater trace"],
      "notes": "High-vacuum multi-chamber PVD sputter mainframes (Endura class): dual cassette load locks, degas chamber, pre-clean, and Ti/TiN/AlCu magnetron chambers around a central vacuum robot.",
      "agent_control": {
        "legacy_limit": "As a PVD sputter target erodes over its kWh life, deposition rate and radial sheet-resistance uniformity drift; trace H2O outgassing in the transfer hub poisons Ti/TiN contact resistance silently until end-of-line test.",
        "open_stack": "Transfer-hub RGA + magnetron V/I/kWh Side-Channel DAQ + R2R deposition-time compensator tied to Bay 6 4-point probe maps.",
        "performance_gain": "Auto-adjusts sputter time/power across target life to hold AlCu/TiN sheet resistance flat without daily manual qual wafers, and blocks slit-valve opening if RGA spots a micro-leak or un-degassed wafer.",
        "safety_bound": "DC-magnetron high-voltage interlocks, cryo-pump regeneration valves, and vacuum slit-valve protections stay PLC-enforced."
      }
    },
    {
      "id": "general-insulator-deposition",
      "tool": "General insulator deposition",
      "bay_id": "bay-4",
      "archetype": "vacuum_cluster",
      "count": 3,
      "steps": 10,
      "wafers_per_hour": 15,
      "min": 3,
      "price_usd": [120000, 280000],
      "contamination_zone": "Spacer liner, silicide block, contact etch stop, cap oxides and passivation",
      "open_control_stage": "Stage 1–2 · NF3 remote-clean OES endpoint + RF V/I",
      "sensors": [
        "In-situ chamber-clean OES/FTIR",
        "RF shower-head V/I",
        "Heater susceptor temp",
        "Sub-fab scrubber status"
      ],
      "notes": "PECVD cluster tools for the films that do not have to fill narrow gaps.",
      "agent_control": {
        "legacy_limit": "PECVD oxide/nitride chambers accumulate dielectric buildup that flakes onto wafers or shifts film thickness/stress; measuring every lot on physical ellipsometers creates metrology queues across 10 steps.",
        "open_stack": "Graph Attention Network (GAT) Virtual Metrology (Intel Foundry / ASU 2026 architecture) over RF V/I, heater temp, and MFC traces + OES endpoint on NF3 chamber cleans.",
        "performance_gain": "Predicts wafer-level ILD thickness and stress immediately at chamber unload (allowing 60–80% physical metrology skip on stable chambers) and ends NF3 cleans cleanly without over-etching aluminum showerheads.",
        "safety_bound": "Pyrophoric SiH4 + NF3 gas-box interlocks and sub-fab scrubber-ready handshake remain 100% hardwired."
      }
    },
    {
      "id": "gap-fill-oxide-deposition",
      "tool": "Gap-fill oxide deposition",
      "bay_id": "bay-4",
      "archetype": "vacuum_cluster",
      "count": 3,
      "steps": 6,
      "wafers_per_hour": 15,
      "min": 3,
      "price_usd": [180000, 360000],
      "contamination_zone": "Trench fill and first insulator kept apart from oxide over metal",
      "open_control_stage": "Stage 1–2 · NF3 remote-clean OES endpoint + RF V/I",
      "sensors": [
        "In-situ chamber-clean OES/FTIR",
        "RF shower-head V/I",
        "Heater susceptor temp",
        "Sub-fab scrubber status"
      ],
      "notes": "High-density plasma (HDP-CVD) cluster tools that deposit and sputter at once, filling trenches and the gaps between metal lines without voids.",
      "agent_control": {
        "legacy_limit": "Gap fill balances deposition against sputtering, so chamber drift leaves hidden voids; measuring every lot on physical ellipsometers creates metrology queues across 6 steps.",
        "open_stack": "Graph Attention Network (GAT) Virtual Metrology (Intel Foundry / ASU 2026 architecture) over RF V/I, heater temp, and MFC traces + OES endpoint on NF3 chamber cleans.",
        "performance_gain": "Predicts wafer-level ILD thickness and stress immediately at chamber unload (allowing 60–80% physical metrology skip on stable chambers) and ends NF3 cleans cleanly without over-etching aluminum showerheads.",
        "safety_bound": "Pyrophoric SiH4 + NF3 gas-box interlocks and sub-fab scrubber-ready handshake remain 100% hardwired."
      }
    },
    {
      "id": "tungsten-deposition",
      "tool": "Tungsten deposition",
      "bay_id": "bay-4",
      "archetype": "vacuum_cluster",
      "count": 2,
      "steps": 5,
      "wafers_per_hour": 15,
      "min": 2,
      "price_usd": [150000, 300000],
      "contamination_zone": "BEOL WF6 contact & via plug fill (primary + hot spare)",
      "open_control_stage": "Stage 1–2 · WF6/H2 MFC + foreline RGA + sub-fab scrubber interlock",
      "sensors": ["WF6/SiH4/H2 mass-flow ratios", "Wafer chuck pressure", "Foreline RGA"],
      "notes": "Load-locked CVD tungsten cluster tools filling 180 nm contact and inter-metal via plugs prior to Bay 5 tungsten CMP.",
      "agent_control": {
        "legacy_limit": "Poor SiH4/B2H6 tungsten nucleation or chuck-backside clamping leaks cause high-stress W peeling (catastrophic chamber contamination) or center-seam voids exposed during W-CMP.",
        "open_stack": "Millisecond backside-Ar chuck pressure & MFC transient FDC + feed-forward W film-thickness prediction straight to Bay 5 Tungsten CMP.",
        "performance_gain": "Aborts before WF6 main-fill if nucleation/clamp seating deviates (preventing multi-day chamber strip/clean downtime) and passes exact overburden thickness to W-CMP.",
        "safety_bound": "Toxic/corrosive WF6 + pyrophoric SiH4/H2 gas interlocks and scrubber permissives stay hardwired."
      }
    },
    {
      "id": "polisher",
      "tool": "Polisher",
      "bay_id": "bay-5",
      "archetype": "cmp",
      "count": 5,
      "steps": 11,
      "wafers_per_hour": 20,
      "min": 5,
      "price_usd": [90000, 600000],
      "contamination_zone": "Segregated slurry bay: STI/PMD oxide (2) · BEOL IMD oxide (2) · Tungsten CMP (1)",
      "open_control_stage": "Stage 2 · Motor-torque & optical endpoint + GAT virtual metrology",
      "sensors": ["Platen/carrier motor torque endpoint", "Pad conditioner downforce", "Slurry pH & flow"],
      "notes": "3-platen rotary 200 mm CMP polishers planarizing shallow trench isolation, inter-level dielectrics, and tungsten contact/via plugs.",
      "agent_control": {
        "legacy_limit": "Multi-project MPW reticles have wildly differing local pattern densities across 63–252 cells, and polishing-pad glazing makes fixed-time CMP under-polish (blocked vias) or dish STI/tungsten plugs.",
        "open_stack": "High-rate platen/head motor-current friction endpoint + incoming CVD Virtual Metrology feed-forward + open OASIS dummy-fill density compensator.",
        "performance_gain": "Adjusts zone downforce/polish time per wafer using incoming CVD film thickness and real-time friction-drop endpoint, cutting send-ahead CMP look-ahead wafers across 11 planarization steps.",
        "safety_bound": "Wafer-slip/retaining-ring break sensors, head downforce hardware relief valves, and platen splash-guard interlocks stay hardwired."
      }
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
      "notes": "Low-risk early candidate for 100% open control software: mistakes cost a re-measurement, never a batch of wafers.",
      "agent_control": {
        "legacy_limit": "Retired 200 mm ellipsometers/reflectometers often have intact optics and stages but dead proprietary Windows NT/2000 fitting dongles that export only summary CSVs.",
        "open_stack": "100% open Stage 3 Linux motion/spectrometer controller + GPU-accelerated open Transfer-Matrix / Bruggeman optical dispersion fitter streaming full spectra to UNS.",
        "performance_gain": "Revives cheap obsolete optical hardware, fits multi-layer stacks in milliseconds, and dynamically adapts 9-pt vs. 49-pt wafer maps whenever GAT Virtual Metrology flags uncertainty.",
        "safety_bound": "Zero hazardous gas/HV (Class 1 optical enclosure); wafer-handling robot torque limits enforced in motion drive."
      }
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
      "notes": "Patterned-wafer optical defect scanners pinpointing which vintage chamber or wet hood added particles on a shuttle.",
      "agent_control": {
        "legacy_limit": "Standard die-to-die wafer defect inspection fails on MPW wafers because neighboring tiles inside a reticle are *different customer chips*; operators drown in false nuisance alarms at a slow 10 WPH.",
        "open_stack": "Reticle-to-reticle (shot-to-shot) comparison recipe generator from OASIS tartan metadata + open CNN/ViT spatial wafer-signature & defect classifier.",
        "performance_gain": "Automates true shot-to-shot MPW inspection setup in seconds, separates killer particles/scratches from pattern nuisance (-85% manual review), and correlates radial/arc signatures straight to the offending chuck or wet bath.",
        "safety_bound": "Non-destructive optical scanner; UV laser safety interlocks on enclosure doors remain hardware-wired."
      }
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
      "notes": "Daily chamber-qualification particle counters and KLARF-linked review microscopes feeding the open defect library.",
      "agent_control": {
        "legacy_limit": "Technicians spend hours manually driving microscope stages to KLARF defect coordinates and typing subjective defect codes into spreadsheets.",
        "open_stack": "Open Stage 3 motorized X-Y-Z stage + autofocus controller ingesting KLARF maps directly and publishing labeled defect patches into the public open-foundry dataset.",
        "performance_gain": "Auto-captures top-25 highest-entropy defect patches unattended while the cassette waits 5 minutes, building an open labeled defect corpus that outside researchers can help train on.",
        "safety_bound": "Objective-to-wafer Z-crash optical/mechanical limit switch hardwired to stepper driver."
      }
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
      "notes": "Scribes immutable wafer-genealogy IDs at shuttle launch, splits/merges experiment wafers, and scrubs post-CMP slurry.",
      "agent_control": {
        "legacy_limit": "Manual wafer slot-swaps during R&D split-lots are a classic source of ruined experiments in legacy fabs when cassette slot order drifts from the paper traveler.",
        "open_stack": "Open Stage 3 sorter controller + deep-learning SEMI T7 / OCR scribe reader verifying every single wafer ID before and after split/merge operations + brush-torque FDC on scrubbers.",
        "performance_gain": "Guarantees 100% cryptographic wafer-to-slot provenance on aggressive multi-split process experiments and flags glazed PVA post-CMP brushes before slurry cross-contaminates wafers.",
        "safety_bound": "Class 4 laser-marker enclosure interlocks and robot vacuum-grip presence sensors stay hardwired."
      }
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
      "notes": "Measures the 3 dedicated Process Control Monitor (PCM) tiles on every reticle and publishes open BSIM/SPICE validation data.",
      "agent_control": {
        "legacy_limit": "Proprietary parametric test executives (HP-UX / old Keithley/Agilent stacks) lock I-V/C-V extraction behind expensive licenses and disconnect electrical shifts from upstream chamber sensor traces.",
        "open_stack": "100% open Python SCPI/VISA SMU & LCR test executive + automated BSIM3/BSIM4/PSP model-card extractor linked directly to the wafer's full chamber-sensor genealogy.",
        "performance_gain": "Automatically extracts and publishes updated SPICE corner/mismatch statistics and root-causes any Vth or R_sheet excursion back to the exact implant, furnace, or etch chamber within minutes of probe.",
        "safety_bound": "SMU current/voltage compliance limits enforced in instrument hardware; prober Z-overtravel stop hardwired."
      }
    }
  ],
  "special_cells": [
    {
      "id": "inbound-dock",
      "name": "Inbound Courier/Truck Dock & Lot QA Intake Bench",
      "bay_id": "bay-recv",
      "archetype": "dock_station",
      "role": "Receives sealed 200 mm prime silicon wafer boxes, Hoya/AGC pre-coated 6025 quartz mask blanks, panelized 0.1\" castellated carrier PCBs, slurries/gases, and refurbished tool crates.",
      "agent_control": {
        "legacy_limit": "Paper Certificates of Analysis (COAs) and manual ERP stock entry fail to link wafer substrate resistivity, mask-blank resist batch, or carrier-PCB lot to downstream yield shifts.",
        "open_stack": "Open barcode/QR + OCR COA parser ingesting vendor lot specs (wafer Ω-cm, flatness, 6025 resist coat date, chemical trace-metal ppb) directly into the Unified Namespace inventory graph.",
        "performance_gain": "Auto-quarantines out-of-spec or near-expiry consumables at the dock and enables instant upstream correlation if a specific blank or wafer ingot batch drifts.",
        "safety_bound": "Hazardous chemical/cylinder deliveries require two-person EHS physical sign-off and segregated DOT containment."
      }
    },
    {
      "id": "clean-airlock",
      "name": "Two-Stage De-Trash & IPA Wipe-Down Material Airlock",
      "bay_id": "bay-recv",
      "archetype": "airlock_passthrough",
      "role": "Strips outer cardboard shipping cartons on the dock side, wipes inner vacuum pouches under HEPA laminar flow, and transfers materials into ISO 5/6 storage via interlocked pass-through doors.",
      "agent_control": {
        "legacy_limit": "Cardboard and unlogged hand-carries through airlocks are a primary source of ISO 5 particle excursions in manually tended legacy fabs.",
        "open_stack": "Interlocked magnetic door controller + continuous airborne optical particle counter + RFID asset gate logging every box entering Bay S Storage.",
        "performance_gain": "Holds clean-corridor particle counts flat during daily restocking without expensive automated warehouse tunnels.",
        "safety_bound": "Hardware electromagnetic door interlock prevents both dock-side and cleanroom-side pass-through doors opening simultaneously."
      }
    },
    {
      "id": "reticle-library",
      "name": "N2-Purged 6025 Reticle Stocker (Frozen & Reorder Library)",
      "bay_id": "bay-store",
      "archetype": "storage_vault",
      "role": "Stores permanent frozen-layer masks (seal-ring/pad/passivation, saving 15–25% of plates every run) plus archived shuttle mask sets for $0-mask-cost graduation re-orders.",
      "agent_control": {
        "legacy_limit": "Manual reticle cabinets lose track of cumulative UV exposure dose, pellicle age, and haze growth — risking a repeating crystal defect across all 50 wafers of a re-run.",
        "open_stack": "RFID SMIF-pod N2 cabinet + open reticle lifecycle ledger tracking cumulative KrF/i-line joules, haze inspection intervals, and instant Bay 0 / Bay 2 pull orders.",
        "performance_gain": "Makes 'click-to-reorder 1,000–10,000 chips' frictionless at $0 new mask cost while enforcing automatic KLA pellicle re-inspection before a stored plate enters Bay 2.",
        "safety_bound": "Continuous N2 flow/humidity (<5% RH) and O2-depletion room monitor alarms stay hardware-wired."
      }
    },
    {
      "id": "cold-chem-vault",
      "name": "2–8 °C Photoresist & COB Glob-Top Epoxy Cold Vault",
      "bay_id": "bay-store",
      "archetype": "storage_vault",
      "role": "Temperature-controlled storage and controlled room-temperature thaw staging for DUV chemically amplified resists and Bay 8 COB glob-top encapsulants.",
      "agent_control": {
        "legacy_limit": "Using an under-thawed resist bottle (micro-bubbles) or expired CAR/epoxy syringe causes catastrophic coat defects or COB wire-bond delamination.",
        "open_stack": "Continuous RTD cold-chain logger + RFID thaw-clock state machine tied to Bay 2 track and Bay 8 dispenser recipe interlocks.",
        "performance_gain": "Schedules exact bottle pull-and-thaw times 12 hours ahead of shuttle demand and blocks un-thawed or expired syringes from loading.",
        "safety_bound": "Solvent fire-suppression, explosion-proof refrigeration relays, and spill-sump sensors remain hardwired."
      }
    },
    {
      "id": "wafer-spares-stocker",
      "name": "200 mm Prime Wafer Stocker & Refurbished Spare-Chamber Bay",
      "bay_id": "bay-store",
      "archetype": "storage_vault",
      "role": "Holds 25-wafer boxes of prime/monitor 200 mm silicon ($10–18M working capital) and pre-qualified spare vacuum pumps, RF matchboxes, and quartzware ($5–15M first spares).",
      "agent_control": {
        "legacy_limit": "Small fabs running vintage 200 mm tools stall for weeks when a scarce Ar-ion tube, RF matchbox, or dry pump fails without a pre-tested local spare.",
        "open_stack": "Predictive spares reorder engine coupling sub-fab MCSA / chamber RF-drift trends to lead-time-aware buffer thresholds across all 82 tools.",
        "performance_gain": "Stages tested drop-in pump/matchbox spares ahead of predicted wear-out so 30-day hot-lot shuttles never stall waiting on a broker shipment.",
        "safety_bound": "Heavy-assembly hoist interlocks and vacuum-sealed spare chamber N2 pressure monitors."
      }
    },
    {
      "id": "mask-slx",
      "name": "Mycronic SLX Laser Mask Writer (or Open-Control ALTA)",
      "bay_id": "bay-0",
      "archetype": "mask_writer",
      "role": "Core of our $12–25M in-house mask shop: raster SLM writes 6025 blanks in ~35–45 min regardless of OPC/ILT polygon complexity (1-shift covers ~1,850 plates/yr; 24/7 covers 7,500+ / 360+ runs).",
      "agent_control": {
        "legacy_limit": "Commercial MDP/OPC uses static closed rules ($1M+ EDA licenses), merchant e-beam shops penalize complex OPC/ILT shot counts, and aged used scanners have lens/etch signatures generic OPC misses.",
        "open_stack": "Open KLayout/OASIS tartan tiler + closed-loop differentiable OPC/ILT mask optimizer (Hopkins aerial-image + neural resist/etch residual) trained on Bay 2 scanner CD-SEM & PCM gauges placed in excess ramp-up slots.",
        "performance_gain": "Cuts CAD-to-writer launch to <30 min and writes aggressive serifs, SRAFs, and curvilinear ILT at $0 extra SLX raster write-time penalty — widening 180 nm process windows, shifting borderline layers from KrF to i-line, and unlocking 130 nm on the same scanners.",
        "safety_bound": "Experimental agent OPC/ILT stays sandboxed inside unsold emerald ramp-up slots until multi-lot Bossung replication passes; customer tiles enforce deterministic MRC & frozen validated OPC decks."
      }
    },
    {
      "id": "mask-track",
      "name": "Enclosed 6025 Develop / Chrome-Etch / Clean MaskTrack",
      "bay_id": "bay-0",
      "archetype": "track",
      "role": "Processes pre-coated blanks without an in-house resist spin-coater; supports 30–60% blank savings via quartz reclamation.",
      "agent_control": {
        "legacy_limit": "Chrome wet/dry etch bias drifts across batch life, shifting 4× mask CD and consuming critical wafer-level gate-CD budget before wafers even start.",
        "open_stack": "Optical transmission/reflectance chrome-clear endpoint + closed-loop develop/etch timer tied to Leica/CD-SEM registration feedback + automated blank-reclamation cycle tracking.",
        "performance_gain": "Holds 6025 binary chrome CD uniformity inside ≤15–20 nm 3σ and tracks 1–3 quartz-reclamation cycles per blank (-30–60% blank cost on coarse layers).",
        "safety_bound": "Acid/etchant dispense interlocks, SMIF door locks, and cabinet exhaust differential-pressure trips stay hardwired."
      }
    },
    {
      "id": "mask-kla-adc",
      "name": "KLA Die-to-Database Inspector + AI ADC & Pellicle Station",
      "bay_id": "bay-0",
      "archetype": "metrology_sem",
      "role": "Deep-learning AI ADC filters non-repeating MPW nuisance flags (-85% review labor) and triggers 45-min scrap-and-rewrite instead of $1M FIB repair.",
      "agent_control": {
        "legacy_limit": "Non-repeating 63–252 design tartan MPW plates generate 50–500+ D2DB nuisance flags per plate, tying up human mask-review operators for hours and routing real defects to a $1M FIB repair queue.",
        "open_stack": "Open ViT/CNN Automatic Defect Classification + aerial-image litho printability simulator (Hopkins/SOCS) deciding pass vs. auto-scrap-and-rewrite.",
        "performance_gain": "Eliminates 80–95% of manual defect review and replaces a $0.5–$1.5M FIB repair tool + repair specialist with an automated 45-minute ~$385–$535 plate rewrite.",
        "safety_bound": "Zero plate ships without passing deterministic aerial-image CD/bridging printability thresholds; uncertain flags escalate to human review."
      }
    },
    {
      "id": "kgd-prober",
      "name": "Shared-Padring 200 mm Automated KGD Wafer Prober",
      "bay_id": "bay-7",
      "archetype": "prober_parametric",
      "role": "One standardized probe card tests full (63), half (126), and quad (252) cells across 50 wafers, turning 20–60% early raw yield into 100% verified Known-Good Dies.",
      "agent_control": {
        "legacy_limit": "Conventional MPW foundries skip wafer probe because every customer padring needs a $5k–$25k custom probe card and custom ATE test program — forcing 95%+ fab perfection or shipping dead chips.",
        "open_stack": "Open Stage 3 prober/FPGA-BIST test executive stepping across mixed tartan full/half/quad coordinates, auto-loading each slot's open scan/JTAG/IDDQ vector.",
        "performance_gain": "Unlocks the Lean Heterogeneous Fab model: ships 100% verified working dies even at 20–50% early raw yield, while feeding spatial die-failure maps back into chamber root-cause AI.",
        "safety_bound": "Per-project power-rail current clamps prevent a shorted customer cell from damaging the shared probe card needles."
      }
    },
    {
      "id": "subtile-saw",
      "name": "UV Tape Mounter & Tartan Straight-Through Sub-Tile Wafer Saw",
      "bay_id": "bay-7",
      "archetype": "tartan_saw",
      "role": "Mounts 200 mm wafers on dicing frames and cuts mixed full (3.48×3.48 mm), half (1.70×3.48 mm), and quad (1.70×1.70 mm) cells using 100% straight edge-to-edge orthogonal saw passes.",
      "agent_control": {
        "legacy_limit": "Arbitrary mixed-size MPW floorplans block straight diamond-saw cuts, forcing expensive laser-scribing or multi-pass break-and-remount recipes that chip seal rings.",
        "open_stack": "Automated tartan saw-street compiler generating straight-through 3.56 mm & 1.78 mm half-pitch step programs directly from the shuttle's OASIS split-column/split-row manifest + vision kerf-chip check.",
        "performance_gain": "Makes half and quad sub-tiles just as cheap and fast to scribe as uniform wafers (zero stop-cuts, zero manual kerf setup NRE) while catching blade wear before chipping reaches a seal ring.",
        "safety_bound": "30,000+ RPM spindle cover, DI cooling-water jet loss, and blade-breakage optical/acoustic sensors hardwired to drive halt."
      }
    },
    {
      "id": "cob-die-bonder",
      "name": "KLARF KGD Die Sorter & 0.1\" Castellated COB Wire-Bonder",
      "bay_id": "bay-8",
      "archetype": "carrier_assembly",
      "role": "Picks verified green KGDs off expanded UV dicing tape onto panelized 21×51 mm 40-pin 0.1\" castellated carrier PCBs (or bare-die waffle packs) and wire-bonds full, half, or quad padrings.",
      "agent_control": {
        "legacy_limit": "External OSAT packaging demands per-design bond diagrams, leadframe tooling, and 3–6 week queues — and without wafer probe, wastes $1.50+ packaging dead dies.",
        "open_stack": "KLARF-driven KGD picker skipping failed dies + algorithmic bond-diagram generator mapping our fixed full/half/quad pad rings to the universal 40-pin castellated carrier bond fingers.",
        "performance_gain": "Zero per-project wire-bond engineering NRE, zero dead-die carrier waste at 35–60% bring-up yield, and universal pinout compatibility across full, half, and quad chips.",
        "safety_bound": "Ultrasonic bond-force/impedance window, capillary touchdown sensor, and heated stage cutoffs hardware-clamped."
      }
    },
    {
      "id": "cob-glob-top",
      "name": "Automated Liquid Glob-Top Epoxy Encapsulator & Cure Tunnel",
      "bay_id": "bay-8",
      "archetype": "glob_top_line",
      "role": "Dispenses precision dam-and-fill black epoxy domes over the bare silicon die and bond wires on each castellated carrier strip, followed by UV-pin and inline thermal cure.",
      "agent_control": {
        "legacy_limit": "Viscosity drift over epoxy pot-life causes dam overflow onto 0.1\" castellated solder edges or voids that stress wire bonds under thermal cycling.",
        "open_stack": "Closed-loop auger-dispense pressure/weight feedback + 3D structured-light dome-profile scanner adjusting dispense velocity across syringe pot-life.",
        "performance_gain": "Eliminates $15k+ custom transfer-mold tooling completely, protecting full, half, and quad COB dies cleanly on the same panel strip with zero castellated-pad bleed.",
        "safety_bound": "Cure-oven over-temperature cutouts, exhaust flow switches, and Bay S cold-chain epoxy expiry lock."
      }
    },
    {
      "id": "cob-router-tester",
      "name": "Castellated Panel Router, 40-Pin Socket Tester & Reel Feeder",
      "bay_id": "bay-8",
      "archetype": "panel_tester_reel",
      "role": "Depanelizes 21×51 mm castellated carrier strips, runs power/clock/JTAG continuity & BIST in a universal 40-pin 0.1\" pogo socket, and loads breadboard tubes or 44 mm SMT reels.",
      "agent_control": {
        "legacy_limit": "Custom packaged ASICs normally require bespoke final-test loadboards ($5k–$20k) and manual tube packing before a customer can verify basic power-up.",
        "open_stack": "One universal 40-pin 0.1\" pogo-pin open FPGA test fixture executing power-rail IDDQ, onboard oscillator/flash handshake, and customer BIST vectors across every project.",
        "performance_gain": "Every hobbyist, university, and startup customer receives modules verified to power up cleanly on a breadboard the day the box arrives — or taped on reels ready for pick-and-place.",
        "safety_bound": "Router spindle enclosure interlocks and fast 50 mA/rail foldback current limiters on the 40-pin test socket."
      }
    },
    {
      "id": "esd-pack-sealer",
      "name": "Automated ESD Dry-Pack Sealer & QR Provenance Labeler",
      "bay_id": "bay-ship",
      "archetype": "packing_station",
      "role": "Vacuum-seals carrier tubes, bare-die waffle packs, and SMT reels in MSL-rated moisture-barrier bags with desiccant/HIC and prints each order's QR wafer-genealogy label.",
      "agent_control": {
        "legacy_limit": "Manual fulfillment tables mix up multi-project MPW trays or ship chips with zero link to the actual wafer/reticle coordinates and chamber conditions that made them.",
        "open_stack": "Camera-verified tube/waffle/reel ID check + automated QR provenance manifest binding each customer package to its exact wafer IDs, public PCM transistor curves, and open SPICE model commit.",
        "performance_gain": "Eliminates MPW cross-shipping mix-ups and gives every designer instant API access to real measured silicon data from their exact lot (while keeping customer GDS private).",
        "safety_bound": "Cryptographic customer-ID check ensures customer A never receives customer B's private pin/BIST logs; vacuum-seal pressure threshold gated."
      }
    },
    {
      "id": "outbound-dock",
      "name": "Global Express Courier Outbound Dock (<30-Day Clock Stop)",
      "bay_id": "bay-ship",
      "archetype": "dock_station",
      "role": "Daily DHL/FedEx express pickup dock dispatching breadboard carrier modules, bare-die waffle trays, and production reels directly to designers and PCB assembly houses worldwide.",
      "agent_control": {
        "legacy_limit": "Export paperwork, harmonized tariff coding, and batch-held weekly shipping desks quietly add 4–10 dead days after chips are already tested.",
        "open_stack": "Automated export-control screening & customs/commercial-invoice generator queuing carrier pickups dynamically as Bay 8 socket test completes.",
        "performance_gain": "Cuts post-test dock dwell to <12 hours so tested silicon is on an airplane within 5 days of wafer-line completion.",
        "safety_bound": "Mandatory automated EAR/export-compliance & denied-party screening hold before waybill release (human compliance officer required on any flagged destination)."
      }
    }
  ],
  "shuttle_stops": [
    {
      "step": 1,
      "day": "Day -1 · Inbound & Vaults",
      "title": "Receiving Dock, Wipe-Down Airlock & N2 Reticle/Wafer Vaults",
      "floor": "L1",
      "bay_id": "bay-recv",
      "cam": { "pos": [-30.5, 13.5, 0.5], "target": [-41.0, 1.2, 0.0] },
      "mask_layer": "Stock Ready",
      "summary": "Prime 200 mm wafers, pre-coated 6025 quartz blanks, and panelized 40-pin 0.1\" castellated carrier PCBs arrive at Bay R, pass through the two-stage IPA wipe-down airlock, and stage in Bay S alongside N2-stored frozen reusable masks and 2–8 °C cold-vault DUV resists.",
      "agent_control": {
        "open_stack": "OCR Certificate-of-Analysis parser + RFID 2–8 °C resist thaw-clock + N2 reticle-library lifecycle ledger",
        "performance_gain": "Links raw wafer/blank/resist batch IDs to final yield, stages reusable frozen masks (-15–25% plates/run) and reorder reticles ($0 mask cost), and prevents expired consumables or predictive-spares stockouts.",
        "safety_bound": "Electromagnetic dual-door airlock interlocks, N2 O2-depletion monitors, and two-person EHS sign-off on hazardous chemicals."
      }
    },
    {
      "step": 2,
      "day": "Day 0 · Tue 24:00",
      "title": "Clockwork Freeze, Tartan Tiling & OPC/Open-IP Ramp Fill",
      "floor": "L1",
      "bay_id": "bay-0",
      "cam": { "pos": [-28.0, 9.5, 4.8], "target": [-26.2, 1.2, -9.5] },
      "mask_layer": "0 / 24",
      "summary": "Shuttle closes on schedule: full (3.48×3.48 mm), half (1.70×3.48 mm), and quad (1.70×1.70 mm) projects pack onto one straight-scribe tartan grid, while excess ramp-up slots auto-fill with closed-loop mask-optimization (OPC/ILT) gauges, SPICE sweeps, and free open IP blocks.",
      "agent_control": {
        "open_stack": "Open-PDK CI/CD (KLayout/Magic/Netgen) + Tartan straight-street packer + BoTorch OPC/SPICE Slot Planner",
        "performance_gain": "Collapses weeks of manual CAD review into <12 hrs overnight and turns unsold ramp-up slots into a high-throughput litho/OPC testbed calibrating Bay 0 masks to Bay 2's exact scanner lenses.",
        "safety_bound": "Customer tiles run only frozen silicon-validated OPC & deterministic DRC/MRC gates; experimental agent OPC/ILT stays sandboxed in unsold emerald slots."
      }
    },
    {
      "step": 3,
      "day": "Days 1–2",
      "title": "In-House $12–25M Mask Shop: Agentic OPC, SLX Write & Auto-Rewrite",
      "floor": "L1",
      "bay_id": "bay-0",
      "cam": { "pos": [-24.5, 7.2, 1.6], "target": [-26.2, 1.1, -9.5] },
      "mask_layer": "Plates 1–24 ready",
      "summary": "Frozen pad/seal plates pull from Bay S N2 storage while our 1-shift Mycronic SLX raster-writes ~20 new 6025 plates (~40 min each — zero write-time penalty for dense serifs, SRAFs, or agent-tuned OPC/ILT!). AI ADC inspects KLA D2DB scans and auto-rewrites any defective plate in 45 min.",
      "agent_control": {
        "open_stack": "Differentiable open OPC/ILT (calibrated on Bay 2 scanner data) + ViT/CNN AI ADC + Hopkins printability gate",
        "performance_gain": "Writes stepper-matched OPC/ILT at $0 extra raster write time, slashes MPW nuisance defect review 80–95%, and replaces a $1M FIB repair bottleneck with 45-min plate rewrite (4 FTEs, 1 shift).",
        "safety_bound": "Deterministic MRC, CD, registration & aerial-image printability gates before any reticle crosses the Bay 0 -> Bay 2 pass-through."
      }
    },
    {
      "step": 4,
      "day": "Day 3",
      "title": "50-Wafer Cassette Launch & AI Tablet Dispatch (Zero OHT)",
      "floor": "L1",
      "bay_id": "bay-5",
      "cam": { "pos": [-20.0, 8.2, 0.0], "target": [-24.8, 1.0, 8.0] },
      "mask_layer": "Layer 1 / 24",
      "summary": "Two full 25-wafer cassettes pulled from Bay S (50 wafers = 1,300 raw shots/reticle) receive SEMI T7 laser-scribed IDs in Bay 5 and roll along the 6.4 m spine corridor on an operator's AI-dispatched cart — skipping $20–50M of rigid ceiling OHT rails.",
      "agent_control": {
        "open_stack": "Open SEMI T7 OCR genealogy + Event-Driven RL Q-Time Dispatcher (Infineon 2025 / Yeganeh 2026) -> Operator Tablets & Year 4 Humanoid gRPC API",
        "performance_gain": "Replaces $20–50M of rigid ceiling OHT with dynamic software routing across mismatched bays, enforcing strict clean-to-furnace Q-times and capturing task traces for night-shift robots.",
        "safety_bound": "Barcode/RFID cassette-to-tool recipe handshake blocks mis-loading a metal-contaminated cassette into an FEOL tool."
      }
    },
    {
      "step": 5,
      "day": "Days 4–6",
      "title": "FEOL Wells, STI Planarization & Ultra-Clean Gate Oxide",
      "floor": "L1",
      "bay_id": "bay-1",
      "cam": { "pos": [7.2, 9.4, 4.6], "target": [7.2, 1.4, -9.5] },
      "mask_layer": "Layers 1–5 / 24",
      "summary": "Wafers cycle through Bay 5 RCA pre-cleans, Bay 1 vertical quartz furnaces (natively built for 25–50 wafer boats), Bay 5 STI CMP, and Bay 4 analyzer-magnet ion implanters — culminating in clean dry/wet thermal gate-oxide growth.",
      "agent_control": {
        "open_stack": "Just-in-time RCA -> Furnace Q-time coordinator + 3-zone Arrhenius tube-trim R2R + Faraday implant dose logger",
        "performance_gain": "Eliminates native-oxide re-clean loops by synchronizing Bay 5 wet-bench unload with pre-stabilized Bay 1 quartz boats, while holding 50-wafer gate-oxide thickness flat top-to-bottom.",
        "safety_bound": "Hardwired over-temp furnace contactors, pyrogenic H2/O2 torch interlocks, and 100+ kV implanter cages."
      }
    },
    {
      "step": 6,
      "day": "Days 7–9",
      "title": "Amber-Bay 180 nm KrF Gate Lithography (Zero Queue Wait)",
      "floor": "L1",
      "bay_id": "bay-2",
      "cam": { "pos": [-10.0, 8.8, 4.4], "target": [-10.0, 1.2, -9.5] },
      "mask_layer": "Layers 6–8 / 24",
      "summary": "Inside the 580 nm yellow room, a 248 nm KrF scanner bridged inline to a coat/develop track prints 180 nm polysilicon gates across 26 scanner shots per wafer. Because tools run at ~55% useful-hours share, the scanner waits for the shuttle rather than the shuttle waiting in a 95%-loaded queue.",
      "agent_control": {
        "open_stack": "Open secsgem cross-scanner overlay/focus R2R solver + PEB hotplate RTD tracking + open CD-SEM ViT pattern lock",
        "performance_gain": "Eliminates manual send-ahead pilot wafers (saving 1–2 days across a 30-exposure run), matches all 3 KrF and 2 i-line scanners as interchangeable capacity, and feeds gate CD forward to Bay 3 etch.",
        "safety_bound": "Dose/alignment offsets clamped to signed engineering envelopes; UV laser & TMAH track interlocks hardwired."
      }
    },
    {
      "step": 7,
      "day": "Days 10–14",
      "title": "Vacuum Cluster Etch, Open Telemetry & Salicide",
      "floor": "L1",
      "bay_id": "bay-3",
      "cam": { "pos": [23.2, 8.5, 4.2], "target": [23.2, 1.1, -9.5] },
      "mask_layer": "Layers 9–12 / 24",
      "summary": "Cassettes pump down inside dual load locks on a Bay 3 cluster etcher while the central vacuum robot feeds ICP chambers. Toggle X-Ray (X) to see OES plasma fibers, post-matchbox RF V/I probes, and foreline RGAs streaming to the Unified Namespace — air-gapped from hardwired SEMI S2 safety interlocks.",
      "agent_control": {
        "open_stack": "20–50 Hz viewport OES + inline post-matchbox RF V/I/phase DAQ + foreline RGA + BoTorch Bayesian recipe optimizer",
        "performance_gain": "Stops gate/spacer etch on exact chemical OES endpoint, catches RF micro-arcing or moisture leaks on wafer 1 (auto-holding before scrapping 50 wafers), and cuts new recipe splits 2×–10×.",
        "safety_bound": "Air-gapped SEMI S2 hardware PLC retains absolute veto over Cl2/HBr gas valves, RF power, and vacuum slit valves."
      }
    },
    {
      "step": 8,
      "day": "Days 15–23",
      "title": "Re-Entrant Back-End Metallization (W Plugs, AlCu & CMP)",
      "floor": "L1",
      "bay_id": "bay-4",
      "cam": { "pos": [-6.8, 9.5, -4.6], "target": [-6.8, 1.2, 9.5] },
      "mask_layer": "Layers 13–24 / 24",
      "summary": "Now isolated onto back-end-dedicated tools, the lot loops through PECVD inter-metal oxides, Bay 5 rotary oxide/tungsten CMP, CVD WF6 via plugs, and PVD Ti/TiN/AlCu sputter stacks — completing all 26 masks without needing a separate 90 nm copper line.",
      "agent_control": {
        "open_stack": "GAT Film-Thickness Virtual Metrology (Intel/ASU 2026) -> CMP motor-torque endpoint feed-forward + PVD target-kWh drift compensation",
        "performance_gain": "Skips 60–80% of physical ILD ellipsometry queues on in-control chambers, feeds predicted oxide/W overburden straight into CMP polish-time tuning, and blocks WF6 peeling excursions.",
        "safety_bound": "Pyrophoric SiH4/WF6 gas-scrubber handshakes and FEOL/BEOL metal-contamination routing locks enforced deterministically."
      }
    },
    {
      "step": 9,
      "day": "Below the Slab · B1",
      "title": "Sub-Fab Reality Check: What AI Does Not Make Free",
      "floor": "B1",
      "bay_id": "sub-gas",
      "cam": { "pos": [0.0, 2.5, 27.0], "target": [0.0, -5.0, 0.0] },
      "mask_layer": "24/7 Infrastructure",
      "summary": "Drop below the perforated waffle slab: 40+ dry vacuum pumps (with MCSA PdM clamps), double-contained toxic gas cabinets ($12–35M), UPW & POU scrubbers ($20–50M), and chillers/cleanroom ($45–133M). Even if AI cuts staff 10× (270 -> 27), physical plant and gas safety dominate the budget.",
      "agent_control": {
        "open_stack": "Clamp-on dry-pump MCSA/vibration PdM + Supervisory AI over FFUs, dual-temp chillers & UPW + air-gapped SEMI E187 on-prem UNS",
        "performance_gain": "Cuts unplanned vacuum-pump crashes ~85% with 2–4 weeks warning and trims cleanroom HVAC/chiller/UPW electricity 10–15% — zero recipe risk, 100% on-premises.",
        "safety_bound": "Read-only on toxic gas cabinets; hardwired SEMI S2 gas detectors, seismic shutoffs, and cleanroom pressure floors always win."
      }
    },
    {
      "step": 10,
      "day": "Days 24–25",
      "title": "Shared-Padring KGD Probe & Tartan Straight-Through Saw",
      "floor": "L1",
      "bay_id": "bay-7",
      "cam": { "pos": [25.2, 8.6, -4.2], "target": [25.2, 1.0, 9.5] },
      "mask_layer": "KGD & Singulation",
      "summary": "Bay 6 logs PCM transistor curves; Bay 7 steps one shared probe card across full, half, and quad cells on all 50 wafers, mounts wafers on UV frame tape, and cuts straight edge-to-edge 3.56 mm & 1.78 mm tartan saw streets — zero stop-cuts, zero extra scribing cost.",
      "agent_control": {
        "open_stack": "Open Stage 3 FPGA/SCPI shared-padring test executive + OASIS tartan straight-street saw compiler + vision kerf-chip check",
        "performance_gain": "Zeroes out per-project probe-card and mixed-size dicing NRE, turning 20–87% bring-up yield into 100% verified Known-Good Dies ready for COB carrier mounting or bare-die waffle packs.",
        "safety_bound": "Hardware per-pin current clamps protect the shared probe card; 30k RPM spindle/water-jet sensors hardwired."
      }
    },
    {
      "step": 11,
      "day": "Days 26–28",
      "title": "0.1\" Castellated COB Wire-Bond, Glob-Top & 40-Pin Socket Test",
      "floor": "L1",
      "bay_id": "bay-8",
      "cam": { "pos": [39.0, 8.6, 4.2], "target": [39.0, 1.0, -9.5] },
      "mask_layer": "COB Carrier Line",
      "summary": "Bay 8 picks only green KGDs onto panelized 21×51 mm 40-pin 0.1\" castellated carrier PCBs (pre-fitted with system ESD/flash/oscillator), wire-bonds full, half, or quad padrings to the universal pinout, dispenses glob-top epoxy, singulates modules, and tests every part in a 40-pin pogo socket.",
      "agent_control": {
        "open_stack": "KLARF-driven KGD picker + auto-generated COB wire-bond mapper + 3D-profiled glob-top dispenser + universal 40-pin FPGA socket tester",
        "performance_gain": "Eliminates external OSAT queues (saving 3–6 weeks), mold/leadframe NRE, and dead-die packaging waste — letting designers plug first silicon straight into a breadboard or SMT reel.",
        "safety_bound": "Ultrasonic bond-force windows, cure-oven thermal cutouts, and 50 mA/rail socket foldback clamps."
      }
    },
    {
      "step": 12,
      "day": "Day 29 · Ship & Publish",
      "title": "ESD Dry-Pack, Outbound Courier Dock & Open Data Flywheel",
      "floor": "L1",
      "bay_id": "bay-ship",
      "cam": { "pos": [0.0, 48.0, 58.0], "target": [0.0, 0.0, 0.0] },
      "mask_layer": "Door-to-Door (<30d)",
      "summary": "Bay X vacuum-seals carrier tubes, bare-die waffle packs, and SMT reels in dry packs with QR wafer-genealogy labels and dispatches via daily express courier. Spatial KGD maps, updated SPICE models, and verified free IP blocks publish openly while customer GDS stays private.",
      "agent_control": {
        "open_stack": "Vision-verified dry-pack QR provenance manifest + automated export-compliance waybill engine + public Parquet/KLARF/BSIM release",
        "performance_gain": "Cuts post-test shipping dwell to <12 hours, eliminates MPW tray mix-ups, and recruits engineers and AI agents worldwide to diagnose yield loss and improve next week's shuttle.",
        "safety_bound": "Automated EAR/denied-party screening hold before waybill print; customer GDS/vector isolation before public dataset release."
      }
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
  const ac = item && item.agent_control ? item.agent_control : null;
  const body = [
    `### Station / Bay Reviewed`,
    `- **Location:** ${bay.num} · ${bay.name} (${bay.floor})`,
    item && item.tool
      ? `- **Model Tool Group:** \`${item.tool}\` (count: **${item.count}**, steps: **${item.steps}**, WPH: **${item.wafers_per_hour}**, unit price: **${formatUsdRange(item.price_usd)}**)`
      : item
        ? `- **Cell Station:** ${item.name}`
        : `- **Bay Tool Count (of 82):** ${bay.tool_count_in_82}`,
    ...(ac
      ? [
          `- **Proposed Open-Control Stack:** ${ac.open_stack}`,
          `- **Claimed Agent Performance Gain:** ${ac.performance_gain}`,
        ]
      : []),
    ``,
    `### Open Question on This Station`,
    `> ${bay.engineer_question || "Is the equipment topology, count, contamination split, or open-control uplift realistic?"}`,
    ``,
    `### Your Critique / Correction`,
    `*(What is wrong or overclaimed — e.g., load-lock/cluster config, contamination separation, spare count, WPH, COB/dicing flow, logistics/storage sizing, or where open/agent control hits physical or vendor hardware limits?)*`,
    ``,
    `### Public Reference or Operating Basis`,
    `*(Per SCOPE.md, please share only public sources, textbook/refurbisher specs, or general operating experience — no NDA, confidential quotes, or proprietary vendor data.)*`,
  ].join("\n");
  const params = new URLSearchParams({ title, body });
  return `${base}?${params.toString()}`;
}
