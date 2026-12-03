DIRECTIONS = [
    (-1, -1), (-1, 0), (-1, 1),
    (0, -1),            (0, 1),
    (1, -1),  (1, 0),   (1, 1),
]


def validate_board(board):
    if len(board) != 4 or any(len(row) != 4 for row in board):
        raise ValueError("The board must have 4 rows and 4 columns.")

    for row in board:
        for letter in row:
            if not isinstance(letter, str) or len(letter) != 1 or not letter.isalpha():
                raise ValueError("Each cell must contain one letter.")

    return [[letter.upper() for letter in row] for row in board]


def find_words(board, dictionary):
    board = validate_board(board)
    words = {word.strip().upper() for word in dictionary if word.strip()}

    # Prefixes let the search stop when a path cannot form any dictionary word.
    prefixes = {
        word[:length]
        for word in words
        for length in range(1, len(word) + 1)
    }

    found = {}

    def search(row, col, current_word, used_cells, path):
        letter = board[row][col]
        new_word = current_word + letter

        if new_word not in prefixes:
            return

        new_path = path + [(row, col)]
        new_used = used_cells | {(row, col)}

        if new_word in words:
            found.setdefault(new_word, new_path)

        for row_change, col_change in DIRECTIONS:
            next_row = row + row_change
            next_col = col + col_change

            inside_board = 0 <= next_row < 4 and 0 <= next_col < 4
            not_used = (next_row, next_col) not in new_used

            if inside_board and not_used:
                search(next_row, next_col, new_word, new_used, new_path)

    for row in range(4):
        for col in range(4):
            search(row, col, "", set(), [])

    return found