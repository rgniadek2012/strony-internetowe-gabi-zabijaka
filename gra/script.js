if (!window.requestAnimationFrame) {
  window.requestAnimationFrame = function (callback) {
    return window.setTimeout(function () { callback(Date.now()); }, 16);
  };
  window.cancelAnimationFrame = function (id) { window.clearTimeout(id); };
}

if (!window.performance) window.performance = {};
if (!window.performance.now) window.performance.now = function () { return Date.now(); };

function getSavedNumber(key, fallback = 0) {
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) ? value : fallback;
  } catch (_error) {
    return fallback;
  }
}

function setSavedNumber(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch (_error) {
    // Rekord pozostaje aktywny w bieżącej sesji, gdy przeglądarka blokuje storage.
  }
}

function addPressEvents(element, onPress, onRelease = null) {
  if (!element) return;
  if ("PointerEvent" in window) {
    element.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      onPress(event);
    });
    if (onRelease) {
      element.addEventListener("pointerup", onRelease);
      element.addEventListener("pointerleave", onRelease);
      element.addEventListener("pointercancel", onRelease);
    }
    return;
  }

  element.addEventListener("touchstart", function (event) {
    event.preventDefault();
    onPress(event);
  }, { passive: false });
  element.addEventListener("mousedown", function (event) {
    event.preventDefault();
    onPress(event);
  });
  if (onRelease) {
    element.addEventListener("touchend", onRelease);
    element.addEventListener("touchcancel", onRelease);
    element.addEventListener("mouseup", onRelease);
    element.addEventListener("mouseleave", onRelease);
  }
}

if (!("PointerEvent" in window)) {
  const originalAddEventListener = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (type === "pointerdown") {
      originalAddEventListener.call(this, "touchstart", listener, options);
      originalAddEventListener.call(this, "mousedown", listener, options);
    } else if (type === "pointerup") {
      originalAddEventListener.call(this, "touchend", listener, options);
      originalAddEventListener.call(this, "mouseup", listener, options);
    } else if (type === "pointerleave" || type === "pointercancel") {
      originalAddEventListener.call(this, "touchcancel", listener, options);
      originalAddEventListener.call(this, "mouseleave", listener, options);
    } else {
      originalAddEventListener.call(this, type, listener, options);
    }
  };
}

const catGame = document.getElementById("catGame");
const ticGame = document.getElementById("ticGame");
const dashGame = document.getElementById("dashGame");
const moleGame = document.getElementById("moleGame");
const planeGame = document.getElementById("planeGame");
const raceGame = document.getElementById("raceGame");
const soldierGame = document.getElementById("soldierGame");
const waterGame = document.getElementById("waterGame");
const swordGame = document.getElementById("swordGame");
const monsterGame = document.getElementById("monsterGame");
const mazeGame = document.getElementById("mazeGame");
const youtubeGame = document.getElementById("youtubeGame");

const catGameButton = document.getElementById("catGameButton");
const ticGameButton = document.getElementById("ticGameButton");
const dashGameButton = document.getElementById("dashGameButton");
const moleGameButton = document.getElementById("moleGameButton");
const planeGameButton = document.getElementById("planeGameButton");
const raceGameButton = document.getElementById("raceGameButton");
const soldierGameButton = document.getElementById("soldierGameButton");
const waterGameButton = document.getElementById("waterGameButton");
const swordGameButton = document.getElementById("swordGameButton");
const monsterGameButton = document.getElementById("monsterGameButton");
const mazeGameButton = document.getElementById("mazeGameButton");
const youtubeGameButton = document.getElementById("youtubeGameButton");

const allGames = [catGame, ticGame, dashGame, moleGame, planeGame, raceGame, soldierGame, waterGame, swordGame, monsterGame, mazeGame, youtubeGame];
const allGameButtons = [catGameButton, ticGameButton, dashGameButton, moleGameButton, planeGameButton, raceGameButton, soldierGameButton, waterGameButton, swordGameButton, monsterGameButton, mazeGameButton, youtubeGameButton];

function showOnlyGame(game, activeButton) {
  allGames.forEach((item) => { item.hidden = item !== game; });
  allGameButtons.forEach((button) => button.classList.remove("active"));
  activeButton.classList.add("active");
  catActive = false;
  clearInterval(catClock);
  clearInterval(catMove);
  target.classList.remove("visible");
  if (game === catGame) {
    endCard.hidden = true;
    exitButton.hidden = true;
    startCard.hidden = false;
  } else {
    endCard.hidden = true;
  }
  if (game !== dashGame) {
    dashActive = false;
    cancelAnimationFrame(dashFrame);
  } else {
    sizeCanvas(dashCanvas, dashContext);
  }
  if (game !== ticGame) {
    ticStartCard.hidden = false;
    ticPlay.hidden = true;
    ticExitButton.hidden = true;
  }
  if (game !== moleGame) stopMoleGame();
  if (game !== planeGame && typeof stopPlaneGame === "function") stopPlaneGame();
  if (game !== raceGame && typeof stopRaceGame === "function") stopRaceGame();
  if (game !== soldierGame && typeof stopSoldierGame === "function") stopSoldierGame();
  if (game !== waterGame && typeof stopWaterGame === "function") stopWaterGame();
  if (game !== swordGame && typeof stopSwordGame === "function") stopSwordGame();
  if (game !== monsterGame && typeof stopMonsterGame === "function") stopMonsterGame();
  if (game !== mazeGame && typeof stopMazeGame === "function") stopMazeGame();
  if (game !== youtubeGame) {
    const youtubeExitButton = document.getElementById("youtubeExitButton");
    if (youtubeExitButton) youtubeExitButton.hidden = true;
  }
}

let musicContext = null;
let musicTimer = null;
let musicStep = 0;

function playNote(frequency, duration = 0.18) {
  if (!musicContext) return;
  const oscillator = musicContext.createOscillator();
  const gain = musicContext.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, musicContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(1, musicContext.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, musicContext.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(musicContext.destination);
  oscillator.start();
  oscillator.stop(musicContext.currentTime + duration);
}

function startMusic() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!musicContext) musicContext = new AudioContextClass();
  if (musicContext.state === "suspended") musicContext.resume();
  clearInterval(musicTimer);
  musicStep = 0;
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392];
  musicTimer = setInterval(() => {
    playNote(notes[musicStep % notes.length]);
    musicStep += 1;
  }, 260);
  playNote(notes[0]);
}

function stopMusic() {
  clearInterval(musicTimer);
  musicTimer = null;
}

function sizeCanvas(canvas, context) {
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return rect;
}

// Lapnij przycisk
const arena = document.getElementById("arena");
const target = document.getElementById("target");
const startCard = document.getElementById("startCard");
const endCard = document.getElementById("endCard");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const scoreElement = document.getElementById("score");
const timerElement = document.getElementById("timer");
const levelElement = document.getElementById("level");
const finalScoreElement = document.getElementById("finalScore");
const exitButton = document.getElementById("exitButton");
const GAME_DURATION = 300;
let catScore = 0;
let catRemaining = GAME_DURATION;
let catLevel = 1;
let catActive = false;
let catClock = null;
let catMove = null;

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function moveCatTarget() {
  if (!catActive) return;
  const rect = arena.getBoundingClientRect();
  const size = target.offsetWidth;
  target.style.left = `${18 + Math.random() * Math.max(1, rect.width - size - 36)}px`;
  target.style.top = `${18 + Math.random() * Math.max(1, rect.height - size - 36)}px`;
  target.style.transform = "none";
}

function startCatGame() {
  clearInterval(catClock);
  clearInterval(catMove);
  catScore = 0;
  catRemaining = GAME_DURATION;
  catLevel = 1;
  catActive = true;
  scoreElement.textContent = "0";
  timerElement.textContent = "05:00";
  levelElement.textContent = "1";
  startCard.hidden = true;
  endCard.hidden = true;
  exitButton.hidden = false;
  target.classList.add("visible");
  target.style.width = "112px";
  target.style.height = "112px";
  moveCatTarget();
  catMove = setInterval(moveCatTarget, 1500);
  startMusic();
  catClock = setInterval(() => {
    catRemaining -= 1;
    timerElement.textContent = formatTime(catRemaining);
    const nextLevel = Math.min(5, Math.floor((GAME_DURATION - catRemaining) / 60) + 1);
    if (nextLevel !== catLevel) {
      catLevel = nextLevel;
      levelElement.textContent = String(catLevel);
      target.style.width = `${Math.max(58, 112 - (catLevel - 1) * 10)}px`;
      target.style.height = `${Math.max(58, 112 - (catLevel - 1) * 10)}px`;
      clearInterval(catMove);
      catMove = setInterval(moveCatTarget, [1500, 1250, 1000, 800, 600][catLevel - 1]);
    }
    if (catRemaining <= 0) endCatGame();
  }, 1000);
}

function endCatGame() {
  catActive = false;
  clearInterval(catClock);
  clearInterval(catMove);
  stopMusic();
  target.classList.remove("visible");
  finalScoreElement.textContent = String(catScore);
  endCard.hidden = false;
}

target.addEventListener("click", () => {
  if (!catActive) return;
  catScore += 1;
  scoreElement.textContent = String(catScore);
  const voice = new SpeechSynthesisUtterance("miau");
  voice.lang = "pl-PL";
  voice.volume = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(voice);
  moveCatTarget();
});

startButton.addEventListener("click", startCatGame);
restartButton.addEventListener("click", startCatGame);
exitButton.addEventListener("click", () => {
  catActive = false;
  clearInterval(catClock);
  clearInterval(catMove);
  stopMusic();
  target.classList.remove("visible");
  endCard.hidden = true;
  exitButton.hidden = true;
  startCard.hidden = false;
  catScore = 0;
  catRemaining = GAME_DURATION;
  scoreElement.textContent = "0";
  timerElement.textContent = "05:00";
  levelElement.textContent = "1";
  startMusic();
});

// Kułko i krzyrzyk
const ticCells = Array.from(document.querySelectorAll(".tic-cell"));
const ticStatus = document.getElementById("ticStatus");
const resetTicButton = document.getElementById("resetTic");
const ticStartCard = document.getElementById("ticStartCard");
const ticStartButton = document.getElementById("ticStartButton");
const ticPlay = document.getElementById("ticPlay");
const ticExitButton = document.getElementById("ticExitButton");
let ticBoard = Array(9).fill("");
let ticPlayer = "O";
let ticFinished = false;

function resetTic() {
  ticBoard = Array(9).fill("");
  ticPlayer = "O";
  ticFinished = false;
  ticStatus.textContent = "Ruch: O";
  document.getElementById("ticHudPlayer").textContent = "O";
  document.getElementById("ticHudStatus").textContent = "Gra";
  ticCells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("o", "x");
  });
}

