const CELL_SIZE = 30;
const GRID_SIZE = 20;
const PHONE_ROWS = 18;
// Space around the phone board, matching style.css.
const PHONE_SIDE_GAP_PX = 32;
const PHONE_TOP_BOTTOM_PX = 76; // score bar plus gaps
// Phones get a flat, screen-filling board; everything else keeps the tilted square.
const isPhone = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
const START_DELAY_MS = 150;
const MIN_DELAY_MS = 70;
const DELAY_STEP_MS = 3;
const FOOD_POINTS = 10;
const COUNTDOWN_MS = 3000;
const SWIPE_MIN_PX = 18;
const TURN_BOOST = 2.5;  // the current cell is finished this much faster while a turn waits
const VIEW_TOP = isPhone ? 0 : 30;
const TILT = isPhone ? 0 : 0.3;
const RADIUS = 13;       // thickness of the snake
const SAMPLE_GAP = 3;
const STRAIGHT_GAP = 15; // straight parts need far fewer samples
const CORNER = 0.4;      // how much of a cell a turn is rounded over
// Fewer strips on a long snake keep the drawing fast.
const sliceCount = () => (snake.length < 40 ? 8 : snake.length < 120 ? 6 : 4);
const colorCache = new Map();
const STRIPE_PERIOD = 26;
const STRIPE_SLANT = 12;
// White parts of one stripe period; the rest is red.
const WHITE_BANDS = [[12, 16], [19, 26]];
const SNOWFLAKE_COUNT = 60;
const BEST_KEY = "yilan-best-score";
const THEME_KEY = "yilan-theme";

const THEMES = [
  { id: "neon", name: "Neon", bg: "#05060a", snake: "#2effc8", head: "#c4fff0", food: "#ff3ea5", text: "#e8fff8" },
  { id: "sunset", name: "Gün Batımı", bg: "#1e0b33", snake: "#ff8a2a", head: "#ffc48a", food: "#ffe23d", text: "#fff0e0" },
  { id: "ocean", name: "Okyanus", bg: "#06122e", snake: "#5cc8ff", head: "#c8ecff", food: "#ff7f6b", text: "#e6f5ff" },
  { id: "forest", name: "Orman", bg: "#08200f", snake: "#8cf26a", head: "#d6ffc8", food: "#ff4040", text: "#ecffe6" },
  { id: "newyear", name: "Yılbaşı", bg: "#0b1a3a", snake: "#e8283c", head: "#ff5a68", food: "#2fbf71", text: "#f4f8ff", isNewYear: true },
];

const GIFT_STYLES = [
  { box: "#2fbf71", ribbon: "#ffd23f" },
  { box: "#d92c3f", ribbon: "#ffffff" },
  { box: "#3b82f6", ribbon: "#ffd23f" },
  { box: "#a855f7", ribbon: "#ffffff" },
  { box: "#f5b301", ribbon: "#c81e33" },
];

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
};

const element = (id) => document.getElementById(id);
const canvas = element("canvas");
const context = canvas.getContext("2d");
const settingsPanel = element("settings");
const menu = element("menu");
let isAway = false;     // another tab or window is in front
let isUpright = false;  // phone held the wrong way

let columns;
let rows;
let boardWidth;
let boardHeight;
let viewHeight;
let snake;            // head first
let direction;
let turnQueue;        // turns pressed but not yet applied
let previousTail;     // cell the tail is leaving; null while growing
let eatenFood = null; // stays on screen until the drawn head reaches it
let food;             // null when the board is full
let giftIndex = 0;
let score;
let bestScore = Number(readStorage(BEST_KEY)) || 0;
let stepDelay;
let stepTimer = 0;    // time collected toward the next step
let countdownLeft = 0;
let gameState = "start"; // start | playing | countdown | over
let theme = THEMES.find((item) => item.id === readStorage(THEME_KEY)) || THEMES[0];
let lastFrameTime = 0;

