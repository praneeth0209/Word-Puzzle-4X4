# Word Hunt

Word Hunt is a browser-based 4×4 word puzzle built with Python, Flask, HTML, CSS, and JavaScript. Find words by connecting letters on the board. Letters can be connected horizontally, vertically, or diagonally.

## Features

- Generate a new 4×4 letter board.
- Choose from three difficulty levels.
- Select letters by clicking tiles in sequence.
- Connect neighboring tiles, including diagonal neighbors.
- Undo the most recent letter by clicking selected tiles from last to first, or clear the whole selection.
- Submit a word using selected tiles or type it into the input field.
- Track found words and score.
- Reveal possible words on the current board as hints.
- Responsive, colorful interface with on-page instructions.

## How to Play

1. Choose a level and click **Generate board**.
2. Click the letters of a word in order. Each new tile must touch the previous tile; diagonals count.
3. You cannot use the same tile more than once in a word.
4. Click **Submit word** to submit the selected letters, or type a word and click **Submit typed word**.
5. Click **Clear** to reset the selection. To undo one letter, click selected tiles in reverse order, from last to first.
6. Click **Show possible words** if you want a hint.

## Difficulty Levels

| Level | Minimum number of words on the generated board |
| --- | ---: |
| 1 | 2 |
| 2 | 4 |
| 3 | 6 |

## Requirements

- Python 3
- Flask

Accepted words are loaded from `dictionary.txt`.

## Installation and Setup

Open a terminal in the project folder and run:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run the App

Start the Flask server:

```bash
python app.py
```

Open [http://127.0.0.1:5000/](http://127.0.0.1:5000/) in your browser. Keep the terminal running while you play.

## API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check that the app and dictionary are available. |
| `POST` | `/api/generate` | Generate a board for the selected level. |
| `POST` | `/api/solve` | Find valid dictionary words on a board. |
| `POST` | `/api/guess` | Validate and score a submitted word. |

## Project Structure

```text
.
├── app.py                 # Flask app and API routes
├── board_generator.py     # Generates boards for each level
├── dictionary.py          # Loads the word list
├── dictionary.txt         # Accepted words
├── scoring.py             # Word scoring
├── solver.py              # Finds words using neighboring tiles
├── static/
│   ├── app.js             # Board interactions and API requests
│   └── style.css          # Page styling
└── templates/
    └── index.html         # Game page
```

## Verification

Manually tested in the browser: board generation, possible-word hints, word submission, and score updates.

## License

See the `LICENSE` file for license details.