ticCells.forEach((cell) => {
  cell.addEventListener("click", () => {
    const index = Number(cell.dataset.index);
    if (ticFinished || ticBoard[index]) return;
    ticBoard[index] = ticPlayer;
    cell.textContent = ticPlayer;
    cell.classList.add(ticPlayer.toLowerCase());
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const won = lines.some(([a,b,c]) => ticBoard[a] && ticBoard[a] === ticBoard[b] && ticBoard[a] === ticBoard[c]);
    if (won) {
      ticStatus.textContent = `Wygrywa: ${ticPlayer}`;
      document.getElementById("ticHudStatus").textContent = ticPlayer;
      ticFinished = true;
    } else if (ticBoard.every(Boolean)) {
      ticStatus.textContent = "Remis!";
      ticFinished = true;
    } else {
      ticPlayer = ticPlayer === "O" ? "X" : "O";
      ticStatus.textContent = `Ruch: ${ticPlayer}`;
      document.getElementById("ticHudPlayer").textContent = ticPlayer;
    }
  });
});
resetTicButton.addEventListener("click", resetTic);
ticStartButton.addEventListener("click", () => {
  resetTic();
  ticStartCard.hidden = true;
  ticPlay.hidden = false;
  ticExitButton.hidden = false;
  startMusic();
});
ticExitButton.addEventListener("click", () => {
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  ticStartCard.hidden = false;
  ticPlay.hidden = true;
  ticExitButton.hidden = true;
  startMusic();
});

