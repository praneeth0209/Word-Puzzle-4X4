import random
import string

from solver import find_words


LEVEL_TARGETS = {
    1: 2,
    2: 4,
    3: 6,
}

MAX_ATTEMPTS = 500


def generate_board(dictionary, level):
    if level not in LEVEL_TARGETS:
        raise ValueError("Level must be 1, 2, or 3.")

    target = LEVEL_TARGETS[level]

    for attempt in range(1, MAX_ATTEMPTS + 1):
        board = [
            [random.choice(string.ascii_uppercase) for _ in range(4)]
            for _ in range(4)
        ]

        found_words = find_words(board, dictionary)

        if len(found_words) >= target:
            return {
                "board": board,
                "word_count": len(found_words),
                "attempts": attempt,
            }

    raise RuntimeError(
        f"Could not find a Level {level} board after {MAX_ATTEMPTS} attempts."
    )