LEVEL_MULTIPLIERS = {
    1: 1,
    2: 2,
    3: 3,
}


def score_word(word, level):
    word = word.strip().upper()

    if level not in LEVEL_MULTIPLIERS:
        raise ValueError("Level must be 1, 2, or 3.")

    base_points = 1 if len(word) <= 5 else 2
    return base_points * LEVEL_MULTIPLIERS[level]


def score_words(words, level):
    unique_words = {word.strip().upper() for word in words}
    return sum(score_word(word, level) for word in unique_words)