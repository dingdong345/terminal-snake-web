const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const scoreElement = document.querySelector("#score");
const batchScoreElement = document.querySelector("#batch-score");
const bonusTimerElement = document.querySelector("#bonus-timer");
const menu = document.querySelector("#menu");
const modeMenu = document.querySelector("#mode-menu");
const gameOver = document.querySelector("#game-over");
const finalScore = document.querySelector("#final-score");
const batchButton = document.querySelector("#batch-button");
const classicButton = document.querySelector("#classic-button");
const desktopControls = document.querySelector("#desktop-controls");

const gridSize = 24;
const batchAppleCount = 10;
const batchRoundsForBonus = 4;
const cellSize = canvas.width / gridSize;
const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

let snake;
let direction;
let nextDirection;
let apples;
let bonus;
let score;
let nextBonusScore;
let completedAppleRounds;
let completedBatches;
let gameTimer;
let gameState = "menu";
let gameMode = "classic";
let modeSelection = 0;
const isTouchDevice =
  window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;

if (isTouchDevice) document.body.classList.add("touch-device");

function updateDesktopControls() {
  const controls = {
    menu: "<strong>Keys:</strong> E/Enter modes · Q/Esc menu",
    "mode-menu": "<strong>Keys:</strong> Arrows + Enter choose · 1/2 modes · Q/Esc back",
    playing: "<strong>Keys:</strong> WASD/Arrows move · M menu",
    "game-over": "<strong>Keys:</strong> R restart · M menu · Q/Esc menu",
  };
  desktopControls.innerHTML = controls[gameState];
}

function randomPosition() {
  return {
    x: Math.floor(Math.random() * gridSize),
    y: Math.floor(Math.random() * gridSize),
  };
}

function positionIsSnake(position) {
  return snake.some((part) => part.x === position.x && part.y === position.y);
}

function placeApples(count) {
  const available = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const position = { x, y };
      if (!positionIsSnake(position)) available.push(position);
    }
  }

  available.sort(() => Math.random() - 0.5);
  const positions = [];
  const isSpacedFromApples = (position) =>
    positions.every(
      (apple) =>
        Math.max(
          Math.abs(position.x - apple.x),
          Math.abs(position.y - apple.y),
        ) > 2,
    );

  for (const position of available) {
    if (isSpacedFromApples(position)) {
      positions.push(position);
      if (positions.length === count) return positions;
    }
  }

  for (const position of available) {
    if (!positions.some((apple) => apple.x === position.x && apple.y === position.y)) {
      positions.push(position);
      if (positions.length === count) break;
    }
  }
  return positions;
}

function placeApple() {
  do {
    apples = [randomPosition()];
  } while (positionIsSnake(apples[0]));
}

function placeBonus() {
  do {
    bonus = { ...randomPosition(), expiresAt: Date.now() + 8000 };
  } while (
    positionIsSnake(bonus) ||
    apples.some((apple) => apple.x === bonus.x && apple.y === bonus.y)
  );
}