const snowflakes = Array.from({ length: SNOWFLAKE_COUNT }, () => ({
  x: Math.random(),      // share of the board width
  y: Math.random(),
  radius: 1 + Math.random() * 2,
  speed: 20 + Math.random() * 30,
  phase: Math.random() * Math.PI * 2,
}));

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage may be blocked */ }
}

// On a phone the number of columns follows the shape of the screen held sideways.
function sizeBoard() {
  const long = Math.max(window.innerWidth, window.innerHeight);
  const short = Math.min(window.innerWidth, window.innerHeight);
  rows = isPhone ? PHONE_ROWS : GRID_SIZE;
  columns = isPhone ? Math.round(PHONE_ROWS * (long - PHONE_SIDE_GAP_PX) / (short - PHONE_TOP_BOTTOM_PX)) : GRID_SIZE;
  boardWidth = columns * CELL_SIZE;
  boardHeight = rows * CELL_SIZE;
  viewHeight = isPhone ? boardHeight : 540;
  canvas.width = boardWidth * 2;
  canvas.height = viewHeight * 2;
  context.setTransform(2, 0, 0, 2, 0, 0);
  document.documentElement.style.setProperty("--ratio", boardWidth / viewHeight);
}

function resetGame() {
  sizeBoard();
  const middle = Math.floor(columns / 2);
  const row = Math.floor(rows / 2);
  snake = [0, 1, 2].map((offset) => ({ x: middle - offset, y: row }));
  direction = { x: 1, y: 0 };
  turnQueue = [];
  previousTail = { x: middle - 3, y: row };
  eatenFood = null;
  score = 0;
  stepDelay = START_DELAY_MS;
  stepTimer = 0;
  placeFood();
  updateScores();
}

function placeFood() {
  const occupied = new Set(snake.map((part) => `${part.x},${part.y}`));
  const freeCells = [];
  for (let x = 0; x < columns; x++) {
    for (let y = 0; y < rows; y++) {
      if (!occupied.has(`${x},${y}`)) freeCells.push({ x, y });
    }
  }
  food = freeCells.length ? freeCells[Math.floor(Math.random() * freeCells.length)] : null;
  giftIndex = (giftIndex + 1) % GIFT_STYLES.length;
}

function startGame() {
  resetGame();
  gameState = "playing";
  element("start-screen").hidden = true;
  element("over-screen").hidden = true;
  document.activeElement.blur();
}

function endGame(isWin) {
  gameState = "over";
  const isRecord = score > bestScore;
  if (isRecord) {
    bestScore = score;
    writeStorage(BEST_KEY, String(bestScore));
  }
  updateScores();
  element("over-title").textContent = isWin ? "Kazandın!" : "Oyun bitti";
  element("record").hidden = !isRecord;
  element("over-score").textContent = score;
  element("over-screen").hidden = false;
}

function updateScores() {
  element("score").textContent = score;
  for (const id of ["best", "start-best", "over-best"]) {
    element(id).textContent = Math.max(score, bestScore);
  }
}

// At most two turns wait, so the snake never lags behind the keyboard.
function queueTurn(turn) {
  const isSameAxis = (a, b) => (a.x !== 0) === (b.x !== 0);
  if (turnQueue.length < 2) {
    if (!isSameAxis(turn, turnQueue[0] || direction)) turnQueue.push(turn);
  } else if (!isSameAxis(turn, turnQueue[0])) {
    turnQueue[1] = turn;
  } else if (turn.x === turnQueue[0].x && turn.y === turnQueue[0].y) {
    // The latest key repeats the first waiting turn: keep going that way.
    turnQueue.pop();
  }
}

