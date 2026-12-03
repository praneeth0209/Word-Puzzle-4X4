const wordInput = document.querySelector("#word-input");
const typedSubmitButton = document.querySelector("#typed-submit-button");
const levelSelect = document.querySelector("#level-select");
const generateButton = document.querySelector("#generate-button");
const statusMessage = document.querySelector("#status-message");
const boardElement = document.querySelector("#board");
const boardInfo = document.querySelector("#board-info");
const currentWordElement = document.querySelector("#current-word");
const clearSelectionButton = document.querySelector("#clear-selection-button");
const submitButton = document.querySelector("#submit-button");
const scoreElement = document.querySelector("#score");
const foundWordsElement = document.querySelector("#found-words");
const solutionsButton = document.querySelector("#solutions-button");
const solutionWordsElement = document.querySelector("#solution-words");

let currentBoard = null;
let currentLevel = 1;
let selectedPath = [];
let foundWords = new Set();
let score = 0;

function showStatus(message) {
  statusMessage.textContent = message;
}

function selectedWord() {
  return selectedPath
    .map(([row, column]) => currentBoard[row][column])
    .join("");
}

function updateSelectionDisplay() {
  currentWordElement.textContent =
    selectedWord() || "Select letters on the board";

  clearSelectionButton.disabled = selectedPath.length === 0;
  submitButton.disabled = !currentBoard || selectedPath.length < 3;

  boardElement.querySelectorAll(".letter-cell").forEach((cell) => {
    const row = Number(cell.dataset.row);
    const column = Number(cell.dataset.column);
    const isSelected = selectedPath.some(
      ([selectedRow, selectedColumn]) =>
        selectedRow === row && selectedColumn === column
    );

    cell.classList.toggle("selected", isSelected);
  });
}

function renderBoard(board) {
  boardElement.replaceChildren();

  board.forEach((row, rowIndex) => {
    row.forEach((letter, columnIndex) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "letter-cell";
      cell.textContent = letter;
      cell.dataset.row = rowIndex;
      cell.dataset.column = columnIndex;
      cell.setAttribute(
        "aria-label",
        `Row ${rowIndex + 1}, column ${columnIndex + 1}: ${letter}`
      );

      cell.addEventListener("click", () => selectCell(rowIndex, columnIndex));
      boardElement.appendChild(cell);
    });
  });

  updateSelectionDisplay();
}

function selectCell(row, column) {
  const existingIndex = selectedPath.findIndex(
    ([selectedRow, selectedColumn]) =>
      selectedRow === row && selectedColumn === column
  );

  if (existingIndex !== -1) {
    if (existingIndex === selectedPath.length - 1) {
      selectedPath.pop();
      updateSelectionDisplay();
    } else {
      showStatus("You can only undo the most recently selected tile.");
    }
    return;
  }

  if (selectedPath.length > 0) {
    const [lastRow, lastColumn] = selectedPath[selectedPath.length - 1];
    const rowDistance = Math.abs(row - lastRow);
    const columnDistance = Math.abs(column - lastColumn);

    if (rowDistance > 1 || columnDistance > 1) {
      showStatus("Choose a tile next to the last one.");
      return;
    }
  }

  selectedPath.push([row, column]);
  updateSelectionDisplay();
  showStatus("");
}

function clearSelection() {
  selectedPath = [];
  updateSelectionDisplay();
  showStatus("Selection cleared.");
}

clearSelectionButton.addEventListener("click", clearSelection);

function renderFoundWords() {
  foundWordsElement.replaceChildren();

  for (const word of foundWords) {
    const item = document.createElement("li");
    item.textContent = word;
    foundWordsElement.appendChild(item);
  }
}

async function postJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.error || `Request failed (${response.status}).`);
  }

  return result;
}

generateButton.addEventListener("click", async () => {
  currentLevel = Number(levelSelect.value);
  currentBoard = null;
  selectedPath = [];
  foundWords.clear();
  score = 0;

  scoreElement.textContent = "0";
  foundWordsElement.replaceChildren();
  solutionWordsElement.replaceChildren();
  solutionWordsElement.hidden = true;
  boardInfo.textContent = "";
  boardElement.innerHTML =
    '<p class="board-placeholder">Generating board…</p>';
  submitButton.disabled = true;
  clearSelectionButton.disabled = true;
  solutionsButton.disabled = true;
  solutionsButton.textContent = "Show possible words";
  currentWordElement.textContent = "Select letters on the board";
  showStatus("Generating a board…");

  try {
    const result = await postJson("/api/generate", { level: currentLevel });

    currentBoard = result.board;
    renderBoard(currentBoard);
    solutionsButton.disabled = false;

    boardInfo.textContent =
      `Level ${result.level} · ${result.word_count} possible words · ` +
      `generated in ${result.attempts} tries`;

    showStatus(
      `Board ready. Find at least ${result.minimum_words} words for this level.`
    );
  } catch (error) {
    boardElement.innerHTML =
      '<p class="board-placeholder">No board generated.</p>';
    showStatus(error.message);
  }
});

async function submitGuess(word) {
  if (!currentBoard) {
    showStatus("Generate a board first.");
    return;
  }

  word = word.trim().toUpperCase();
  if (!word) {
    showStatus("Type a word or select letters first.");
    return;
  }

  try {
    const result = await postJson("/api/guess", {
      board: currentBoard,
      word,
      level: currentLevel,
      found_words: [...foundWords],
    });

    if (!result.valid) {
      showStatus(result.message || "That word is not on this board.");
      return;
    }

    if (result.duplicate) {
      showStatus(`${result.word} was already found. No extra points.`);
    } else {
      foundWords.add(result.word);
      score = result.total_score;
      scoreElement.textContent = String(score);
      renderFoundWords();
      showStatus(`${result.word} found! +${result.points} points.`);
    }

    selectedPath = [];
    wordInput.value = "";
    updateSelectionDisplay();
  } catch (error) {
    showStatus(error.message);
  }
}

submitButton.addEventListener("click", () => {
  if (selectedPath.length >= 3) {
    submitGuess(selectedWord());
  }
});

typedSubmitButton.addEventListener("click", () => {
  submitGuess(wordInput.value);
});

wordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    submitGuess(wordInput.value);
  }
});


levelSelect.addEventListener("change", () => {
  if (currentBoard) {
    currentBoard = null;
    selectedPath = [];
    boardElement.innerHTML =
      '<p class="board-placeholder">Generate a new board to play.</p>';
    updateSelectionDisplay();
    solutionsButton.disabled = true;
    solutionWordsElement.replaceChildren();
    solutionWordsElement.hidden = true;
    solutionsButton.textContent = "Show possible words";
    showStatus("Level changed. Generate a new board to play.");
  }
});

solutionsButton.addEventListener("click", async () => {
  if (!currentBoard) {
    return;
  }

  if (!solutionWordsElement.hidden) {
    solutionWordsElement.hidden = true;
    solutionsButton.textContent = "Show possible words";
    return;
  }

  try {
    const result = await postJson("/api/solve", {
      board: currentBoard,
      level: currentLevel,
    });

    solutionWordsElement.replaceChildren();

    for (const word of result.words) {
      const item = document.createElement("li");
      item.textContent = word;
      solutionWordsElement.appendChild(item);
    }

    solutionWordsElement.hidden = false;
    solutionsButton.textContent = "Hide possible words";
  } catch (error) {
    showStatus(error.message);
  }
});