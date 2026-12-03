from board_generator import generate_board, LEVEL_TARGETS
from flask import Flask, jsonify, render_template, request
from dictionary import load_dictionary
from solver import find_words
from scoring import score_word, score_words

app = Flask(__name__)


try:
    WORDS = load_dictionary()
    DICTIONARY_ERROR = None
except (OSError, ValueError) as error:
    WORDS = set()
    DICTIONARY_ERROR = str(error)
    
@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/health")
def health():
    if DICTIONARY_ERROR:
        return jsonify({"status": "error", "message": DICTIONARY_ERROR}), 503

    return jsonify({"status": "ok", "word_count": len(WORDS)})


@app.post("/api/solve")
def solve():
    if DICTIONARY_ERROR:
        return jsonify({"error": DICTIONARY_ERROR}), 503

    data = request.get_json(silent=True) or {}

    if "board" not in data:
        return jsonify({"error": "Send a 4x4 board in the 'board' field."}), 400

    level = data.get("level", 1)

    if type(level) is not int or level not in (1, 2, 3):
        return jsonify({"error": "Level must be 1, 2, or 3."}), 400

    try:
        found = find_words(data["board"], WORDS)
        scores = {
            word: score_word(word, level)
            for word in found
        }
        total_score = score_words(found.keys(), level)
    except (TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400

    return jsonify({
        "words": list(found.keys()),
        "paths": found,
        "scores": scores,
        "total_score": total_score,
        "count": len(found),
        "level": level,
    })
    
@app.post("/api/generate")
def generate():
    if DICTIONARY_ERROR:
        return jsonify({"error": DICTIONARY_ERROR}), 503

    data = request.get_json(silent=True) or {}
    level = data.get("level", 1)

    if type(level) is not int or level not in (1, 2, 3):
        return jsonify({"error": "Level must be 1, 2, or 3."}), 400

    try:
        result = generate_board(WORDS, level)
    except (ValueError, RuntimeError) as error:
        return jsonify({"error": str(error)}), 422

    return jsonify({
        **result,
        "level": level,
        "minimum_words": LEVEL_TARGETS[level],
    })
    
@app.post("/api/guess")
def guess():
    if DICTIONARY_ERROR:
        return jsonify({"error": DICTIONARY_ERROR}), 503

    data = request.get_json(silent=True) or {}

    if not isinstance(data, dict):
        return jsonify({"error": "Send a JSON object."}), 400

    if "board" not in data or "word" not in data:
        return jsonify({"error": "Send both 'board' and 'word'."}), 400

    level = data.get("level", 1)

    if type(level) is not int or level not in (1, 2, 3):
        return jsonify({"error": "Level must be 1, 2, or 3."}), 400

    word = data["word"]

    if not isinstance(word, str):
        return jsonify({"error": "The word must be text."}), 400

    word = word.strip().upper()

    found_words = data.get("found_words", [])

    if not isinstance(found_words, list) or any(
        not isinstance(item, str) for item in found_words
    ):
        return jsonify({"error": "'found_words' must be a list of words."}), 400

    found_words = {item.strip().upper() for item in found_words}

    try:
        possible_words = find_words(data["board"], WORDS)
    except (TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400

    if word not in possible_words:
        return jsonify({
            "valid": False,
            "message": "That word is not on this board."
        })

    if word in found_words:
        return jsonify({
            "valid": True,
            "duplicate": True,
            "word": word,
            "points": 0,
        })

    return jsonify({
        "valid": True,
        "duplicate": False,
        "word": word,
        "points": score_word(word, level),
        "total_score": score_words(found_words | {word}, level),
        "level": level,
    })

if __name__ == "__main__":
    app.run(debug=True)