function step() {
  direction = turnQueue.shift() || direction;
  const head = {
    x: (snake[0].x + direction.x + columns) % columns,
    y: (snake[0].y + direction.y + rows) % rows,
  };
  const isEating = food !== null && head.x === food.x && head.y === food.y;
  // The tail cell is freed during this step unless the snake grows.
  const body = isEating ? snake : snake.slice(0, -1);
  if (body.some((part) => part.x === head.x && part.y === head.y)) {
    endGame(false);
    return;
  }
  snake.unshift(head);
  eatenFood = isEating ? { ...food, gift: giftIndex } : null;
  previousTail = isEating ? null : snake.pop();
  if (!isEating) return;
  score += FOOD_POINTS;
  stepDelay = Math.max(MIN_DELAY_MS, stepDelay - DELAY_STEP_MS);
  updateScores();
  placeFood();
  if (food === null) endGame(true);
}

// Restarts the countdown when a running game comes back.
function resumeGame() {
  if (gameState !== "playing" && gameState !== "countdown") return;
  gameState = "countdown";
  countdownLeft = COUNTDOWN_MS;
  element("countdown").textContent = COUNTDOWN_MS / 1000;
  element("countdown").hidden = false;
}

function openMenu() {
  menu.hidden = false;
  element("countdown").hidden = true;
}

function closeMenu() {
  menu.hidden = true;
  settingsPanel.hidden = true;
  document.activeElement.blur();
  resumeGame();
}

function setAway(away) {
  if (away === isAway) return;
  isAway = away;
  if (!away && menu.hidden) resumeGame();
}

function applyTheme(newTheme) {
  theme = newTheme;
  writeStorage(THEME_KEY, theme.id);
  for (const name of ["bg", "snake", "food", "text"]) {
    document.documentElement.style.setProperty(`--${name}`, theme[name]);
  }
  document.documentElement.dataset.theme = theme.id;
  drawScenery();
  for (const button of document.querySelectorAll(".theme")) {
    button.setAttribute("aria-pressed", button.dataset.theme === theme.id);
  }
}

function buildThemeList() {
  for (const item of THEMES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme";
    button.dataset.theme = item.id;
    button.textContent = item.name;

    const palette = document.createElement("span");
    palette.className = "palette";
    for (const color of [item.bg, item.snake, item.food]) {
      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.background = color;
      palette.append(swatch);
    }
    button.append(palette);
    button.addEventListener("click", () => applyTheme(item));
    element("theme-list").append(button);
  }
}

// Board coordinates to the tilted view. Farther rows are smaller and closer together.
function project(u, v, lift = 0) {
  if (isPhone) return { x: u, y: v, scale: 1 }; // straight from above
  const depth = v / boardHeight;
  const scale = 1 / (1 + TILT * (1 - depth));
  return {
    x: boardWidth / 2 + (u - boardWidth / 2) * scale * 0.97,
    y: VIEW_TOP + 490 * depth * scale - lift * scale,
    scale,
  };
}

function fillPolygon(points, color) {
  context.fillStyle = color;
  context.beginPath();
  points.forEach((point, index) => context[index ? "lineTo" : "moveTo"](point.x, point.y));
  context.closePath();
  context.fill();
}

function toRgb(hex) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

// light: 0 (facing away) to 1 (facing the lamp)
function shade(rgb, light, ambient = 0.42) {
  const gloss = Math.pow(light, 14) * 0.75;
  const [r, g, b] = rgb.map((value) => {
    const base = Math.min(255, value * (ambient + (1.1 - ambient) * light));
    return Math.round(base + (255 - base) * gloss);
  });
  return `rgb(${r}, ${g}, ${b})`;
}

