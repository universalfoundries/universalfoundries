# Wiring-Only Tile: Drawing and Checks

**Postponed:** this is a finished study, not part of our plan.

The design is explained in [`docs/wiring-only-tile.md`](../docs/wiring-only-tile.md). Everything here uses public files only.

| File | What it does |
|---|---|
| `array_sizes.py` | Sizes of the transistor array |
| `draw_array.py` | Draws the array, with inverters, NAND2s and NOR2s wired on top |
| `check_circuits.py` | Reads the transistors back from the drawing and checks what each gate computes |
| `check_rules.sh` | Runs the GF180MCU design rules, and checks that they catch three deliberate mistakes |
| `simulate_cells.py` | Simulates an inverter and a flip-flop typical, slow and hot, and fast and cold |
| `measure_density.py` | Synthesizes five open designs for normal cells and for the array |
| `density_measured.json` | The results, used by `models/wiring_tile.py` |

## Set up

You need Python 3.12 or later with `pip install klayout`, plus KLayout, Yosys and ngspice. Then fetch the public files into a folder outside this repository:

```bash
mkdir ~/tile-sources && cd ~/tile-sources
git clone --depth 1 https://github.com/google/globalfoundries-pdk-libs-gf180mcu_fd_sc_mcu7t5v0 sc7
git clone --depth 1 https://github.com/google/globalfoundries-pdk-libs-gf180mcu_fd_pr pr
git clone --depth 1 https://github.com/YosysHQ/picorv32
git clone --depth 1 https://github.com/olofk/serv
git clone --depth 1 https://github.com/secworks/aes
git clone --depth 1 https://github.com/secworks/sha256
git clone --depth 1 --filter=blob:none --sparse https://github.com/wafer-space/gf180mcu ws
git -C ws sparse-checkout set --no-cone '/gf180mcuD/libs.tech/klayout/tech/drc/**'
```

## Run

```bash
python3 tile/check_circuits.py
tile/check_rules.sh ~/tile-sources
python3 tile/simulate_cells.py ~/tile-sources
python3 tile/measure_density.py ~/tile-sources
```

Each takes a few seconds. We used rule deck `ac7d869`, KLayout 0.30.10 and Yosys 0.72.

**A trap we hit:** the rule deck's own `gf180mcu.drc` reported a clean result on drawings we had broken on purpose. Run that way, it checked only grid alignment. `check_rules.sh` joins the separate rule files and switches them on.
