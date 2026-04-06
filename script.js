const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-piece');
const nextCtx = nextCanvas.getContext('2d');

const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const linesElement = document.getElementById('lines');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const gameOverScreen = document.getElementById('game-over-screen');
const pauseScreen = document.getElementById('pause-screen');
const finalScoreElement = document.getElementById('final-score');
const boardContainer = document.querySelector('.board-container');

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const NEXT_BLOCK_SIZE = 25;

// Neon colors for each piece
const COLORS = [
  null,
  { fill: '#06b6d4', glow: 'rgba(6, 182, 212, 0.6)' }, // I - Cyan
  { fill: '#3b82f6', glow: 'rgba(59, 130, 246, 0.6)' }, // J - Blue
  { fill: '#f97316', glow: 'rgba(249, 115, 22, 0.6)' }, // L - Orange
  { fill: '#eab308', glow: 'rgba(234, 179, 8, 0.6)' },  // O - Yellow
  { fill: '#22c55e', glow: 'rgba(34, 197, 94, 0.6)' },  // S - Green
  { fill: '#a855f7', glow: 'rgba(168, 85, 247, 0.6)' }, // T - Purple
  { fill: '#ef4444', glow: 'rgba(239, 68, 68, 0.6)' }   // Z - Red
];

// Tetromino shapes
const SHAPES = [
  [],
  [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], // I
  [[2, 0, 0], [2, 2, 2], [0, 0, 0]], // J
  [[0, 0, 3], [3, 3, 3], [0, 0, 0]], // L
  [[4, 4], [4, 4]], // O
  [[0, 5, 5], [5, 5, 0], [0, 0, 0]], // S
  [[0, 6, 0], [6, 6, 6], [0, 0, 0]], // T
  [[7, 7, 0], [0, 7, 7], [0, 0, 0]]  // Z
];

let board = [];
let piece = null;
let nextPiece = null;
let score = 0;
let lines = 0;
let level = 1;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let isPaused = false;
let isGameOver = false;
let animationId = null;

function createMatrix(width, height) {
  const matrix = [];
  while (height--) {
    matrix.push(new Array(width).fill(0));
  }
  return matrix;
}

function drawBlock(context, x, y, typeId, size) {
  if (typeId === 0) return;
  const colorInfo = COLORS[typeId];
  
  context.fillStyle = colorInfo.fill;
  context.shadowBlur = 15;
  context.shadowColor = colorInfo.glow;
  
  // Create slightly smaller blocks for border spacing effect
  context.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  
  // Inner highlight for 3D/glass effect
  context.fillStyle = 'rgba(255, 255, 255, 0.3)';
  context.shadowBlur = 0;
  context.fillRect(x * size + 1, y * size + 1, size - 2, (size - 2) * 0.2);
}

function drawBoard() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  ctx.shadowBlur = 0;
  for (let i = 0; i <= COLS; i++) {
    ctx.beginPath();
    ctx.moveTo(i * BLOCK_SIZE, 0);
    ctx.lineTo(i * BLOCK_SIZE, canvas.height);
    ctx.stroke();
  }
  for (let i = 0; i <= ROWS; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * BLOCK_SIZE);
    ctx.lineTo(canvas.width, i * BLOCK_SIZE);
    ctx.stroke();
  }

  // Draw placed blocks
  board.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value > 0) {
        drawBlock(ctx, x, y, value, BLOCK_SIZE);
      }
    });
  });

  // Draw ghost piece
  if (piece) {
    const ghost = { ...piece, y: piece.y };
    while (!collide(board, ghost)) {
      ghost.y++;
    }
    ghost.y--;
    
    ctx.globalAlpha = 0.2;
    ghost.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value > 0) {
          drawBlock(ctx, ghost.x + x, ghost.y + y, value, BLOCK_SIZE);
        }
      });
    });
    ctx.globalAlpha = 1.0;

    // Draw active piece
    piece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value > 0) {
          drawBlock(ctx, piece.x + x, piece.y + y, value, BLOCK_SIZE);
        }
      });
    });
  }
}

function drawNextPiece() {
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  if (!nextPiece) return;

  const width = nextPiece.shape[0].length * NEXT_BLOCK_SIZE;
  const height = nextPiece.shape.length * NEXT_BLOCK_SIZE;
  const offsetX = (nextCanvas.width - width) / 2;
  const offsetY = (nextCanvas.height - height) / 2;

  nextPiece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value > 0) {
        // Translate context to center the block
        nextCtx.save();
        nextCtx.translate(offsetX, offsetY);
        drawBlock(nextCtx, x, y, value, NEXT_BLOCK_SIZE);
        nextCtx.restore();
      }
    });
  });
}

function collide(board, p) {
  const m = p.shape;
  for (let y = 0; y < m.length; ++y) {
    for (let x = 0; x < m[y].length; ++x) {
      if (m[y][x] !== 0 &&
         (board[y + p.y] && board[y + p.y][x + p.x]) !== 0) {
        return true;
      }
    }
  }
  return false;
}

function merge(board, player) {
  player.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value !== 0) {
        board[y + player.y][x + player.x] = value;
      }
    });
  });
}