function drawBoard() {
  const corners = [project(0, 0), project(boardWidth, 0), project(boardWidth, boardHeight), project(0, boardHeight)];
  const front = [corners[3], corners[2]];
  fillPolygon([...front.map((p) => ({ x: p.x, y: p.y })), { x: front[1].x, y: front[1].y + 16 }, { x: front[0].x, y: front[0].y + 16 }],
    shade(toRgb(theme.snake), 0.2));
  fillPolygon(corners, theme.bg);
  context.lineWidth = 1;
  context.strokeStyle = "rgba(255, 255, 255, 0.07)";
  context.beginPath();
  const addLine = (from, to) => {
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
  };
  for (let u = CELL_SIZE; u < boardWidth; u += CELL_SIZE) addLine(project(u, 0), project(u, boardHeight));
  for (let v = CELL_SIZE; v < boardHeight; v += CELL_SIZE) addLine(project(0, v), project(boardWidth, v));
  context.stroke();
  context.strokeStyle = theme.snake;
  context.lineWidth = 2;
  context.beginPath();
  corners.forEach((p, index) => context[index ? "lineTo" : "moveTo"](p.x, p.y));
  context.closePath();
  context.stroke();
}

function drawSnow(time, elapsed) {
  context.fillStyle = "rgba(255, 255, 255, 0.45)";
  for (const flake of snowflakes) {
    flake.y = (flake.y + flake.speed * elapsed / 1000 / boardHeight) % 1;
    const u = flake.x * boardWidth + Math.sin(time / 1200 + flake.phase) * 8;
    const point = project(Math.max(0, Math.min(boardWidth, u)), flake.y * boardHeight);
    context.beginPath();
    context.arc(point.x, point.y, flake.radius * point.scale, 0, Math.PI * 2);
    context.fill();
  }
}

// How far the drawn snake is between the previous step and the current one.
function stepProgress() {
  const isMoving = gameState === "playing" || gameState === "countdown";
  return isMoving ? Math.min(1, stepTimer / stepDelay) : 1;
}

// Cell centres from head to tail, continuing past the edges instead of jumping across the board.
function bodyLine(progress) {
  const cells = progress < 1 && previousTail ? [...snake, previousTail] : snake;
  const nearest = (delta) => (Math.abs(delta) > 1 ? -Math.sign(delta) : delta);
  let u = (cells[0].x + 0.5) * CELL_SIZE;
  let v = (cells[0].y + 0.5) * CELL_SIZE;
  return cells.map((cell, i) => {
    if (i > 0) {
      u += nearest(cell.x - cells[i - 1].x) * CELL_SIZE;
      v += nearest(cell.y - cells[i - 1].y) * CELL_SIZE;
    }
    return { u, v };
  });
}

// Samples along the line with rounded turns. "s" counts cells from the head.
function smooth(line) {
  const mix = (a, b, t) => ({ u: a.u + (b.u - a.u) * t, v: a.v + (b.v - a.v) * t, s: a.s + (b.s - a.s) * t });
  const corners = line.map((point, s) => ({ ...point, s }));
  const points = [corners[0]];
  const addCurve = (from, control, to, gap = STRAIGHT_GAP) => {
    const count = Math.max(1, Math.ceil(Math.hypot(to.u - from.u, to.v - from.v) / gap));
    for (let i = 1; i <= count; i++) {
      const t = i / count;
      points.push(mix(mix(from, control, t), mix(control, to, t), t));
    }
  };
  for (let i = 1; i < corners.length - 1; i++) {
    const enter = mix(corners[i], corners[i - 1], CORNER);
    const leave = mix(corners[i], corners[i + 1], CORNER);
    const from = points[points.length - 1];
    addCurve(from, mix(from, enter, 0.5), enter);
    const isTurn = (corners[i].u - enter.u) * (leave.v - corners[i].v) !== (corners[i].v - enter.v) * (leave.u - corners[i].u);
    addCurve(enter, corners[i], leave, isTurn ? SAMPLE_GAP : STRAIGHT_GAP);
  }
  const from = points[points.length - 1];
  const end = corners[corners.length - 1];
  addCurve(from, mix(from, end, 0.5), end);
  return points;
}

