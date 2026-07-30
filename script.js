const puzzles = [
  {
    clue: "Phong trào xây dựng gia đình ________ là một trong những phương hướng phát triển gia đình Việt Nam.",
    answer: "VANHOA",
    keyIndex: null,
    startColumn: 6
  },
  {
    clue: "Gia đình được ví là ________ của xã hội.",
    answer: "TEBAO",
    keyIndex: 2
  },
  {
    clue: "Gia đình là ________ giữa cá nhân với xã hội.",
    answer: "CAUNOI",
    keyIndex: 5
  },
  {
    clue: "Quan hệ giữa cha mẹ và con cái được gọi là quan hệ gì?",
    answer: "HUYETTHONG",
    keyIndex: 8
  },
  {
    clue: "Một trong ba mối quan hệ cơ bản của gia đình là quan hệ ________.",
    answer: "HONNHAN",
    keyIndex: 0
  },
  {
    clue: "Một trong những chức năng của gia đình là chức năng nuôi dưỡng và ________.",
    answer: "GIAODUC",
    keyIndex: 4
  },
  {
    clue: "Gia đình Việt Nam hiện nay chuyển sang mô hình gia đình ________.",
    answer: "HATNHAN",
    keyIndex: 1
  },
  {
    clue: "Chức năng đặc thù của gia đình là tái sản xuất ra ________.",
    answer: "CONNGUOI",
    keyIndex: 2
  },
  {
    clue: "Đặc trưng đầu tiên của chế độ hôn nhân tiến bộ là hôn nhân ________.",
    answer: "TUNGUYEN",
    keyIndex: 3
  },
  {
    clue: "Một trong các chức năng của gia đình là chức năng ________ và tổ chức tiêu dùng.",
    answer: "KINHTE",
    keyIndex: null,
    startColumn: 7
  }
];

const keyword = "BINH DANG";
const keyColumn = 9;
let activeQuestion = null;

const crossword = document.querySelector("#crossword");
const questions = document.querySelector("#questions");
const score = document.querySelector("#score");
const keywordPreview = document.querySelector("#keywordPreview");
const currentQuestion = document.querySelector("#currentQuestion");
const keywordGuess = document.querySelector("#keywordGuess");
const guessBtn = document.querySelector("#guessBtn");
const resetBtn = document.querySelector("#resetBtn");

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase();
}

function render() {
  crossword.innerHTML = "";
  questions.innerHTML = "";

  puzzles.forEach((puzzle, rowIndex) => {
    const row = document.createElement("div");
    row.className = "row";
    row.dataset.rowContainer = String(rowIndex);
    row.addEventListener("click", () => selectQuestion(rowIndex));

    const startColumn = puzzle.startColumn || (puzzle.keyIndex === null ? 2 : keyColumn - puzzle.keyIndex);

    puzzle.answer.split("").forEach((letter, letterIndex) => {
      const cell = document.createElement("label");
      const column = startColumn + letterIndex;

      cell.className = "cell";
      cell.style.gridColumn = String(column);
      cell.dataset.row = String(rowIndex);
      cell.dataset.letter = letter;

      if (letterIndex === puzzle.keyIndex) {
        cell.classList.add("key");
      }

      if (letterIndex === 0) {
        const number = document.createElement("span");
        number.className = "number";
        number.textContent = String(rowIndex + 1);
        cell.append(number);
      }

      const input = document.createElement("input");
      input.maxLength = 1;
      input.autocomplete = "off";
      input.inputMode = "text";
      input.disabled = true;
      input.setAttribute("aria-label", `Hàng ${rowIndex + 1}, ô ${letterIndex + 1}`);
      input.addEventListener("input", handleInput);
      input.addEventListener("keydown", handleKeys);
      cell.append(input);
      row.append(cell);
    });

    crossword.append(row);

    const button = document.createElement("button");
    button.className = "question-button";
    button.type = "button";
    button.textContent = `Câu ${rowIndex + 1}`;
    button.dataset.question = String(rowIndex);
    button.addEventListener("click", () => selectQuestion(rowIndex));
    questions.append(button);
  });

  updateProgress();
}

function getInputs() {
  return [...crossword.querySelectorAll("input")];
}

function getRowInputs(rowIndex) {
  return [...crossword.querySelectorAll(`[data-row="${rowIndex}"] input`)];
}

function selectQuestion(rowIndex) {
  activeQuestion = rowIndex;

  document.querySelectorAll(".row").forEach(row => {
    row.classList.toggle("active", row.dataset.rowContainer === String(rowIndex));
  });

  document.querySelectorAll(".question-button").forEach(button => {
    button.classList.toggle("active", button.dataset.question === String(rowIndex));
  });

  puzzles.forEach((_, index) => {
    getRowInputs(index).forEach(input => {
      input.disabled = index !== rowIndex;
    });
  });

  currentQuestion.innerHTML = `<strong>Câu ${rowIndex + 1}:</strong> ${puzzles[rowIndex].clue}`;
  const firstEmpty = getRowInputs(rowIndex).find(input => !input.value);
  (firstEmpty || getRowInputs(rowIndex)[0])?.focus();
}

