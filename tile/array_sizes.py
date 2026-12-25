# SPDX-License-Identifier: Apache-2.0
"""Sizes of the transistor array, in micrometers. Kept apart so other tools need not load klayout."""

COLUMN = 0.80  # gate 0.28 + contact 0.22 + two gaps of 0.15 (rules PL.2, CO.1, CO.7)
ROW = 4.48  # eight wiring tracks of 0.56
GATE = 0.28
WN, WP = 0.92, 1.40  # transistor widths