function getRandomPiece() {
  const typeId = Math.floor(Math.random() * 7) + 1;
  return {
    shape: SHAPES[typeId],
    x: Math.floor(COLS / 2) - Math.floor(SHAPES[typeId][0].length / 2),
    y: 0,
    typeId: typeId
  };
}

function rotateCWB(matrix) {
  for (let y = 0; y < matrix.length; ++y) {
    for (let x = 0; x < y; ++x) {
      [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
    }
  }
  matrix.forEach(row => row.reverse());
}

function playerRotate() {
  const pos = piece.x;
  let offset = 1;
  rotateCWB(piece.shape);
  while (collide(board, piece)) {
    piece.x += offset;
    offset = -(offset + (offset > 0 ? 1 : -1));
    if (offset > piece.shape[0].length) {
      // Rotation failed, revert
      rotateCWB(piece.shape); // wait, need to rotate CCW to revert. 3 more times CWB
      rotateCWB(piece.shape);
      rotateCWB(piece.shape);
      rotateCWB(piece.shape);
      piece.x = pos;
      return;
    }
  }
}

function playerDrop() {
  piece.y++;
  if (collide(board, piece)) {
    piece.y--;
    merge(board, piece);
    playerReset();
    arenaSweep();
  }
  dropCounter = 0;
}

function playerHardDrop() {
  while (!collide(board, piece)) {
    piece.y++;
  }
  piece.y--;
  merge(board, piece);
  playerReset();
  arenaSweep();
  dropCounter = 0;
  
  // Board shake effect
  boardContainer.classList.remove('shake-animation');
  void boardContainer.offsetWidth; // trigger reflow
  boardContainer.classList.add('shake-animation');
}

function playerMove(dir) {
  piece.x += dir;
  if (collide(board, piece)) {
    piece.x -= dir;
  }
}

function playerReset() {
  if (!nextPiece) {
    nextPiece = getRandomPiece();
  }
  piece = nextPiece;
  piece.y = 0;
  piece.x = Math.floor((COLS / 2)) - Math.floor((piece.shape[0].length / 2));
  nextPiece = getRandomPiece();
  drawNextPiece();
  
  // Game Over check
  if (collide(board, piece)) {
    gameOver();
  }
}

function arenaSweep() {
  let rowCount = 0;
  outer: for (let y = board.length - 1; y >= 0; --y) {
    for (let x = 0; x < board[y].length; ++x) {
      if (board[y][x] === 0) {
        continue outer;
      }
    }
    const row = board.splice(y, 1)[0].fill(0);
    board.unshift(row);
    ++y;
    rowCount++;
  }

  if (rowCount > 0) {
    const points = [0, 40, 100, 300, 1200];
    score += points[rowCount] * level;
    lines += rowCount;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(100, 1000 - (level - 1) * 100);
    updateScore();
  }
}

function updateScore() {
  scoreElement.innerText = score;
  levelElement.innerText = level;
  linesElement.innerText = lines;
}

function update(time = 0) {
  if (isPaused || isGameOver) return;
  
  const deltaTime = time - lastTime;
  lastTime = time;
  dropCounter += deltaTime;
  
  if (dropCounter > dropInterval) {
    playerDrop();
  }
  
  drawBoard();
  animationId = requestAnimationFrame(update);
}

function gameOver() {
  isGameOver = true;
  cancelAnimationFrame(animationId);
  finalScoreElement.innerText = score;
  gameOverScreen.classList.remove('hidden');
}

function resetGame() {
  board = createMatrix(COLS, ROWS);
  score = 0;
  lines = 0;
  level = 1;
  dropInterval = 1000;
  isGameOver = false;
  isPaused = false;
  updateScore();
  gameOverScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  nextPiece = null;
  playerReset();
  
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  lastTime = performance.now();
  update(lastTime);
}

function togglePause() {
  if (isGameOver) return;
  isPaused = !isPaused;
  if (isPaused) {
    pauseScreen.classList.remove('hidden');
    cancelAnimationFrame(animationId);
  } else {
    pauseScreen.classList.add('hidden');
    lastTime = performance.now();
    update(lastTime);
  }
}

document.addEventListener('keydown', event => {
  if (isGameOver) return;
  
  // Prevent default scrolling for game keys
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].indexOf(event.code) > -1) {
    event.preventDefault();
  }

  if (event.key === 'p' || event.key === 'P') {
    togglePause();
    return;
  }

  if (isPaused) return;

  switch (event.key) {
    case 'ArrowLeft':
      playerMove(-1);
      break;
    case 'ArrowRight':
      playerMove(1);
      break;
    case 'ArrowDown':
      playerDrop();
      break;
    case 'ArrowUp':
      playerRotate();
      break;
    case ' ':
    case 'Spacebar':
      playerHardDrop();
      break;
  }
  if (!isPaused) drawBoard();
});

startBtn.addEventListener('click', () => {
  startBtn.blur(); // Remove focus so spacebar doesn't trigger it again
  resetGame();
});

restartBtn.addEventListener('click', () => {
  restartBtn.blur();
  resetGame();
});

// Initial draw
board = createMatrix(COLS, ROWS);
drawBoard();
