# SPDX-License-Identifier: Apache-2.0
import json
import sys
import unittest

from chip_offers import DEFAULT_PATH, full
from process_flow import FIRST_PATH, load, plates
from wiring_tile import MEASURED_PATH, ROOT, SRAM_BLOCK_MM2, TILES, split, usable_columns, wiring_offer

sys.path.insert(0, str(ROOT / "tile"))
from measure_density import chains, columns  # noqa: E402


class WiringTileTests(unittest.TestCase):
    def setUp(self) -> None:
        self.designs = json.loads(MEASURED_PATH.read_text(encoding="utf-8"))["designs"]

    def test_zones_fit_in_the_tile(self) -> None:
        for name, t in TILES.items():
            self.assertLess(t["logic"] + t["analog"] + t["sram_blocks"] * SRAM_BLOCK_MM2, t["core"], msg=name)

    def test_every_measured_design_fits(self) -> None:
        full_tile, quarter = (usable_columns(TILES[t]["logic"]) for t in ("Full tile", "Quarter tile"))
        for name, d in self.designs.items():
            self.assertLess(d["array_columns"], full_tile / 5, msg=name)
        self.assertLess(self.designs["PicoRV32, a small RISC-V processor"]["array_columns"], quarter)

    def test_columns_counts_breaks_in_the_chain(self) -> None:
        inverter = "M1 Y A VSS VPW nfet_05v0\nM2 Y A VDD VNW pfet_05v0"
        self.assertEqual(columns(inverter), 2)  # one transistor and one spacer
        self.assertEqual(chains([("a", "b"), ("b", "c")]), 1)
        self.assertEqual(chains([("a", "b"), ("c", "d")]), 2)

    def test_only_wiring_plates_are_new(self) -> None:
        before, after = split(load(FIRST_PATH))
        self.assertEqual((plates(after), plates(before)), (11, 16))
        o = json.loads(DEFAULT_PATH.read_text(encoding="utf-8"))["offers"]
        self.assertEqual([round(full(x).direct_cost_usd) for x in (o, wiring_offer(o, 10))], [1447, 1272])


if __name__ == "__main__":
    unittest.main()