// Keeps only the samples between two positions, cutting exactly at both.
function trim(points, start, end) {
  const result = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (b.s <= start || a.s >= end) continue;
    const at = (s) => {
      const t = (s - a.s) / (b.s - a.s);
      return { u: a.u + (b.u - a.u) * t, v: a.v + (b.v - a.v) * t, s };
    };
    if (!result.length) result.push(at(Math.max(start, a.s)));
    result.push(at(Math.min(end, b.s)));
  }
  return result;
}

// Splits at the board edges and moves each part back onto the board.
function wrapRuns(points) {
  const tileOf = (a, b) => [Math.floor((a.u + b.u) / 2 / boardWidth), Math.floor((a.v + b.v) / 2 / boardHeight)];
  const runs = [];
  let key = "";
  for (let i = 0; i < points.length - 1; i++) {
    const [column, row] = tileOf(points[i], points[i + 1]);
    const move = (p) => ({ u: p.u - column * boardWidth, v: p.v - row * boardHeight, s: p.s });
    if (key !== `${column},${row}`) {
      key = `${column},${row}`;
      runs.push([move(points[i])]);
    }
    runs[runs.length - 1].push(move(points[i + 1]));
  }
  return runs;
}

function isWhiteStripe(phase) {
  const wrapped = ((phase % STRIPE_PERIOD) + STRIPE_PERIOD) % STRIPE_PERIOD;
  return WHITE_BANDS.some(([from, to]) => wrapped >= from && wrapped < to);
}

// Positions between two distances where the stripe colour changes, so edges stay sharp.
function stripeCuts(from, to, shift) {
  const cuts = [0];
  if (theme.isNewYear) {
    for (let base = Math.floor((from + shift) / STRIPE_PERIOD) * STRIPE_PERIOD; base < to + shift; base += STRIPE_PERIOD) {
      for (const edge of WHITE_BANDS.flat()) {
        const t = (base + edge - shift - from) / (to - from);
        if (t > 0 && t < 1) cuts.push(t);
      }
    }
  }
  cuts.push(1);
  return cuts.sort((a, b) => a - b);
}

// A point on the tube surface, part of the way from one sample to the next.
function edgePoint(p, n, q, m, t, across, lift) {
  const fromU = p.u + n.u * across * RADIUS;
  const fromV = p.v + n.v * across * RADIUS;
  return project(fromU + (q.u + m.u * across * RADIUS - fromU) * t, fromV + (q.v + m.v * across * RADIUS - fromV) * t, lift);
}

// One strip per slice of the tube. Neighbouring parts with the same colour become one polygon.
function addRun(pieces, points, headPosition) {
  const normals = points.map((point, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(b.u - a.u, b.v - a.v) || 1;
    return { u: -(b.v - a.v) / length, v: (b.u - a.u) / length };
  });
  const red = [214, 24, 44];
  const white = [250, 247, 244];
  const plain = toRgb(theme.snake);
  const slices = sliceCount();
  for (let slice = 0; slice < slices; slice++) {
    const a = -Math.cos((slice / slices) * Math.PI);
    const b = -Math.cos(((slice + 1) / slices) * Math.PI);
    const middle = (a + b) / 2;
    const up = Math.sqrt(1 - middle * middle);
    const liftA = RADIUS * (0.55 + Math.sqrt(1 - a * a));
    const liftB = RADIUS * (0.55 + Math.sqrt(1 - b * b));
    let piece = null;
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i];
      const q = points[i + 1];
      const n = normals[i];
      const m = normals[i + 1];
      const light = Math.max(0, n.u * middle * -0.42 + n.v * middle * -0.5 + up * 0.76);
      const from = (p.s - headPosition) * CELL_SIZE;
      const to = (q.s - headPosition) * CELL_SIZE;
      const cell = Math.floor((p.s + q.s) / 2);
      const cuts = stripeCuts(from, to, middle * STRIPE_SLANT);
      for (let c = 0; c < cuts.length - 1; c++) {
        const isWhite = theme.isNewYear && isWhiteStripe(from + (to - from) * (cuts[c] + cuts[c + 1]) / 2 + middle * STRIPE_SLANT);
        const level = Math.round(light * 16);
        const key = `${theme.id},${isWhite},${level}`;
        let color = colorCache.get(key);
        if (!color) {
          color = shade(theme.isNewYear ? (isWhite ? white : red) : plain, level / 16, theme.isNewYear ? 0.68 : 0.42);
          colorCache.set(key, color);
        }
        // Pieces end at each cell so nearer body parts can still cover farther ones.
        if (!piece || piece.color !== color || piece.cell !== cell) {
          piece = { color, cell, near: [edgePoint(p, n, q, m, cuts[c], a, liftA)], far: [edgePoint(p, n, q, m, cuts[c], b, liftB)], depth: p.v + n.v * middle * RADIUS + up * 4 };
          pieces.push(piece);
        }
        piece.near.push(edgePoint(p, n, q, m, cuts[c + 1], a, liftA));
        piece.far.push(edgePoint(p, n, q, m, cuts[c + 1], b, liftB));
      }
    }
  }
}

