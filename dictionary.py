from pathlib import Path


def load_dictionary():
    file_path = Path(__file__).with_name("dictionary.txt")

    with file_path.open("r", encoding="utf-8") as file:
        words = {
            line.strip().upper()
            for line in file
            if line.strip() and not line.startswith("#")
        }

    if not words:
        raise ValueError("The dictionary file is empty.")

    return words