// Menu and Geometry Dash
catGameButton.addEventListener("click", () => {
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
ticGameButton.addEventListener("click", () => {
  stopMusic();
  showOnlyGame(ticGame, ticGameButton);
  resetTic();
  ticStartCard.hidden = false;
  ticPlay.hidden = true;
  ticExitButton.hidden = true;
  startMusic();
});

// Geometry Dash
const dashCanvas = document.getElementById("dashCanvas");
const dashContext = dashCanvas.getContext("2d");
const dashStartCard = document.getElementById("dashStartCard");
const dashStartButton = document.getElementById("dashStartButton");
const dashEndCard = document.getElementById("dashEndCard");
const dashRestartButton = document.getElementById("dashRestartButton");
const dashExitButton = document.getElementById("dashExitButton");
const dashDistanceElement = document.getElementById("dashDistance");
const dashBestElement = document.getElementById("dashBest");
const dashResult = document.getElementById("dashResult");
let dashActive = false;
let dashFrame = null;
let dashDistance = 0;
let dashBest = getSavedNumber("geometryDashBest");
let dashPlayer = null;
let dashObstacles = [];
let dashSpeed = 3.2;
let dashLastSpawn = 0;
dashBestElement.textContent = String(dashBest);

function resetDash() {
  const rect = sizeCanvas(dashCanvas, dashContext);
  dashPlayer = {
    x: Math.max(45, rect.width * 0.12),
    y: rect.height * 0.78 - 42,
    size: 42,
    velocityY: 0,
    ground: rect.height * 0.78,
    rotation: 0
  };
  dashObstacles = [];
  dashDistance = 0;
  dashSpeed = 3.2;
  dashLastSpawn = performance.now();
  dashDistanceElement.textContent = "0";
}

function drawDash(timestamp) {
  if (!dashActive) return;
  const rect = dashCanvas.getBoundingClientRect();
  dashContext.clearRect(0, 0, rect.width, rect.height);
  dashContext.fillStyle = "#11182a";
  dashContext.fillRect(0, dashPlayer.ground, rect.width, rect.height - dashPlayer.ground);

  dashPlayer.velocityY += 0.75;
  dashPlayer.y += dashPlayer.velocityY;
  if (dashPlayer.y >= dashPlayer.ground - dashPlayer.size) {
    dashPlayer.y = dashPlayer.ground - dashPlayer.size;
    dashPlayer.velocityY = 0;
  } else {
    dashPlayer.rotation += 0.08;
  }

  if (timestamp - dashLastSpawn > 1200) {
    const height = 35 + Math.random() * 45;
    dashObstacles.push({ x: rect.width + 30, y: dashPlayer.ground - height, width: 34, height });
    dashLastSpawn = timestamp;
  }

  dashContext.save();
  dashContext.translate(dashPlayer.x + dashPlayer.size / 2, dashPlayer.y + dashPlayer.size / 2);
  dashContext.rotate(dashPlayer.rotation);
  dashContext.fillStyle = "#facc15";
  dashContext.fillRect(-21, -21, 42, 42);
  dashContext.restore();

  for (let i = dashObstacles.length - 1; i >= 0; i -= 1) {
    const obstacle = dashObstacles[i];
    obstacle.x -= dashSpeed;
    dashContext.fillStyle = "#fb7185";
    dashContext.beginPath();
    dashContext.moveTo(obstacle.x, obstacle.y + obstacle.height);
    dashContext.lineTo(obstacle.x + obstacle.width / 2, obstacle.y);
    dashContext.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
    dashContext.closePath();
    dashContext.fill();
    if (
      dashPlayer.x < obstacle.x + obstacle.width &&
      dashPlayer.x + dashPlayer.size > obstacle.x &&
      dashPlayer.y < obstacle.y + obstacle.height &&
      dashPlayer.y + dashPlayer.size > obstacle.y
    ) {
      endDash();
      return;
    }
    if (obstacle.x + obstacle.width < 0) dashObstacles.splice(i, 1);
  }
  dashDistance += 1;
  dashSpeed = Math.min(6, 3.2 + dashDistance / 1200);
  dashDistanceElement.textContent = String(Math.floor(dashDistance / 10));
  dashFrame = requestAnimationFrame(drawDash);
}

function startDash() {
  resetDash();
  dashStartCard.hidden = true;
  dashEndCard.hidden = true;
  dashExitButton.hidden = false;
  dashActive = true;
  dashFrame = requestAnimationFrame(drawDash);
  startMusic();
}

function endDash() {
  dashActive = false;
  cancelAnimationFrame(dashFrame);
  const result = Math.floor(dashDistance / 10);
  if (result > dashBest) {
    dashBest = result;
    setSavedNumber("geometryDashBest", dashBest);
  }
  dashBestElement.textContent = String(dashBest);
  dashResult.textContent = String(result);
  dashEndCard.hidden = false;
}

function jumpDash() {
  if (!dashActive || !dashPlayer) return;
  if (dashPlayer.y >= dashPlayer.ground - dashPlayer.size - 1) dashPlayer.velocityY = -13;
}

dashStartButton.addEventListener("click", startDash);
dashRestartButton.addEventListener("click", startDash);
dashCanvas.addEventListener("pointerdown", jumpDash);
dashExitButton.addEventListener("click", () => {
  dashActive = false;
  cancelAnimationFrame(dashFrame);
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  dashStartCard.hidden = false;
  dashEndCard.hidden = true;
  dashExitButton.hidden = true;
  startMusic();
});
window.addEventListener("keydown", (event) => {
  if (event.code === "Space" && !dashGame.hidden && dashActive) {
    event.preventDefault();
    jumpDash();
  }
});
dashGameButton.addEventListener("click", () => {
  stopMusic();
  showOnlyGame(dashGame, dashGameButton);
  dashActive = false;
  dashStartCard.hidden = false;
  dashEndCard.hidden = true;
  dashExitButton.hidden = true;
  sizeCanvas(dashCanvas, dashContext);
  startMusic();
});

// Uderz kreta
const moleStartCard = document.getElementById("moleStartCard");
const moleStartButton = document.getElementById("moleStartButton");
const moleEndCard = document.getElementById("moleEndCard");
const moleRestartButton = document.getElementById("moleRestartButton");
const moleExitButton = document.getElementById("moleExitButton");
const moleGrid = document.getElementById("moleGrid");
const moleHoles = Array.from(document.querySelectorAll(".mole-hole"));
const moleScoreElement = document.getElementById("moleScore");
const moleTimeElement = document.getElementById("moleTime");
const moleBestElement = document.getElementById("moleBest");
const moleResult = document.getElementById("moleResult");
let moleScore = 0;
let moleRemaining = 30;
let moleActive = false;
let moleTimer = null;
let moleMoveTimer = null;
let moleBest = getSavedNumber("moleBest");
moleBestElement.textContent = String(moleBest);

function moveMole() {
  if (!moleActive) return;
  moleHoles.forEach((hole) => {
    hole.classList.remove("active", "hit");
  });
  moleHoles[Math.floor(Math.random() * moleHoles.length)].classList.add("active");
}

function startMoleGame() {
  clearInterval(moleTimer);
  clearInterval(moleMoveTimer);
  moleScore = 0;
  moleRemaining = 30;
  moleActive = true;
  moleScoreElement.textContent = "0";
  moleTimeElement.textContent = "00:30";
  moleStartCard.hidden = true;
  moleEndCard.hidden = true;
  moleExitButton.hidden = false;
  moleGrid.hidden = false;
  moveMole();
  moleMoveTimer = setInterval(moveMole, 1500);
  startMusic();
  moleTimer = setInterval(() => {
    moleRemaining -= 1;
    moleTimeElement.textContent = `00:${String(moleRemaining).padStart(2, "0")}`;
    if (moleRemaining <= 0) endMoleGame();
  }, 1000);
}

function endMoleGame() {
  moleActive = false;
  clearInterval(moleTimer);
  clearInterval(moleMoveTimer);
  moleHoles.forEach((hole) => hole.classList.remove("active", "hit"));
  stopMusic();
  if (moleScore > moleBest) {
    moleBest = moleScore;
    setSavedNumber("moleBest", moleBest);
  }
  moleBestElement.textContent = String(moleBest);
  moleResult.textContent = String(moleScore);
  moleEndCard.hidden = false;
  moleGrid.hidden = true;
}

function stopMoleGame() {
  moleActive = false;
  clearInterval(moleTimer);
  clearInterval(moleMoveTimer);
  moleHoles.forEach((hole) => hole.classList.remove("active", "hit"));
  if (moleGrid) moleGrid.hidden = true;
  if (moleStartCard) {
    moleStartCard.hidden = false;
    moleEndCard.hidden = true;
    moleExitButton.hidden = true;
  }
}

moleHoles.forEach((hole) => {
  hole.addEventListener("click", () => {
    if (!moleActive || !hole.classList.contains("active")) return;
    moleScore += 1;
    moleScoreElement.textContent = String(moleScore);
    hole.classList.add("hit");
    setTimeout(moveMole, 80);
  });
});

moleStartButton.addEventListener("click", startMoleGame);
moleRestartButton.addEventListener("click", startMoleGame);
moleExitButton.addEventListener("click", () => {
  stopMoleGame();
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
moleGameButton.addEventListener("click", () => {
  stopMusic();
  stopMoleGame();
  showOnlyGame(moleGame, moleGameButton);
  startMusic();
});

// Samoloty
const planeCanvas = document.getElementById("planeCanvas");
const planeContext = planeCanvas.getContext("2d");
const planeStartCard = document.getElementById("planeStartCard");
const planeStartButton = document.getElementById("planeStartButton");
const planeEndCard = document.getElementById("planeEndCard");
const planeEndTitle = document.getElementById("planeEndTitle");
const planeRestartButton = document.getElementById("planeRestartButton");
const planeExitButton = document.getElementById("planeExitButton");
const planeControls = document.getElementById("planeControls");
const planeLevelElement = document.getElementById("planeLevel");
const planeLivesElement = document.getElementById("planeLives");
const planeScoreElement = document.getElementById("planeScore");
const planeResult = document.getElementById("planeResult");

let planeActive = false;
let planeFrame = null;
let planeLevel = 1;
let planeLives = 3;
let planeScore = 0;
let planeKills = 0;
let planeBossMode = false;
let planePlayer = null;
let planeBullets = [];
let planeEnemies = [];
let planeEnemyBullets = [];
let planeBoss = null;
let planeKeys = {};
let planeLastShot = 0;
let planeLastEnemy = 0;

function resetPlanePlayer(rect) {
  planePlayer = {
    x: rect.width / 2 - 22,
    y: rect.height - 90,
    width: 44,
    height: 55
  };
}

function spawnPlaneEnemy(rect) {
  planeEnemies.push({
    x: 30 + Math.random() * Math.max(1, rect.width - 90),
    y: -55,
    width: 42,
    height: 50,
    speed: 1.2 + planeLevel * 0.25,
    health: 1
  });
}

function startPlaneBoss(rect) {
  planeBossMode = true;
  planeEnemies = [];
  planeBoss = {
    x: rect.width / 2 - 65,
    y: 70,
    width: 130,
    height: 70,
    speed: 1 + planeLevel * 0.12,
    direction: 1,
    health: 8 + planeLevel * 3,
    maxHealth: 8 + planeLevel * 3,
    shotTimer: 0
  };
}

function shootPlane(timestamp) {
  if (!planeActive || timestamp - planeLastShot < 220) return;
  planeBullets.push({
    x: planePlayer.x + planePlayer.width / 2 - 3,
    y: planePlayer.y,
    width: 6,
    height: 18
  });
  planeLastShot = timestamp;
}

function endPlaneGame(won) {
  planeActive = false;
  cancelAnimationFrame(planeFrame);
  planeControls.hidden = true;
  planeResult.textContent = String(planeScore);
  planeEndTitle.textContent = won ? "Pokonano wszystkie poziomy!" : "Samolot został zestrzelony!";
  planeEndCard.hidden = false;
  planeExitButton.hidden = false;
  stopMusic();
}

function losePlaneLife() {
  planeLives -= 1;
  planeLivesElement.textContent = String(planeLives);
  if (planeLives <= 0) {
    endPlaneGame(false);
  } else {
    const rect = planeCanvas.getBoundingClientRect();
    resetPlanePlayer(rect);
  }
}

function drawPlane(timestamp) {
  if (!planeActive) return;
  const rect = sizeCanvas(planeCanvas, planeContext);
  planeContext.clearRect(0, 0, rect.width, rect.height);

  planeContext.fillStyle = "#38bdf8";
  planeContext.fillRect(0, 0, rect.width, rect.height * 0.72);
  planeContext.fillStyle = "#64748b";
  planeContext.fillRect(0, rect.height * 0.72, rect.width, rect.height * 0.28);

  if (planeKeys.ArrowLeft) planePlayer.x -= 5;
  if (planeKeys.ArrowRight) planePlayer.x += 5;
  if (planeKeys[" "]) shootPlane(timestamp);
  planePlayer.x = Math.max(8, Math.min(rect.width - planePlayer.width - 8, planePlayer.x));

  planeContext.fillStyle = "#facc15";
  planeContext.beginPath();
  planeContext.moveTo(planePlayer.x + planePlayer.width / 2, planePlayer.y);
  planeContext.lineTo(planePlayer.x + planePlayer.width, planePlayer.y + planePlayer.height);
  planeContext.lineTo(planePlayer.x + planePlayer.width / 2, planePlayer.y + planePlayer.height - 10);
  planeContext.lineTo(planePlayer.x, planePlayer.y + planePlayer.height);
  planeContext.closePath();
  planeContext.fill();

  if (!planeBossMode && timestamp - planeLastEnemy > Math.max(320, 1100 - planeLevel * 65)) {
    spawnPlaneEnemy(rect);
    planeLastEnemy = timestamp;
  }

  for (let i = planeBullets.length - 1; i >= 0; i -= 1) {
    const bullet = planeBullets[i];
    bullet.y -= 9;
    planeContext.fillStyle = "#fef08a";
    planeContext.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    if (bullet.y < -20) planeBullets.splice(i, 1);
  }

  for (let i = planeEnemies.length - 1; i >= 0; i -= 1) {
    const enemy = planeEnemies[i];
    enemy.y += enemy.speed;
    planeContext.fillStyle = "#ef4444";
    planeContext.beginPath();
    planeContext.moveTo(enemy.x, enemy.y);
    planeContext.lineTo(enemy.x + enemy.width, enemy.y);
    planeContext.lineTo(enemy.x + enemy.width / 2, enemy.y + enemy.height);
    planeContext.closePath();
    planeContext.fill();

    let hit = false;
    for (let b = planeBullets.length - 1; b >= 0; b -= 1) {
      const bullet = planeBullets[b];
      if (
        bullet.x < enemy.x + enemy.width &&
        bullet.x + bullet.width > enemy.x &&
        bullet.y < enemy.y + enemy.height &&
        bullet.y + bullet.height > enemy.y
      ) {
        planeBullets.splice(b, 1);
        hit = true;
        planeScore += 1;
        planeKills += 1;
        planeScoreElement.textContent = String(planeScore);
        break;
      }
    }
    if (hit) {
      planeEnemies.splice(i, 1);
      if (planeKills >= planeLevel * 8 && planeLevel < 11) startPlaneBoss(rect);
    } else if (
      enemy.y + enemy.height > planePlayer.y &&
      enemy.x < planePlayer.x + planePlayer.width &&
      enemy.x + enemy.width > planePlayer.x
    ) {
      planeEnemies.splice(i, 1);
      losePlaneLife();
      if (!planeActive) return;
    } else if (enemy.y > rect.height) {
      planeEnemies.splice(i, 1);
    }
  }

  if (planeBossMode && planeBoss) {
    planeBoss.x += planeBoss.speed * planeBoss.direction;
    if (planeBoss.x <= 10 || planeBoss.x + planeBoss.width >= rect.width - 10) planeBoss.direction *= -1;

    planeContext.fillStyle = "#7c3aed";
    planeContext.fillRect(planeBoss.x, planeBoss.y, planeBoss.width, planeBoss.height);
    planeContext.fillStyle = "#c4b5fd";
    planeContext.fillRect(planeBoss.x + 20, planeBoss.y + 20, 20, 20);
    planeContext.fillRect(planeBoss.x + planeBoss.width - 40, planeBoss.y + 20, 20, 20);

    planeContext.fillStyle = "#1e293b";
    planeContext.fillRect(planeBoss.x, planeBoss.y - 16, planeBoss.width, 8);
    planeContext.fillStyle = "#fb7185";
    planeContext.fillRect(planeBoss.x, planeBoss.y - 16, planeBoss.width * (planeBoss.health / planeBoss.maxHealth), 8);

    planeBoss.shotTimer += 1;
    if (planeBoss.shotTimer > Math.max(18, 55 - planeLevel * 3)) {
      planeEnemyBullets.push({
        x: planeBoss.x + planeBoss.width / 2 - 5,
        y: planeBoss.y + planeBoss.height,
        width: 10,
        height: 18
      });
      planeBoss.shotTimer = 0;
    }

    for (let b = planeBullets.length - 1; b >= 0; b -= 1) {
      const bullet = planeBullets[b];
      if (
        bullet.x < planeBoss.x + planeBoss.width &&
        bullet.x + bullet.width > planeBoss.x &&
        bullet.y < planeBoss.y + planeBoss.height &&
        bullet.y + bullet.height > planeBoss.y
      ) {
        planeBullets.splice(b, 1);
        planeBoss.health -= 1;
        planeScore += 1;
        planeScoreElement.textContent = String(planeScore);
        if (planeBoss.health <= 0) {
          planeBossMode = false;
          planeBoss = null;
          planeEnemyBullets = [];
          if (planeLevel >= 10) {
            endPlaneGame(true);
            return;
          }
          planeLevel += 1;
          planeKills = 0;
          planeLevelElement.textContent = `${planeLevel}/10`;
        }
        break;
      }
    }
  }

  for (let i = planeEnemyBullets.length - 1; i >= 0; i -= 1) {
    const bullet = planeEnemyBullets[i];
    bullet.y += 5 + planeLevel * 0.25;
    planeContext.fillStyle = "#ef4444";
    planeContext.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    if (
      bullet.x < planePlayer.x + planePlayer.width &&
      bullet.x + bullet.width > planePlayer.x &&
      bullet.y < planePlayer.y + planePlayer.height &&
      bullet.y + bullet.height > planePlayer.y
    ) {
      planeEnemyBullets.splice(i, 1);
      losePlaneLife();
      if (!planeActive) return;
    } else if (bullet.y > rect.height) {
      planeEnemyBullets.splice(i, 1);
    }
  }

  planeFrame = requestAnimationFrame(drawPlane);
}

function startPlaneGame() {
  resetPlanePlayer(planeCanvas.getBoundingClientRect());
  sizeCanvas(planeCanvas, planeContext);
  resetPlanePlayer(planeCanvas.getBoundingClientRect());
  planeActive = true;
  planeLevel = 1;
  planeLives = 3;
  planeScore = 0;
  planeKills = 0;
  planeBossMode = false;
  planeBullets = [];
  planeEnemies = [];
  planeEnemyBullets = [];
  planeBoss = null;
  planeKeys = {};
  planeLastShot = 0;
  planeLastEnemy = 0;
  planeLevelElement.textContent = "1/10";
  planeLivesElement.textContent = "3";
  planeScoreElement.textContent = "0";
  planeStartCard.hidden = true;
  planeEndCard.hidden = true;
  planeExitButton.hidden = false;
  planeControls.hidden = false;
  startMusic();
  planeFrame = requestAnimationFrame(drawPlane);
}

function stopPlaneGame() {
  planeActive = false;
  cancelAnimationFrame(planeFrame);
  if (planeControls) planeControls.hidden = true;
  if (planeStartCard) {
    planeStartCard.hidden = false;
    planeEndCard.hidden = true;
    planeExitButton.hidden = true;
  }
}

planeStartButton.addEventListener("click", startPlaneGame);
planeRestartButton.addEventListener("click", startPlaneGame);
planeExitButton.addEventListener("click", () => {
  stopPlaneGame();
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
planeGameButton.addEventListener("click", () => {
  stopMusic();
  stopPlaneGame();
  showOnlyGame(planeGame, planeGameButton);
  sizeCanvas(planeCanvas, planeContext);
  startMusic();
});

planeCanvas.addEventListener("pointerdown", () => shootPlane(performance.now()));
document.querySelectorAll("[data-plane-key]").forEach((button) => {
  const key = button.dataset.planeKey;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    planeKeys[key] = true;
  });
  button.addEventListener("pointerup", () => { planeKeys[key] = false; });
  button.addEventListener("pointerleave", () => { planeKeys[key] = false; });
});
window.addEventListener("keydown", (event) => {
  if (planeGame.hidden || !planeActive) return;
  if (["ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
    planeKeys[event.key] = true;
  }
});
window.addEventListener("keyup", (event) => {
  planeKeys[event.key] = false;
});

// Wyścigi aut
const raceCanvas = document.getElementById("raceCanvas");
const raceContext = raceCanvas.getContext("2d");
const raceStartCard = document.getElementById("raceStartCard");
const raceStartButton = document.getElementById("raceStartButton");
const raceEndCard = document.getElementById("raceEndCard");
const raceRestartButton = document.getElementById("raceRestartButton");
const raceExitButton = document.getElementById("raceExitButton");
const raceControls = document.getElementById("raceControls");
const raceDistanceElement = document.getElementById("raceDistance");
const raceSpeedElement = document.getElementById("raceSpeed");
const raceBestElement = document.getElementById("raceBest");
const raceResult = document.getElementById("raceResult");

let raceActive = false;
let raceFrame = null;
let raceKeys = {};
let racePlayer = null;
let raceCars = [];
let raceDistance = 0;
let raceSpeed = 5;
let raceLaneOffset = 0;
let raceLastSpawn = 0;
let raceBest = getSavedNumber("raceBest");
raceBestElement.textContent = `${raceBest} m`;

function resetRace() {
  const rect = sizeCanvas(raceCanvas, raceContext);
  racePlayer = {
    x: rect.width / 2 - 25,
    y: rect.height - 110,
    width: 50,
    height: 82
  };
  raceCars = [];
  raceDistance = 0;
  raceSpeed = 5;
  raceLaneOffset = 0;
  raceLastSpawn = performance.now();
  raceKeys = {};
  raceDistanceElement.textContent = "0 m";
  raceSpeedElement.textContent = "0 km/h";
}

function spawnRaceCar(rect) {
  const roadLeft = rect.width * 0.16;
  const roadWidth = rect.width * 0.68;
  const laneWidth = roadWidth / 3;
  const lane = Math.floor(Math.random() * 3);
  const colors = ["#ef4444", "#3b82f6", "#facc15", "#a855f7", "#22c55e"];
  raceCars.push({
    x: roadLeft + lane * laneWidth + laneWidth / 2 - 25,
    y: -100,
    width: 50,
    height: 82,
    speed: raceSpeed + 1 + Math.random() * 2,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function drawRace(timestamp) {
  if (!raceActive) return;
  const rect = raceCanvas.getBoundingClientRect();
  raceContext.clearRect(0, 0, rect.width, rect.height);

  const roadLeft = rect.width * 0.16;
  const roadWidth = rect.width * 0.68;
  raceContext.fillStyle = "#1e293b";
  raceContext.fillRect(roadLeft, 0, roadWidth, rect.height);
  raceContext.fillStyle = "#475569";
  raceContext.fillRect(roadLeft - 12, 0, 12, rect.height);
  raceContext.fillRect(roadLeft + roadWidth, 0, 12, rect.height);

  raceLaneOffset = (raceLaneOffset + raceSpeed) % 70;
  raceContext.fillStyle = "#e2e8f0";
  for (let lane = 1; lane < 3; lane += 1) {
    const lineX = roadLeft + (roadWidth / 3) * lane;
    for (let y = -70 + raceLaneOffset; y < rect.height; y += 70) {
      raceContext.fillRect(lineX - 3, y, 6, 36);
    }
  }

  if (raceKeys.ArrowLeft) racePlayer.x -= 6;
  if (raceKeys.ArrowRight) racePlayer.x += 6;
  racePlayer.x = Math.max(roadLeft + 8, Math.min(roadLeft + roadWidth - racePlayer.width - 8, racePlayer.x));

  raceContext.fillStyle = "#ef4444";
  raceContext.fillRect(racePlayer.x, racePlayer.y, racePlayer.width, racePlayer.height);
  raceContext.fillStyle = "#111827";
  raceContext.fillRect(racePlayer.x + 8, racePlayer.y + 14, racePlayer.width - 16, 24);
  raceContext.fillStyle = "#facc15";
  raceContext.fillRect(racePlayer.x + 5, racePlayer.y + racePlayer.height - 10, 10, 6);
  raceContext.fillRect(racePlayer.x + racePlayer.width - 15, racePlayer.y + racePlayer.height - 10, 10, 6);

  if (timestamp - raceLastSpawn > Math.max(650, 1300 - raceDistance / 25)) {
    spawnRaceCar(rect);
    raceLastSpawn = timestamp;
  }

  for (let i = raceCars.length - 1; i >= 0; i -= 1) {
    const car = raceCars[i];
    car.y += car.speed + raceSpeed * 0.15;
    raceContext.fillStyle = car.color;
    raceContext.fillRect(car.x, car.y, car.width, car.height);
    raceContext.fillStyle = "#111827";
    raceContext.fillRect(car.x + 8, car.y + 14, car.width - 16, 24);

    if (
      racePlayer.x < car.x + car.width - 5 &&
      racePlayer.x + racePlayer.width > car.x + 5 &&
      racePlayer.y < car.y + car.height - 5 &&
      racePlayer.y + racePlayer.height > car.y + 5
    ) {
      endRaceGame();
      return;
    }
    if (car.y > rect.height) raceCars.splice(i, 1);
  }

  raceDistance += raceSpeed * 0.02;
  raceSpeed = Math.min(14, 5 + raceDistance / 180);
  raceDistanceElement.textContent = `${Math.floor(raceDistance)} m`;
  raceSpeedElement.textContent = `${Math.floor(raceSpeed * 18)} km/h`;
  raceFrame = requestAnimationFrame(drawRace);
}

function startRaceGame() {
  resetRace();
  raceStartCard.hidden = true;
  raceEndCard.hidden = true;
  raceExitButton.hidden = false;
  raceControls.hidden = false;
  raceActive = true;
  raceFrame = requestAnimationFrame(drawRace);
  startMusic();
}

function endRaceGame() {
  raceActive = false;
  cancelAnimationFrame(raceFrame);
  raceControls.hidden = true;
  const result = Math.floor(raceDistance);
  if (result > raceBest) {
    raceBest = result;
    setSavedNumber("raceBest", raceBest);
  }
  raceBestElement.textContent = `${raceBest} m`;
  raceResult.textContent = `${result} m`;
  raceEndCard.hidden = false;
  stopMusic();
}

function stopRaceGame() {
  raceActive = false;
  cancelAnimationFrame(raceFrame);
  if (raceControls) raceControls.hidden = true;
  if (raceStartCard) {
    raceStartCard.hidden = false;
    raceEndCard.hidden = true;
    raceExitButton.hidden = true;
  }
}

raceStartButton.addEventListener("click", startRaceGame);
raceRestartButton.addEventListener("click", startRaceGame);
raceExitButton.addEventListener("click", () => {
  stopRaceGame();
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
raceGameButton.addEventListener("click", () => {
  stopMusic();
  stopRaceGame();
  showOnlyGame(raceGame, raceGameButton);
  sizeCanvas(raceCanvas, raceContext);
  startMusic();
});

document.querySelectorAll("[data-race-key]").forEach((button) => {
  const key = button.dataset.raceKey;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    raceKeys[key] = true;
  });
  button.addEventListener("pointerup", () => { raceKeys[key] = false; });
  button.addEventListener("pointerleave", () => { raceKeys[key] = false; });
});
window.addEventListener("keydown", (event) => {
  if (!raceGame.hidden && raceActive && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    raceKeys[event.key] = true;
  }
});
window.addEventListener("keyup", (event) => {
  raceKeys[event.key] = false;
});

// Żołnierz
const soldierCanvas = document.getElementById("soldierCanvas");
const soldierContext = soldierCanvas.getContext("2d");
const soldierStartCard = document.getElementById("soldierStartCard");
const soldierStartButton = document.getElementById("soldierStartButton");
const soldierEndCard = document.getElementById("soldierEndCard");
const soldierRestartButton = document.getElementById("soldierRestartButton");
const soldierExitButton = document.getElementById("soldierExitButton");
const soldierControls = document.getElementById("soldierControls");
const soldierScoreElement = document.getElementById("soldierScore");
const soldierLivesElement = document.getElementById("soldierLives");
const soldierKillsElement = document.getElementById("soldierKills");
const soldierResult = document.getElementById("soldierResult");

let soldierActive = false;
let soldierFrame = null;
let soldierKeys = {};
let soldierPlayer = null;
let soldierBullets = [];
let soldierEnemyBullets = [];
let soldierEnemies = [];
let soldierScore = 0;
let soldierKills = 0;
let soldierLives = 3;
let soldierLastShot = 0;
let soldierLastEnemyShot = 0;
let soldierLastSpawn = 0;

function resetSoldier() {
  const rect = sizeCanvas(soldierCanvas, soldierContext);
  soldierPlayer = {
    x: rect.width / 2 - 22,
    y: rect.height - 100,
    width: 44,
    height: 55
  };
  soldierBullets = [];
  soldierEnemyBullets = [];
  soldierEnemies = [];
  soldierScore = 0;
  soldierKills = 0;
  soldierLives = 3;
  soldierKeys = {};
  soldierLastShot = 0;
  soldierLastEnemyShot = 0;
  soldierLastSpawn = performance.now();
  soldierScoreElement.textContent = "0";
  soldierKillsElement.textContent = "0";
  soldierLivesElement.textContent = "3";
}

function spawnSoldierEnemy(rect) {
  soldierEnemies.push({
    x: 30 + Math.random() * Math.max(1, rect.width - 90),
    y: 45 + Math.random() * 90,
    width: 44,
    height: 48,
    direction: Math.random() > 0.5 ? 1 : -1,
    health: 1
  });
}

function shootSoldier(timestamp) {
  if (!soldierActive || timestamp - soldierLastShot < 260) return;
  soldierBullets.push({
    x: soldierPlayer.x + soldierPlayer.width / 2 - 3,
    y: soldierPlayer.y,
    width: 6,
    height: 16
  });
  soldierLastShot = timestamp;
}

function loseSoldierLife() {
  soldierLives -= 1;
  soldierLivesElement.textContent = String(soldierLives);
  if (soldierLives <= 0) endSoldierGame();
}

function drawSoldier(timestamp) {
  if (!soldierActive) return;
  const rect = soldierCanvas.getBoundingClientRect();
  soldierContext.clearRect(0, 0, rect.width, rect.height);
  soldierContext.fillStyle = "#86efac";
  soldierContext.fillRect(0, 0, rect.width, rect.height);
  soldierContext.fillStyle = "#365314";
  soldierContext.fillRect(0, rect.height - 70, rect.width, 70);

  if (soldierKeys.ArrowLeft) soldierPlayer.x -= 5;
  if (soldierKeys.ArrowRight) soldierPlayer.x += 5;
  if (soldierKeys[" "]) shootSoldier(timestamp);
  soldierPlayer.x = Math.max(8, Math.min(rect.width - soldierPlayer.width - 8, soldierPlayer.x));

  soldierContext.fillStyle = "#2563eb";
  soldierContext.fillRect(soldierPlayer.x, soldierPlayer.y, soldierPlayer.width, soldierPlayer.height);
  soldierContext.fillStyle = "#1e293b";
  soldierContext.fillRect(soldierPlayer.x + 8, soldierPlayer.y - 10, soldierPlayer.width - 16, 14);
  soldierContext.fillStyle = "#111827";
  soldierContext.fillRect(soldierPlayer.x + soldierPlayer.width - 5, soldierPlayer.y + 18, 24, 6);

  if (timestamp - soldierLastSpawn > Math.max(700, 1500 - soldierKills * 20)) {
    spawnSoldierEnemy(rect);
    soldierLastSpawn = timestamp;
  }

  soldierBullets.forEach((bullet) => {
    bullet.y -= 9;
    soldierContext.fillStyle = "#facc15";
    soldierContext.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  });
  soldierBullets = soldierBullets.filter((bullet) => bullet.y > -20);

  soldierEnemies.forEach((enemy) => {
    enemy.x += enemy.direction * 1.2;
    if (enemy.x < 10 || enemy.x + enemy.width > rect.width - 10) enemy.direction *= -1;
    soldierContext.fillStyle = "#dc2626";
    soldierContext.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    soldierContext.fillStyle = "#451a03";
    soldierContext.fillRect(enemy.x + 8, enemy.y - 10, enemy.width - 16, 14);

    if (timestamp - soldierLastEnemyShot > Math.max(600, 1500 - soldierKills * 20)) {
      soldierEnemyBullets.push({
        x: enemy.x + enemy.width / 2 - 3,
        y: enemy.y + enemy.height,
        width: 6,
        height: 16
      });
      soldierLastEnemyShot = timestamp;
    }
  });

  soldierBullets.forEach((bullet, bulletIndex) => {
    soldierEnemies.forEach((enemy, enemyIndex) => {
      if (
        bullet.x < enemy.x + enemy.width &&
        bullet.x + bullet.width > enemy.x &&
        bullet.y < enemy.y + enemy.height &&
        bullet.y + bullet.height > enemy.y
      ) {
        soldierBullets.splice(bulletIndex, 1);
        soldierEnemies.splice(enemyIndex, 1);
        soldierKills += 1;
        soldierScore += 1;
        soldierKillsElement.textContent = String(soldierKills);
        soldierScoreElement.textContent = String(soldierScore);
      }
    });
  });

  soldierEnemyBullets.forEach((bullet) => {
    bullet.y += 6;
    soldierContext.fillStyle = "#f97316";
    soldierContext.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  });
  soldierEnemyBullets = soldierEnemyBullets.filter((bullet) => {
    const hit =
      bullet.x < soldierPlayer.x + soldierPlayer.width &&
      bullet.x + bullet.width > soldierPlayer.x &&
      bullet.y < soldierPlayer.y + soldierPlayer.height &&
      bullet.y + bullet.height > soldierPlayer.y;
    if (hit) loseSoldierLife();
    return bullet.y < rect.height && !hit;
  });

  soldierFrame = requestAnimationFrame(drawSoldier);
}

function startSoldierGame() {
  resetSoldier();
  soldierStartCard.hidden = true;
  soldierEndCard.hidden = true;
  soldierExitButton.hidden = false;
  soldierControls.hidden = false;
  soldierActive = true;
  soldierFrame = requestAnimationFrame(drawSoldier);
  startMusic();
}

function endSoldierGame() {
  soldierActive = false;
  cancelAnimationFrame(soldierFrame);
  soldierControls.hidden = true;
  soldierResult.textContent = String(soldierScore);
  soldierEndCard.hidden = false;
  stopMusic();
}

function stopSoldierGame() {
  soldierActive = false;
  cancelAnimationFrame(soldierFrame);
  if (soldierControls) soldierControls.hidden = true;
  if (soldierStartCard) {
    soldierStartCard.hidden = false;
    soldierEndCard.hidden = true;
    soldierExitButton.hidden = true;
  }
}

soldierStartButton.addEventListener("click", startSoldierGame);
soldierRestartButton.addEventListener("click", startSoldierGame);
soldierExitButton.addEventListener("click", () => {
  stopSoldierGame();
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
soldierGameButton.addEventListener("click", () => {
  stopMusic();
  stopSoldierGame();
  showOnlyGame(soldierGame, soldierGameButton);
  sizeCanvas(soldierCanvas, soldierContext);
  startMusic();
});

soldierCanvas.addEventListener("pointerdown", () => shootSoldier(performance.now()));
document.querySelectorAll("[data-soldier-key]").forEach((button) => {
  const key = button.dataset.soldierKey;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    soldierKeys[key] = true;
  });
  button.addEventListener("pointerup", () => { soldierKeys[key] = false; });
  button.addEventListener("pointerleave", () => { soldierKeys[key] = false; });
});
window.addEventListener("keydown", (event) => {
  if (!soldierGame.hidden && soldierActive && ["ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
    soldierKeys[event.key] = true;
  }
});
window.addEventListener("keyup", (event) => {
  soldierKeys[event.key] = false;
});

// Nie noś po wodzie 3D
const waterCanvas = document.getElementById("waterCanvas");
const waterContext = waterCanvas.getContext("2d");
const waterStartCard = document.getElementById("waterStartCard");
const waterStartButton = document.getElementById("waterStartButton");
const waterEndCard = document.getElementById("waterEndCard");
const waterRestartButton = document.getElementById("waterRestartButton");
const waterExitButton = document.getElementById("waterExitButton");
const waterControls = document.getElementById("waterControls");
const waterDistanceElement = document.getElementById("waterDistance");
const waterStatusElement = document.getElementById("waterStatus");
const waterBestElement = document.getElementById("waterBest");
const waterResult = document.getElementById("waterResult");

let waterActive = false;
let waterFrame = null;
let waterKeys = {};
let waterBoat = null;
let waterObstacles = [];
let waterDistance = 0;
let waterSpeed = 4;
let waterOffset = 0;
let waterLastSpawn = 0;
let waterBest = getSavedNumber("waterBest");
waterBestElement.textContent = `${waterBest} m`;

function resetWater() {
  const rect = sizeCanvas(waterCanvas, waterContext);
  waterBoat = {
    x: rect.width / 2,
    y: rect.height - 105,
    width: 64,
    height: 78
  };
  waterObstacles = [];
  waterDistance = 0;
  waterSpeed = 4;
  waterOffset = 0;
  waterLastSpawn = performance.now();
  waterKeys = {};
  waterDistanceElement.textContent = "0 m";
  waterStatusElement.textContent = "Woda";
}

function spawnWaterObstacle(rect) {
  const lane = Math.random();
  const isRock = lane > 0.55;
  waterObstacles.push({
    x: rect.width * (0.18 + Math.random() * 0.64),
    z: 0.05,
    size: isRock ? 38 : 58,
    type: isRock ? "rock" : "bomb"
  });
}

function drawWater(timestamp) {
  if (!waterActive) return;
  const rect = waterCanvas.getBoundingClientRect();
  waterContext.clearRect(0, 0, rect.width, rect.height);

  const horizon = rect.height * 0.22;
  waterContext.fillStyle = "#38bdf8";
  waterContext.fillRect(0, horizon, rect.width, rect.height - horizon);
  waterContext.fillStyle = "#0284c7";
  waterOffset = (waterOffset + waterSpeed) % 55;
  for (let y = horizon + waterOffset; y < rect.height; y += 55) {
    const depth = (y - horizon) / (rect.height - horizon);
    waterContext.globalAlpha = 0.18 + depth * 0.25;
    waterContext.fillRect(0, y, rect.width, 3);
  }
  waterContext.globalAlpha = 1;

  if (waterKeys.ArrowLeft) waterBoat.x -= 6;
  if (waterKeys.ArrowRight) waterBoat.x += 6;
  waterBoat.x = Math.max(55, Math.min(rect.width - 55, waterBoat.x));

  const roadLeft = rect.width * 0.14;
  const roadRight = rect.width * 0.86;
  if (waterBoat.x - waterBoat.width / 2 < roadLeft || waterBoat.x + waterBoat.width / 2 > roadRight) {
    endWaterGame();
    return;
  }

  if (timestamp - waterLastSpawn > Math.max(480, 950 - waterDistance / 25)) {
    spawnWaterObstacle(rect);
    waterLastSpawn = timestamp;
  }

  for (let i = waterObstacles.length - 1; i >= 0; i -= 1) {
    const obstacle = waterObstacles[i];
    obstacle.z += waterSpeed * 0.004;
    const perspective = Math.min(1.25, Math.max(0.05, obstacle.z));
    const y = horizon + perspective * (rect.height - horizon - 80);
    const size = obstacle.size * perspective;
    const x = roadLeft + (obstacle.x - roadLeft) * (0.35 + perspective * 0.65);

    if (obstacle.type === "bomb") {
      waterContext.fillStyle = "#1e293b";
      waterContext.beginPath();
      waterContext.arc(x, y, size * 0.55, 0, Math.PI * 2);
      waterContext.fill();
      waterContext.strokeStyle = "#f59e0b";
      waterContext.lineWidth = 4;
      waterContext.beginPath();
      waterContext.moveTo(x + size * 0.3, y - size * 0.45);
      waterContext.lineTo(x + size * 0.55, y - size * 0.75);
      waterContext.stroke();
    } else {
      waterContext.fillStyle = "#64748b";
      waterContext.beginPath();
      waterContext.moveTo(x - size * 0.6, y + size * 0.35);
      waterContext.lineTo(x - size * 0.25, y - size * 0.5);
      waterContext.lineTo(x + size * 0.55, y - size * 0.25);
      waterContext.lineTo(x + size * 0.65, y + size * 0.35);
      waterContext.closePath();
      waterContext.fill();
    }

    if (
      y + size * 0.5 > waterBoat.y &&
      y - size * 0.5 < waterBoat.y + waterBoat.height &&
      x > waterBoat.x - waterBoat.width / 2 &&
      x < waterBoat.x + waterBoat.width / 2
    ) {
      endWaterGame();
      return;
    }
    if (obstacle.z > 1.25) waterObstacles.splice(i, 1);
  }

  waterContext.save();
  waterContext.translate(waterBoat.x, waterBoat.y);
  waterContext.scale(1, 0.72);
  waterContext.fillStyle = "#ef4444";
  waterContext.beginPath();
  waterContext.moveTo(-waterBoat.width / 2, 20);
  waterContext.lineTo(-24, -18);
  waterContext.lineTo(24, -18);
  waterContext.lineTo(waterBoat.width / 2, 20);
  waterContext.lineTo(0, 38);
  waterContext.closePath();
  waterContext.fill();
  waterContext.fillStyle = "#facc15";
  waterContext.fillRect(-8, -8, 16, 24);
  waterContext.restore();

  waterDistance += waterSpeed * 0.04;
  waterSpeed = Math.min(10, 4 + waterDistance / 170);
  waterDistanceElement.textContent = `${Math.floor(waterDistance)} m`;
  waterFrame = requestAnimationFrame(drawWater);
}

function startWaterGame() {
  resetWater();
  waterStartCard.hidden = true;
  waterEndCard.hidden = true;
  waterExitButton.hidden = false;
  waterControls.hidden = false;
  waterActive = true;
  waterFrame = requestAnimationFrame(drawWater);
  startMusic();
}

function endWaterGame() {
  waterActive = false;
  cancelAnimationFrame(waterFrame);
  waterControls.hidden = true;
  if (waterBoat) {
    const rect = waterCanvas.getBoundingClientRect();
    waterContext.save();
    waterContext.translate(waterBoat.x, waterBoat.y);
    waterContext.globalCompositeOperation = "lighter";
    waterContext.fillStyle = "#facc15";
    waterContext.beginPath();
    waterContext.arc(0, 0, 82, 0, Math.PI * 2);
    waterContext.fill();
    waterContext.fillStyle = "#ef4444";
    waterContext.beginPath();
    waterContext.arc(0, 0, 58, 0, Math.PI * 2);
    waterContext.fill();
    waterContext.fillStyle = "#fff7ed";
    waterContext.beginPath();
    waterContext.arc(0, 0, 28, 0, Math.PI * 2);
    waterContext.fill();
    waterContext.restore();
  }
  const result = Math.floor(waterDistance);
  if (result > waterBest) {
    waterBest = result;
    setSavedNumber("waterBest", waterBest);
  }
  waterBestElement.textContent = `${waterBest} m`;
  waterResult.textContent = `${result} m`;
  waterEndCard.hidden = false;
  stopMusic();
}

function stopWaterGame() {
  waterActive = false;
  cancelAnimationFrame(waterFrame);
  if (waterControls) waterControls.hidden = true;
  if (waterStartCard) {
    waterStartCard.hidden = false;
    waterEndCard.hidden = true;
    waterExitButton.hidden = true;
  }
}

waterStartButton.addEventListener("click", startWaterGame);
waterRestartButton.addEventListener("click", startWaterGame);
waterExitButton.addEventListener("click", () => {
  stopWaterGame();
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
waterGameButton.addEventListener("click", () => {
  stopMusic();
  stopWaterGame();
  showOnlyGame(waterGame, waterGameButton);
  sizeCanvas(waterCanvas, waterContext);
  startMusic();
});

document.querySelectorAll("[data-water-key]").forEach((button) => {
  const key = button.dataset.waterKey;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    waterKeys[key] = true;
  });
  button.addEventListener("pointerup", () => { waterKeys[key] = false; });
  button.addEventListener("pointerleave", () => { waterKeys[key] = false; });
});
window.addEventListener("keydown", (event) => {
  if (!waterGame.hidden && waterActive && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    waterKeys[event.key] = true;
  }
});
window.addEventListener("keyup", (event) => {
  waterKeys[event.key] = false;
});

// Walka mieczem
const swordCanvas = document.getElementById("swordCanvas");
const swordContext = swordCanvas.getContext("2d");
const swordStartCard = document.getElementById("swordStartCard");
const swordStartButton = document.getElementById("swordStartButton");
const swordEndCard = document.getElementById("swordEndCard");
const swordRestartButton = document.getElementById("swordRestartButton");
const swordExitButton = document.getElementById("swordExitButton");
const swordControls = document.getElementById("swordControls");
const swordScoreElement = document.getElementById("swordScore");
const swordLivesElement = document.getElementById("swordLives");
const swordKillsElement = document.getElementById("swordKills");
const swordResult = document.getElementById("swordResult");

let swordActive = false;
let swordFrame = null;
let swordKeys = {};
let swordPlayer = null;
let swordEnemies = [];
let swordScore = 0;
let swordKills = 0;
let swordLives = 3;
let swordAttacking = false;
let swordAttackTime = 0;
let swordLastSpawn = 0;
let swordFacing = 1;

function resetSword() {
  const rect = sizeCanvas(swordCanvas, swordContext);
  swordPlayer = {
    x: rect.width / 2 - 25,
    y: rect.height - 105,
    width: 50,
    height: 62
  };
  swordEnemies = [];
  swordScore = 0;
  swordKills = 0;
  swordLives = 3;
  swordKeys = {};
  swordAttacking = false;
  swordAttackTime = 0;
  swordLastSpawn = performance.now();
  swordFacing = 1;
  swordScoreElement.textContent = "0";
  swordKillsElement.textContent = "0";
  swordLivesElement.textContent = "3";
}

function spawnSwordEnemy(rect) {
  swordEnemies.push({
    x: Math.random() > 0.5 ? 35 : rect.width - 85,
    y: rect.height - 105,
    width: 46,
    height: 62,
    direction: Math.random() > 0.5 ? 1 : -1,
    speed: 0.8 + Math.random() * 0.7
  });
}

function drawSword(timestamp) {
  if (!swordActive) return;
  const rect = swordCanvas.getBoundingClientRect();
  swordContext.clearRect(0, 0, rect.width, rect.height);
  swordContext.fillStyle = "#86efac";
  swordContext.fillRect(0, 0, rect.width, rect.height);
  swordContext.fillStyle = "#166534";
  swordContext.fillRect(0, rect.height - 70, rect.width, 70);

  if (swordKeys.ArrowLeft) {
    swordPlayer.x -= 5;
    swordFacing = -1;
  }
  if (swordKeys.ArrowRight) {
    swordPlayer.x += 5;
    swordFacing = 1;
  }
  if (swordKeys[" "] && !swordAttacking) {
    swordAttacking = true;
    swordAttackTime = timestamp;
  }
  swordPlayer.x = Math.max(10, Math.min(rect.width - swordPlayer.width - 10, swordPlayer.x));

  swordContext.fillStyle = "#2563eb";
  swordContext.fillRect(swordPlayer.x, swordPlayer.y, swordPlayer.width, swordPlayer.height);
  swordContext.fillStyle = "#1e293b";
  swordContext.fillRect(swordPlayer.x + 8, swordPlayer.y - 10, swordPlayer.width - 16, 14);

  if (timestamp - swordAttackTime > 260) swordAttacking = false;
  const swordLength = swordAttacking ? 90 : 58;
  swordContext.strokeStyle = "#e2e8f0";
  swordContext.lineWidth = 8;
  swordContext.beginPath();
  swordContext.moveTo(swordPlayer.x + swordPlayer.width / 2, swordPlayer.y + 20);
  swordContext.lineTo(
    swordPlayer.x + swordPlayer.width / 2 + swordFacing * swordLength,
    swordPlayer.y + 20
  );
  swordContext.stroke();
  swordContext.strokeStyle = "#facc15";
  swordContext.lineWidth = 5;
  swordContext.beginPath();
  swordContext.moveTo(swordPlayer.x + swordPlayer.width / 2 - swordFacing * 8, swordPlayer.y + 36);
  swordContext.lineTo(swordPlayer.x + swordPlayer.width / 2 + swordFacing * 8, swordPlayer.y + 36);
  swordContext.stroke();

  if (timestamp - swordLastSpawn > Math.max(900, 1800 - swordKills * 35)) {
    spawnSwordEnemy(rect);
    swordLastSpawn = timestamp;
  }

  for (let i = swordEnemies.length - 1; i >= 0; i -= 1) {
    const enemy = swordEnemies[i];
    if (enemy.x < swordPlayer.x) enemy.direction = 1;
    if (enemy.x > swordPlayer.x) enemy.direction = -1;
    enemy.x += enemy.direction * enemy.speed;

    swordContext.fillStyle = "#dc2626";
    swordContext.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    swordContext.fillStyle = "#451a03";
    swordContext.fillRect(enemy.x + 8, enemy.y - 10, enemy.width - 16, 14);
    swordContext.strokeStyle = "#94a3b8";
    swordContext.lineWidth = 7;
    swordContext.beginPath();
    swordContext.moveTo(enemy.x + enemy.width / 2, enemy.y + 20);
    swordContext.lineTo(enemy.x + enemy.width / 2 - enemy.direction * 48, enemy.y + 20);
    swordContext.stroke();

    if (swordAttacking) {
      const attackLeft = swordFacing > 0
        ? swordPlayer.x + swordPlayer.width / 2
        : swordPlayer.x + swordPlayer.width / 2 - 90;
      const attackRight = swordFacing > 0
        ? swordPlayer.x + swordPlayer.width / 2 + 90
        : swordPlayer.x + swordPlayer.width / 2;
      if (
        enemy.x + enemy.width > attackLeft &&
        enemy.x < attackRight &&
        enemy.y + enemy.height > swordPlayer.y &&
        enemy.y < swordPlayer.y + swordPlayer.height
      ) {
        swordEnemies.splice(i, 1);
        swordScore += 1;
        swordKills += 1;
        swordScoreElement.textContent = String(swordScore);
        swordKillsElement.textContent = String(swordKills);
      }
    } else if (
      enemy.x < swordPlayer.x + swordPlayer.width &&
      enemy.x + enemy.width > swordPlayer.x &&
      enemy.y < swordPlayer.y + swordPlayer.height &&
      enemy.y + enemy.height > swordPlayer.y
    ) {
      swordEnemies.splice(i, 1);
      swordLives -= 1;
      swordLivesElement.textContent = String(swordLives);
      if (swordLives <= 0) {
        endSwordGame();
        return;
      }
    }
  }

  swordFrame = requestAnimationFrame(drawSword);
}

function startSwordGame() {
  resetSword();
  swordStartCard.hidden = true;
  swordEndCard.hidden = true;
  swordExitButton.hidden = false;
  swordControls.hidden = false;
  swordActive = true;
  swordFrame = requestAnimationFrame(drawSword);
  startMusic();
}

function endSwordGame() {
  swordActive = false;
  cancelAnimationFrame(swordFrame);
  swordControls.hidden = true;
  swordResult.textContent = String(swordScore);
  swordEndCard.hidden = false;
  stopMusic();
}

function stopSwordGame() {
  swordActive = false;
  cancelAnimationFrame(swordFrame);
  if (swordControls) swordControls.hidden = true;
  if (swordStartCard) {
    swordStartCard.hidden = false;
    swordEndCard.hidden = true;
    swordExitButton.hidden = true;
  }
}

swordStartButton.addEventListener("click", startSwordGame);
swordRestartButton.addEventListener("click", startSwordGame);
swordExitButton.addEventListener("click", () => {
  stopSwordGame();
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
swordGameButton.addEventListener("click", () => {
  stopMusic();
  stopSwordGame();
  showOnlyGame(swordGame, swordGameButton);
  sizeCanvas(swordCanvas, swordContext);
  startMusic();
});

document.querySelectorAll("[data-sword-key]").forEach((button) => {
  const key = button.dataset.swordKey;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    swordKeys[key] = true;
  });
  button.addEventListener("pointerup", () => { swordKeys[key] = false; });
  button.addEventListener("pointerleave", () => { swordKeys[key] = false; });
});
window.addEventListener("keydown", (event) => {
  if (!swordGame.hidden && swordActive && ["ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
    swordKeys[event.key] = true;
  }
});
window.addEventListener("keyup", (event) => {
  swordKeys[event.key] = false;
});

// Nie chlap
const monsterCanvas = document.getElementById("monsterCanvas");
const monsterContext = monsterCanvas.getContext("2d");
const monsterStartCard = document.getElementById("monsterStartCard");
const monsterStartButton = document.getElementById("monsterStartButton");
const monsterEndCard = document.getElementById("monsterEndCard");
const monsterRestartButton = document.getElementById("monsterRestartButton");
const monsterExitButton = document.getElementById("monsterExitButton");
const monsterControls = document.getElementById("monsterControls");
const monsterScoreElement = document.getElementById("monsterScore");
const monsterStatusElement = document.getElementById("monsterStatus");
const monsterBestElement = document.getElementById("monsterBest");
const monsterResult = document.getElementById("monsterResult");

let monsterActive = false;
let monsterFrame = null;
let monsterKeys = {};
let monsterPlayer = null;
let monsterEnemy = null;
let monsterStartedAt = 0;
let monsterBest = getSavedNumber("monsterBest");
monsterBestElement.textContent = `${monsterBest} s`;

function resetMonster() {
  const rect = sizeCanvas(monsterCanvas, monsterContext);
  monsterPlayer = {
    x: rect.width / 2 - 24,
    y: rect.height / 2 - 24,
    width: 48,
    height: 48
  };
  monsterEnemy = {
    x: 40,
    y: 40,
    width: 62,
    height: 62,
    speed: 1.25
  };
  monsterKeys = {};
  monsterStartedAt = performance.now();
  monsterScoreElement.textContent = "0 s";
  monsterStatusElement.textContent = "Śpi";
}

function drawMonster() {
  if (!monsterActive) return;
  const rect = monsterCanvas.getBoundingClientRect();
  monsterContext.clearRect(0, 0, rect.width, rect.height);

  monsterContext.fillStyle = "#1e293b";
  monsterContext.fillRect(0, 0, rect.width, rect.height);
  monsterContext.strokeStyle = "#334155";
  monsterContext.lineWidth = 2;
  for (let x = 0; x < rect.width; x += 50) monsterContext.strokeRect(x, 0, 50, rect.height);
  for (let y = 0; y < rect.height; y += 50) monsterContext.strokeRect(0, y, rect.width, 50);

  if (monsterKeys.ArrowLeft) monsterPlayer.x -= 5;
  if (monsterKeys.ArrowRight) monsterPlayer.x += 5;
  if (monsterKeys.ArrowUp) monsterPlayer.y -= 5;
  if (monsterKeys.ArrowDown) monsterPlayer.y += 5;
  monsterPlayer.x = Math.max(8, Math.min(rect.width - monsterPlayer.width - 8, monsterPlayer.x));
  monsterPlayer.y = Math.max(8, Math.min(rect.height - monsterPlayer.height - 8, monsterPlayer.y));

  const dx = monsterPlayer.x - monsterEnemy.x;
  const dy = monsterPlayer.y - monsterEnemy.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const seconds = (performance.now() - monsterStartedAt) / 1000;
  monsterEnemy.speed = 1.25 + seconds * 0.025;
  monsterEnemy.x += (dx / distance) * monsterEnemy.speed;
  monsterEnemy.y += (dy / distance) * monsterEnemy.speed;

  if (seconds > 3) monsterStatusElement.textContent = "Goni";
  if (seconds > 10) monsterStatusElement.textContent = "Wściekły";
  monsterScoreElement.textContent = `${Math.floor(seconds)} s`;

  monsterContext.fillStyle = "#22c55e";
  monsterContext.beginPath();
  monsterContext.arc(
    monsterPlayer.x + monsterPlayer.width / 2,
    monsterPlayer.y + monsterPlayer.height / 2,
    24,
    0,
    Math.PI * 2
  );
  monsterContext.fill();
  monsterContext.fillStyle = "#0f172a";
  monsterContext.fillRect(monsterPlayer.x + 12, monsterPlayer.y + 14, 7, 7);
  monsterContext.fillRect(monsterPlayer.x + 29, monsterPlayer.y + 14, 7, 7);

  monsterContext.fillStyle = "#ef4444";
  monsterContext.beginPath();
  monsterContext.arc(
    monsterEnemy.x + monsterEnemy.width / 2,
    monsterEnemy.y + monsterEnemy.height / 2,
    monsterEnemy.width / 2,
    0,
    Math.PI * 2
  );
  monsterContext.fill();
  monsterContext.fillStyle = "#fef2f2";
  monsterContext.fillRect(monsterEnemy.x + 14, monsterEnemy.y + 18, 10, 10);
  monsterContext.fillRect(monsterEnemy.x + 38, monsterEnemy.y + 18, 10, 10);
  monsterContext.fillStyle = "#450a0a";
  monsterContext.fillRect(monsterEnemy.x + 18, monsterEnemy.y + 42, 26, 8);

  if (
    monsterPlayer.x < monsterEnemy.x + monsterEnemy.width &&
    monsterPlayer.x + monsterPlayer.width > monsterEnemy.x &&
    monsterPlayer.y < monsterEnemy.y + monsterEnemy.height &&
    monsterPlayer.y + monsterPlayer.height > monsterEnemy.y
  ) {
    endMonsterGame();
    return;
  }

  monsterFrame = requestAnimationFrame(drawMonster);
}

function startMonsterGame() {
  resetMonster();
  monsterStartCard.hidden = true;
  monsterEndCard.hidden = true;
  monsterExitButton.hidden = false;
  monsterControls.hidden = false;
  monsterActive = true;
  monsterFrame = requestAnimationFrame(drawMonster);
  startMusic();
}

function endMonsterGame() {
  monsterActive = false;
  cancelAnimationFrame(monsterFrame);
  monsterControls.hidden = true;
  const result = Math.floor((performance.now() - monsterStartedAt) / 1000);
  if (result > monsterBest) {
    monsterBest = result;
    setSavedNumber("monsterBest", monsterBest);
  }
  monsterBestElement.textContent = `${monsterBest} s`;
  monsterResult.textContent = `${result} s`;
  monsterEndCard.hidden = false;
  stopMusic();
}

function stopMonsterGame() {
  monsterActive = false;
  cancelAnimationFrame(monsterFrame);
  if (monsterControls) monsterControls.hidden = true;
  if (monsterStartCard) {
    monsterStartCard.hidden = false;
    monsterEndCard.hidden = true;
    monsterExitButton.hidden = true;
  }
}

monsterStartButton.addEventListener("click", startMonsterGame);
monsterRestartButton.addEventListener("click", startMonsterGame);
monsterExitButton.addEventListener("click", () => {
  stopMonsterGame();
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
monsterGameButton.addEventListener("click", () => {
  stopMusic();
  stopMonsterGame();
  showOnlyGame(monsterGame, monsterGameButton);
  sizeCanvas(monsterCanvas, monsterContext);
  startMusic();
});

document.querySelectorAll("[data-monster-key]").forEach((button) => {
  const key = button.dataset.monsterKey;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    monsterKeys[key] = true;
  });
  button.addEventListener("pointerup", () => { monsterKeys[key] = false; });
  button.addEventListener("pointerleave", () => { monsterKeys[key] = false; });
});
window.addEventListener("keydown", (event) => {
  if (!monsterGame.hidden && monsterActive && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
    event.preventDefault();
    monsterKeys[event.key] = true;
  }
});
window.addEventListener("keyup", (event) => {
  monsterKeys[event.key] = false;
});

// Labirynt pierwszoosobowy
const mazeCanvas = document.getElementById("mazeCanvas");
const mazeContext = mazeCanvas.getContext("2d");
const mazeStartCard = document.getElementById("mazeStartCard");
const mazeStartButton = document.getElementById("mazeStartButton");
const mazeEndCard = document.getElementById("mazeEndCard");
const mazeRestartButton = document.getElementById("mazeRestartButton");
const mazeExitButton = document.getElementById("mazeExitButton");
const mazeControls = document.getElementById("mazeControls");
const mazeTimeElement = document.getElementById("mazeTime");
const mazeBestElement = document.getElementById("mazeBest");
const mazeResult = document.getElementById("mazeResult");
const mazeLevelElement = document.getElementById("mazeLevel");

const mazeMaps = [
  [
    "111111111",
    "100000001",
    "101111101",
    "101000001",
    "101011101",
    "100010001",
    "101110201",
    "100000001",
    "111111111"
  ],
  [
    "111111111",
    "100000001",
    "101111101",
    "101000101",
    "101010101",
    "101000101",
    "101111102",
    "100000001",
    "111111111"
  ],
  [
    "11111111111",
    "10000000101",
    "10111110101",
    "10100000001",
    "10101111111",
    "10001000001",
    "11101011101",
    "10001000101",
    "10111110101",
    "10000000201",
    "11111111111"
  ],
  [
    "11111111111",
    "10000000001",
    "10111111001",
    "10100001001",
    "10101001001",
    "10101000001",
    "10101111101",
    "10000000101",
    "11111110001",
    "10000000201",
    "11111111111"
  ],
  [
    "111111111111",
    "100000000001",
    "101111111101",
    "100000010001",
    "111101010111",
    "100001010001",
    "101111010101",
    "101000000101",
    "101011111101",
    "100000000201",
    "111111111111"
  ],
  [
    "111111111111",
    "100000100001",
    "101110101101",
    "101010001101",
    "101011111101",
    "100000001001",
    "111111101101",
    "100000001001",
    "101111111101",
    "100000002001",
    "111111111111"
  ],
  [
    "1111111111111",
    "1000000000001",
    "1011110111101",
    "1010000100001",
    "1010111101101",
    "1010000000101",
    "1011101110101",
    "1000101000101",
    "1110101011101",
    "1000001000001",
    "1011111011101",
    "1000000020001",
    "1111111111111"
  ],
  [
    "1111111111111",
    "1000001000001",
    "1011101011101",
    "1010101000101",
    "1010101110101",
    "1010000010101",
    "1011111010101",
    "1000001010101",
    "1111101010101",
    "1000001000101",
    "1011111110101",
    "1000000000201",
    "1111111111111"
  ],
  [
    "11111111111111",
    "10000000000001",
    "10111101111101",
    "10100101000001",
    "10110101011101",
    "10010101010001",
    "11110101010101",
    "10000101010101",
    "10111101010101",
    "10000001000101",
    "10111111110101",
    "10000000000201",
    "11111111111111"
  ],
  [
    "11111111111111",
    "10000010000001",
    "10111010111101",
    "10101010000101",
    "10101011110101",
    "10101000000101",
    "10101111111001",
    "10100000001001",
    "10111101111001",
    "10000101000001",
    "10110101111101",
    "10000010000001",
    "11111010111101",
    "10000010000001",
    "10111111111101",
    "10000000000201",
    "11111111111111"
  ]
];

let mazeActive = false;
let mazeFrame = null;
let mazeKeys = {};
let mazeLevel = 1;
let mazePlayer = { x: 1.5, y: 1.5, angle: 0 };
let mazeStartedAt = 0;
let mazeBest = getSavedNumber("mazeBest");
if (mazeBest > 0) mazeBestElement.textContent = formatMazeTime(mazeBest);

function formatMazeTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

function mazeIsWall(x, y) {
  const mapX = Math.floor(x);
  const mapY = Math.floor(y);
  const currentMap = mazeMaps[mazeLevel - 1];
  if (mapY < 0 || mapY >= currentMap.length || mapX < 0 || mapX >= currentMap[0].length) return true;
  return currentMap[mapY][mapX] === "1";
}

function mazeIsExit(x, y) {
  const mapX = Math.floor(x);
  const mapY = Math.floor(y);
  return mazeMaps[mazeLevel - 1][mapY]?.[mapX] === "2";
}

function drawMaze() {
  if (!mazeActive) return;
  const rect = sizeCanvas(mazeCanvas, mazeContext);
  const width = rect.width;
  const height = rect.height;
  const currentMap = mazeMaps[mazeLevel - 1];
  const cellSize = Math.floor(Math.min(width / currentMap[0].length, height / currentMap.length));
  const offsetX = (width - cellSize * currentMap[0].length) / 2;
  const offsetY = (height - cellSize * currentMap.length) / 2;
  mazeContext.fillStyle = "#020617";
  mazeContext.fillRect(0, 0, width, height);

  if (mazeKeys.ArrowLeft) {
    if (!mazeIsWall(mazePlayer.x - 0.08, mazePlayer.y)) mazePlayer.x -= 0.08;
  }
  if (mazeKeys.ArrowRight) {
    if (!mazeIsWall(mazePlayer.x + 0.08, mazePlayer.y)) mazePlayer.x += 0.08;
  }
  if (mazeKeys.ArrowUp) {
    if (!mazeIsWall(mazePlayer.x, mazePlayer.y - 0.08)) mazePlayer.y -= 0.08;
  }
  if (mazeKeys.ArrowDown) {
    if (!mazeIsWall(mazePlayer.x, mazePlayer.y + 0.08)) mazePlayer.y += 0.08;
  }

  if (mazeIsExit(mazePlayer.x, mazePlayer.y)) {
    endMazeGame();
    return;
  }

  currentMap.forEach((row, mapY) => {
    [...row].forEach((cell, mapX) => {
      if (cell === "1") mazeContext.fillStyle = "#64748b";
      else if (cell === "2") mazeContext.fillStyle = "#22c55e";
      else mazeContext.fillStyle = "#cbd5e1";
      mazeContext.fillRect(
        offsetX + mapX * cellSize,
        offsetY + mapY * cellSize,
        cellSize - 1,
        cellSize - 1
      );
    });
  });

  mazeContext.fillStyle = "#facc15";
  mazeContext.beginPath();
  mazeContext.arc(
    offsetX + mazePlayer.x * cellSize,
    offsetY + mazePlayer.y * cellSize,
    Math.max(6, cellSize * 0.28),
    0,
    Math.PI * 2
  );
  mazeContext.fill();

  const elapsed = Math.floor((performance.now() - mazeStartedAt) / 1000);
  mazeTimeElement.textContent = formatMazeTime(elapsed);
  mazeFrame = requestAnimationFrame(drawMaze);
}

function startMazeGame() {
  mazeLevel = 1;
  mazePlayer = { x: 1.5, y: 1.5, angle: 0 };
  mazeKeys = {};
  mazeStartedAt = performance.now();
  mazeTimeElement.textContent = "00:00";
  mazeLevelElement.textContent = "Poziom 1/10";
  mazeStartCard.hidden = true;
  mazeEndCard.hidden = true;
  mazeExitButton.hidden = false;
  mazeControls.hidden = false;
  mazeActive = true;
  startMusic();
  mazeFrame = requestAnimationFrame(drawMaze);
}

function endMazeGame() {
  if (mazeLevel < mazeMaps.length) {
    mazeLevel += 1;
    mazeLevelElement.textContent = `Poziom ${mazeLevel}/10`;
    mazePlayer = { x: 1.5, y: 1.5, angle: 0 };
    mazeKeys = {};
    return;
  }
  mazeActive = false;
  cancelAnimationFrame(mazeFrame);
  mazeControls.hidden = true;
  const elapsed = Math.floor((performance.now() - mazeStartedAt) / 1000);
  if (!mazeBest || elapsed < mazeBest) {
    mazeBest = elapsed;
    setSavedNumber("mazeBest", mazeBest);
  }
  mazeBestElement.textContent = formatMazeTime(mazeBest);
  mazeResult.textContent = formatMazeTime(elapsed);
  mazeEndCard.hidden = false;
  stopMusic();
}

function stopMazeGame() {
  mazeActive = false;
  cancelAnimationFrame(mazeFrame);
  if (mazeControls) mazeControls.hidden = true;
  if (mazeStartCard) {
    mazeStartCard.hidden = false;
    mazeEndCard.hidden = true;
    mazeExitButton.hidden = true;
  }
}

mazeStartButton.addEventListener("click", startMazeGame);
mazeRestartButton.addEventListener("click", startMazeGame);
mazeExitButton.addEventListener("click", () => {
  stopMazeGame();
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  startMusic();
});
mazeGameButton.addEventListener("click", () => {
  stopMusic();
  stopMazeGame();
  showOnlyGame(mazeGame, mazeGameButton);
  sizeCanvas(mazeCanvas, mazeContext);
  startMusic();
});

document.querySelectorAll("[data-maze-key]").forEach((button) => {
  const key = button.dataset.mazeKey;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    mazeKeys[key] = true;
  });
  button.addEventListener("pointerup", () => { mazeKeys[key] = false; });
  button.addEventListener("pointerleave", () => { mazeKeys[key] = false; });
});
window.addEventListener("keydown", (event) => {
  if (!mazeGame.hidden && mazeActive && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
    event.preventDefault();
    mazeKeys[event.key] = true;
  }
});
window.addEventListener("keyup", (event) => {
  mazeKeys[event.key] = false;
});

const youtubeUrl = document.getElementById("youtubeUrl");
const youtubePlay = document.getElementById("youtubePlay");
const youtubeFrameWrap = document.getElementById("youtubeFrameWrap");
const youtubeFrame = document.getElementById("youtubeFrame");
const youtubeWatchLink = document.getElementById("youtubeWatchLink");

function getYouTubeVideoId(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      return parsed.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

youtubePlay.addEventListener("click", () => {
  const videoId = getYouTubeVideoId(youtubeUrl.value.trim());
  if (!videoId) {
    youtubeUrl.setCustomValidity("Wklej poprawny link filmu YouTube.");
    youtubeUrl.reportValidity();
    return;
  }
  youtubeUrl.setCustomValidity("");
  youtubeFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1`;
  youtubeWatchLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  youtubeWatchLink.hidden = false;
  youtubeFrameWrap.hidden = false;
});

youtubeUrl.addEventListener("input", () => {
  youtubeUrl.setCustomValidity("");
});

document.querySelectorAll(".yt-video-card").forEach((card) => {
  card.addEventListener("click", () => {
    const videoId = card.dataset.videoId;
    youtubeFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1`;
    youtubeWatchLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    youtubeWatchLink.hidden = false;
    youtubeFrameWrap.hidden = false;
    youtubeFrameWrap.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const youtubeExitButton = document.getElementById("youtubeExitButton");

youtubeGameButton.addEventListener("click", () => {
  stopMusic();
  window.open("https://www.youtube.com/", "_blank", "noopener,noreferrer");
  showOnlyGame(catGame, catGameButton);
  startMusic();
});

youtubeExitButton.addEventListener("click", () => {
  stopMusic();
  showOnlyGame(catGame, catGameButton);
  youtubeExitButton.hidden = true;
  startMusic();
});

startMusic();