function snakeShape() {
  const progress = stepProgress();
  const line = bodyLine(progress);
  const headPosition = 1 - progress;
  const tailPosition = line.length > snake.length ? snake.length - progress : line.length - 1;
  const points = trim(smooth(line), headPosition, tailPosition);
  return { runs: wrapRuns(points), headPosition };
}

function drawSphere(u, v, radius, rgb, lift) {
  const center = project(u, v, lift);
  const size = radius * center.scale;
  const gradient = context.createRadialGradient(
    center.x - size * 0.35, center.y - size * 0.4, size * 0.05, center.x, center.y, size);
  gradient.addColorStop(0, shade(rgb, 1));
  gradient.addColorStop(0.35, shade(rgb, 0.8));
  gradient.addColorStop(1, shade(rgb, 0.25));
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(center.x, center.y, size, 0, Math.PI * 2);
  context.fill();
}

function drawShadow(u, v, radius) {
  const center = project(u + 5, v + 5);
  context.fillStyle = "rgba(0, 0, 0, 0.12)";
  context.beginPath();
  context.ellipse(center.x, center.y, radius * center.scale, radius * center.scale * 0.7, 0, 0, Math.PI * 2);
  context.fill();
}

function drawBodyShadow(run) {
  context.strokeStyle = "rgba(0, 0, 0, 0.3)";
  context.lineWidth = RADIUS * 1.7;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  run.forEach((point, i) => {
    const p = project(point.u + 5, point.v + 5);
    context[i ? "lineTo" : "moveTo"](p.x, p.y);
  });
  context.stroke();
  context.lineCap = "butt";
}

function drawHead(u, v, forward) {
  drawSphere(u, v, RADIUS * 1.2, toRgb(theme.head), RADIUS * 0.7);
  for (const side of [-1, 1]) {
    const eyeU = u + forward.x * 6 - forward.y * 6 * side;
    const eyeV = v + forward.y * 6 + forward.x * 6 * side;
    drawSphere(eyeU, eyeV, 4.2, [255, 255, 255], RADIUS * 1.75);
    drawSphere(eyeU + forward.x * 1.5, eyeV + forward.y * 1.5, 2.2, [20, 20, 30], RADIUS * 1.95);
  }
}