function resetGame(mode) {
  gameMode = mode;
  snake = [
    { x: 12, y: 12 },
    { x: 11, y: 12 },
    { x: 10, y: 12 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = direction;
  score = 0;
  nextBonusScore = 10;
  completedAppleRounds = 0;
  completedBatches = 0;
  bonus = null;
  apples =
    gameMode === "batch"
      ? placeApples(batchAppleCount)
      : [randomPosition()];
  if (gameMode === "classic") placeApple();
  updateScore();
}

function updateScore() {
  scoreElement.textContent = `Score: ${score}`;
  batchScoreElement.textContent =
    gameMode === "batch" ? `Batches: ${completedBatches}` : "";
  bonusTimerElement.textContent = bonus
    ? `Blue bonus: ${Math.max(0, Math.ceil((bonus.expiresAt - Date.now()) / 1000))}s`
    : "";
}

function drawCell(position, color, label) {
  context.fillStyle = color;
  context.fillRect(
    position.x * cellSize + 2,
    position.y * cellSize + 2,
    cellSize - 4,
    cellSize - 4,
  );
  if (label) {
    context.fillStyle = "#101418";
    context.font = "bold 18px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(
      label,
      position.x * cellSize + cellSize / 2,
      position.y * cellSize + cellSize / 2,
    );
  }
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "#26343d";
  context.lineWidth = 1;
  for (let line = 0; line <= gridSize; line += 1) {
    context.beginPath();
    context.moveTo(line * cellSize, 0);
    context.lineTo(line * cellSize, canvas.height);
    context.moveTo(0, line * cellSize);
    context.lineTo(canvas.width, line * cellSize);
    context.stroke();
  }

  apples.forEach((apple) => drawCell(apple, "#e65050", "A"));
  if (bonus) drawCell(bonus, "#4d9dff", "O");
  snake.forEach((part, index) => drawCell(part, "#65d66f", index === 0 ? "@" : "#"));
}

function endGame() {
  clearInterval(gameTimer);
  gameState = "game-over";
  updateDesktopControls();
  finalScore.textContent = `Score: ${score}`;
  gameOver.classList.remove("hidden");
}

function tick() {
  if (bonus && Date.now() >= bonus.expiresAt) bonus = null;
  direction = nextDirection;
  const head = snake[0];
  const newHead = {
    x: (head.x + direction.x + gridSize) % gridSize,
    y: (head.y + direction.y + gridSize) % gridSize,
  };
  const hitsSelf = snake.some((part) => part.x === newHead.x && part.y === newHead.y);

  if (hitsSelf) {
    endGame();
    return;
  }

  snake.unshift(newHead);
  const appleIndex = apples.findIndex(
    (apple) => newHead.x === apple.x && newHead.y === apple.y,
  );
  if (appleIndex !== -1) {
    score += 1;
    apples.splice(appleIndex, 1);
    if (gameMode === "classic") {
      placeApple();
    } else if (apples.length === 0) {
      completedAppleRounds += 1;
      completedBatches += 1;
      apples = placeApples(batchAppleCount);
    }
  } else if (bonus && newHead.x === bonus.x && newHead.y === bonus.y) {
    score += 5;
    bonus = null;
  } else {
    snake.pop();
  }

  if (
    gameMode === "classic" &&
    !bonus &&
    score >= nextBonusScore
  ) {
    placeBonus();
    nextBonusScore += 10;
  } else if (
    gameMode === "batch" &&
    !bonus &&
    completedAppleRounds >= batchRoundsForBonus
  ) {
    placeBonus();
    completedAppleRounds = 0;
  }
  updateScore();
  draw();
}

function startGame(mode = gameMode) {
  resetGame(mode);
  menu.classList.add("hidden");
  modeMenu.classList.add("hidden");
  gameOver.classList.add("hidden");
  gameState = "playing";
  updateDesktopControls();
  draw();
  clearInterval(gameTimer);
  gameTimer = setInterval(tick, 120);
}

function showMenu() {
  clearInterval(gameTimer);
  gameState = "menu";
  updateDesktopControls();
  gameOver.classList.add("hidden");
  modeMenu.classList.add("hidden");
  menu.classList.remove("hidden");
}

function showModeMenu() {
  clearInterval(gameTimer);
  gameState = "mode-menu";
  updateDesktopControls();
  menu.classList.add("hidden");
  gameOver.classList.add("hidden");
  modeMenu.classList.remove("hidden");
  modeSelection = 0;
  batchButton.focus();
}

function changeDirection(key) {
  if (gameState !== "playing" || !directions[key]) return;
  const newDirection = directions[key];
  if (newDirection.x !== -direction.x || newDirection.y !== -direction.y) {
    nextDirection = newDirection;
  }
}

document.querySelector("#start-button").addEventListener("click", showModeMenu);
document.querySelector("#restart-button").addEventListener("click", startGame);
document.querySelector("#menu-button").addEventListener("click", showMenu);
batchButton.addEventListener("click", () => startGame("batch"));
classicButton.addEventListener("click", () => startGame("classic"));

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => changeDirection(button.dataset.direction));
});

document.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (gameState === "menu") {
    if (key === "e" || key === "Enter") {
      event.preventDefault();
      showModeMenu();
    }
    if (key === "q" || key === "Escape") showMenu();
    return;
  }
  if (gameState === "mode-menu") {
    if (key === "1" || key === "b") startGame("batch");
    if (key === "2" || key === "c") startGame("classic");
    if (key === "ArrowUp" || key === "ArrowDown") {
      modeSelection = modeSelection === 0 ? 1 : 0;
      (modeSelection === 0 ? batchButton : classicButton).focus();
      event.preventDefault();
    }
    if (key === "Enter") {
      startGame(modeSelection === 0 ? "batch" : "classic");
    }
    if (key === "q" || key === "Escape") showMenu();
    return;
  }
  if (gameState === "game-over") {
    if (key === "r") startGame(gameMode);
    if (key === "m") showMenu();
    if (key === "q" || key === "Escape") showMenu();
    return;
  }
  if (key === "m") {
    showMenu();
    return;
  }
  if (directions[key]) {
    changeDirection(key);
    event.preventDefault();
  }
});

resetGame("classic");
updateDesktopControls();
draw();