function handleInput(event) {
  event.target.value = normalize(event.target.value).slice(0, 1);
  event.target.parentElement.classList.remove("correct", "wrong");

  if (event.target.value) {
    const inputs = getRowInputs(activeQuestion);
    const current = inputs.indexOf(event.target);
    const next = inputs[current + 1];
    if (next) next.focus();
  }

  markRowStatus(activeQuestion);
  updateProgress();
}

function handleKeys(event) {
  const inputs = getRowInputs(activeQuestion);
  const current = inputs.indexOf(event.target);

  if (event.key === "Backspace" && !event.target.value && inputs[current - 1]) {
    inputs[current - 1].focus();
  }

  if (event.key === "ArrowRight" && inputs[current + 1]) {
    inputs[current + 1].focus();
  }

  if (event.key === "ArrowLeft" && inputs[current - 1]) {
    inputs[current - 1].focus();
  }
}

function readRow(rowIndex) {
  return getRowInputs(rowIndex)
    .map(input => input.value)
    .join("");
}

function isRowCorrect(rowIndex) {
  return readRow(rowIndex) === puzzles[rowIndex].answer;
}

function markRowStatus(rowIndex) {
  if (rowIndex === null) return;

  const row = document.querySelector(`[data-row-container="${rowIndex}"]`);
  const inputs = getRowInputs(rowIndex);
  const answer = readRow(rowIndex);
  const isComplete = inputs.every(input => input.value);

  row.classList.remove("correct-answer", "wrong-answer");

  if (!isComplete) return;

  row.classList.toggle("correct-answer", answer === puzzles[rowIndex].answer);
  row.classList.toggle("wrong-answer", answer !== puzzles[rowIndex].answer);
}

function updateProgress() {
  let solved = 0;
  const secretLetters = [];

  puzzles.forEach((puzzle, index) => {
    const questionButton = questions.querySelector(`[data-question="${index}"]`);
    const inputs = getRowInputs(index);

    if (isRowCorrect(index)) {
      solved += 1;
      questionButton?.classList.add("done");
      document.querySelector(`[data-row-container="${index}"]`)?.classList.add("correct-answer");
      document.querySelector(`[data-row-container="${index}"]`)?.classList.remove("wrong-answer");
      if (puzzle.keyIndex !== null) {
        secretLetters.push(puzzle.answer[puzzle.keyIndex]);
      }
      return;
    }

    questionButton?.classList.remove("done");
    if (puzzle.keyIndex !== null) {
      const keyInput = inputs[puzzle.keyIndex];
      secretLetters.push(keyInput?.value || "?");
    }
  });

  score.textContent = `${solved}/10`;
  keywordPreview.textContent = `${secretLetters.slice(0, 4).join("")} ${secretLetters.slice(4).join("")}`;
}

function revealKeywordCells() {
  const letters = normalize(keyword).split("");
  let letterIndex = 0;

  puzzles.forEach((puzzle, rowIndex) => {
    if (puzzle.keyIndex === null) return;

    const input = getRowInputs(rowIndex)[puzzle.keyIndex];
    input.value = letters[letterIndex];
    input.parentElement.classList.add("correct", "keyword-revealed");
    input.parentElement.classList.remove("wrong");
    letterIndex += 1;
  });

  updateProgress();
}

function checkKeywordGuess() {
  const guess = normalize(keywordGuess.value);
  const answer = normalize(keyword);

  keywordGuess.classList.remove("correct", "wrong");

  if (!guess) {
    keywordGuess.focus();
    return;
  }

  if (guess === answer) {
    keywordGuess.classList.add("correct");
    revealKeywordCells();
    keywordPreview.textContent = keyword;
  } else {
    keywordGuess.classList.add("wrong");
  }
}

function resetGame() {
  getInputs().forEach(input => {
    input.value = "";
    input.disabled = true;
    input.parentElement.classList.remove("correct", "wrong", "keyword-revealed");
  });

  activeQuestion = null;
  keywordGuess.value = "";
  keywordGuess.classList.remove("correct", "wrong");
  currentQuestion.textContent = "Nhấn vào một số câu hỏi để bắt đầu trả lời.";
  document.querySelectorAll(".row, .question-button").forEach(element => {
    element.classList.remove("active", "done", "correct-answer", "wrong-answer");
  });
  updateProgress();
}

guessBtn.addEventListener("click", checkKeywordGuess);
keywordGuess.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    checkKeywordGuess();
  }
});
resetBtn.addEventListener("click", resetGame);

render();