function drawGift(u, v, style) {
  const gift = GIFT_STYLES[style];
  const box = toRgb(gift.box);
  const ribbon = toRgb(gift.ribbon);
  const half = 13;
  const height = 20;
  const top = (du, dv) => project(u + du, v + dv, height);
  const ground = (du, dv) => project(u + du, v + dv);
  const face = (points, rgb, light) => fillPolygon(points, shade(rgb, light));
  const side = u < boardWidth / 2 ? half : -half;
  face([ground(side, -half), ground(side, half), top(side, half), top(side, -half)], box, 0.3);
  face([ground(-half, half), ground(half, half), top(half, half), top(-half, half)], box, 0.55);
  face([top(-half, -half), top(half, -half), top(half, half), top(-half, half)], box, 0.8);
  face([ground(-3, half), ground(3, half), top(3, half), top(-3, half)], ribbon, 0.6);
  face([top(-3, -half), top(3, -half), top(3, half), top(-3, half)], ribbon, 0.85);
  face([top(-half, -3), top(half, -3), top(half, 3), top(-half, 3)], ribbon, 0.85);
  drawSphere(u - 6, v, 5, ribbon, height + 4);
  drawSphere(u + 6, v, 5, ribbon, height + 4);
  drawSphere(u, v + 1, 3.5, ribbon, height + 4);
}

function drawFood(cell, style) {
  const u = (cell.x + 0.5) * CELL_SIZE;
  const v = (cell.y + 0.5) * CELL_SIZE;
  if (theme.isNewYear) drawGift(u, v, style);
  else drawSphere(u, v, 12, toRgb(theme.food), 12);
}

function drawObjects() {
  const { runs, headPosition } = snakeShape();
  const pieces = [];
  for (const run of runs) {
    drawBodyShadow(run);
    addRun(pieces, run, headPosition);
    for (const end of [run[0], run[run.length - 1]]) pieces.push({ depth: end.v - 1, cap: end });
  }
  const head = runs[0][0];
  const next = runs[0][1];
  const length = Math.hypot(head.u - next.u, head.v - next.v) || 1;
  const forward = { x: (head.u - next.u) / length, y: (head.v - next.v) / length };

  const foods = [];
  if (food !== null) foods.push([food, giftIndex]);
  if (eatenFood && stepProgress() < 0.75) foods.push([eatenFood, eatenFood.gift]);
  for (const [cell, style] of foods) {
    drawShadow((cell.x + 0.5) * CELL_SIZE, (cell.y + 0.5) * CELL_SIZE, 14);
    pieces.push({ depth: (cell.y + 0.5) * CELL_SIZE + 11, draw: () => drawFood(cell, style) });
  }

  // Far pieces first so nearer ones cover them.
  pieces.sort((a, b) => a.depth - b.depth);
  // Body polygons of one colour in the same row are painted with a single call.
  let row = null;
  const batches = new Map();
  const flush = () => {
    for (const [color, path] of batches) {
      context.fillStyle = context.strokeStyle = color;
      context.lineWidth = 0.7;
      context.fill(path);
      context.stroke(path);
    }
    batches.clear();
  };
  for (const piece of pieces) {
    if (piece.near) {
      const pieceRow = Math.floor(piece.depth / CELL_SIZE);
      if (pieceRow !== row) flush();
      row = pieceRow;
      let path = batches.get(piece.color);
      if (!path) batches.set(piece.color, path = new Path2D());
      [...piece.near, ...piece.far.reverse()].forEach((p, i) => path[i ? "lineTo" : "moveTo"](p.x, p.y));
      path.closePath();
      continue;
    }
    flush();
    if (piece.draw) {
      piece.draw();
    } else {
      drawSphere(piece.cap.u, piece.cap.v, RADIUS, theme.isNewYear ? [214, 24, 44] : toRgb(theme.snake), RADIUS * 0.55);
    }
  }
  flush();
  // Drawn last so the neck never covers the head.
  drawHead(head.u, head.v, forward);
}

function update(elapsed) {
  if (!menu.hidden || isAway || isUpright) return;
  if (gameState === "countdown") {
    countdownLeft -= elapsed;
    element("countdown").textContent = Math.ceil(countdownLeft / 1000);
    if (countdownLeft <= 0) {
      element("countdown").hidden = true;
      gameState = "playing";
    }
  } else if (gameState === "playing") {
    stepTimer += elapsed * (turnQueue.length ? TURN_BOOST : 1);
    if (stepTimer >= stepDelay) {
      stepTimer -= stepDelay;
      step();
    }
  }
}

