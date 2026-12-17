#!/usr/bin/env python3
"""Exhaustively test the I/l ambiguity against four 64-byte bins.
This is an arithmetic reproduction of the invariance claim for the eight
reported cells on LP2 pages 49–50. It does not adjudicate the printed glyphs.
"""
from itertools import product

ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwx"
I_VALUE = ALPHABET.index("I")
L_VALUE = ALPHABET.index("l")
COUNTS_BY_LEADING_DIGIT = {0: 3, 1: 1, 2: 2, 3: 2}

def byte_value(first_digit: int, second_digit: int) -> int:
    return 60 * first_digit + second_digit

def category(value: int) -> int:
    if not 0 <= value <= 255:
        raise ValueError(f"byte outside 0..255: {value}")
    return value // 64

def main() -> None:
    print(f"base-60 I={I_VALUE}, l={L_VALUE}, delta={L_VALUE-I_VALUE}")
    for first in range(4):
        vi = byte_value(first, I_VALUE)
        vl = byte_value(first, L_VALUE)
        print(f"leading={first}: I->{vi} bin={category(vi)}, "
              f"l->{vl} bin={category(vl)}")
        assert category(vi) == category(vl)

    choices = []
    for first, count in COUNTS_BY_LEADING_DIGIT.items():
        choices.extend([first] * count)
    assert len(choices) == 8

    signatures = set()
    for assignment in product((I_VALUE, L_VALUE), repeat=len(choices)):
        signature = tuple(category(byte_value(first, second))
                          for first, second in zip(choices, assignment))
        signatures.add(signature)

    assert len(signatures) == 1
    print(f"assignments_checked={2 ** len(choices)}")
    print(f"distinct_category_signatures={len(signatures)}")
    print(f"category_counts={COUNTS_BY_LEADING_DIGIT}")
    print("RESULT: all I/l assignments preserve the four-bin label at each cell.")

if __name__ == "__main__":
    main()
