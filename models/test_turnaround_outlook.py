# SPDX-License-Identifier: Apache-2.0
import unittest

from turnaround_outlook import at_pace, cases


class TurnaroundOutlookTests(unittest.TestCase):
    def test_only_time_in_the_line_stretches(self) -> None:
        self.assertEqual(at_pace(55, 8, 1), 55)
        self.assertEqual(at_pace(28, 8, 1.5), 38)

    def test_small_runs_keep_the_number_of_runs(self) -> None:
        todo, layers = cases()
        small = todo["25 wafers, same number of runs"][1]
        self.assertEqual(small["wspm"] / small["set"]["wafers_per_run"], 1500 / 50)
        self.assertEqual(layers, 30)


if __name__ == "__main__":
    unittest.main()