function frame(time) {
  // Capped so a hidden tab does not make the snake jump on return.
  const elapsed = Math.min(time - lastFrameTime, 50);
  lastFrameTime = time;
  update(elapsed);
  context.clearRect(0, 0, boardWidth, viewHeight);
  drawBoard();
  if (theme.isNewYear) drawSnow(time, elapsed);
  drawObjects();
  requestAnimationFrame(frame);
}

document.addEventListener("keydown", (event) => {
  if (event.code === "Escape") {
    if (event.repeat) return;
    if (!settingsPanel.hidden) settingsPanel.hidden = true;
    else if (menu.hidden) openMenu();
    else closeMenu();
    return;
  }
  const turn = DIRECTIONS[event.code];
  if (turn) {
    event.preventDefault();
    if (menu.hidden && (gameState === "playing" || gameState === "countdown")) queueTurn(turn);
    return;
  }
  const isEnter = event.code === "Enter" || event.code === "NumpadEnter";
  // A focused button handles Enter itself.
  if (isEnter && !(event.target instanceof HTMLButtonElement) && menu.hidden
      && (gameState === "start" || gameState === "over")) {
    startGame();
  }
});

// One finger can chain turns: each recognised swipe starts the next one.
let swipeStart = null;
document.addEventListener("pointerdown", (event) => {
  const isOnControl = event.target.closest("button, #settings");
  if (event.pointerType !== "mouse" && !isOnControl) swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
document.addEventListener("pointermove", (event) => {
  if (!swipeStart || event.pointerId !== swipeStart.id) return;
  const x = event.clientX - swipeStart.x;
  const y = event.clientY - swipeStart.y;
  if (Math.max(Math.abs(x), Math.abs(y)) < SWIPE_MIN_PX) return;
  swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  if (menu.hidden && (gameState === "playing" || gameState === "countdown")) {
    queueTurn(Math.abs(x) > Math.abs(y) ? { x: Math.sign(x), y: 0 } : { x: 0, y: Math.sign(y) });
  }
});
for (const type of ["pointerup", "pointercancel"]) {
  document.addEventListener(type, () => { swipeStart = null; });
}

element("menu-button").addEventListener("click", () => (menu.hidden ? openMenu() : closeMenu()));

window.addEventListener("blur", () => setAway(true));
window.addEventListener("focus", () => setAway(false));
document.addEventListener("visibilitychange", () => setAway(document.hidden));
// A phone held upright shows a notice and the game waits.
function checkOrientation() {
  const upright = isPhone && window.innerHeight > window.innerWidth;
  element("rotate").hidden = !upright;
  if (upright === isUpright) return;
  isUpright = upright;
  if (!upright && menu.hidden) resumeGame();
}

window.addEventListener("resize", () => {
  drawScenery();
  checkOrientation();
  if (isPhone && gameState === "start") resetGame();
});

// Hides the browser bars where the phone allows it (iPhone Safari does not).
async function startFromButton() {
  if (isPhone && !document.fullscreenElement) {
    try {
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock("landscape");
    } catch { /* not supported: play inside the browser window */ }
    await new Promise((resolve) => setTimeout(resolve, 300)); // let the new size settle
  }
  startGame();
}

element("start-button").addEventListener("click", startFromButton);
element("restart-button").addEventListener("click", startFromButton);
element("resume-button").addEventListener("click", closeMenu);
element("settings-button").addEventListener("click", () => { settingsPanel.hidden = false; });
element("close-settings").addEventListener("click", () => { settingsPanel.hidden = true; });

document.body.classList.toggle("phone", isPhone);
buildThemeList();
applyTheme(theme);
resetGame();
checkOrientation();
requestAnimationFrame(frame);
