let gameArea = document.getElementById('gameArea');
let target = document.getElementById('target');
let startButton = document.getElementById('startButton');
let startScreen = document.getElementById('startScreen');
let activeMiniGameCleanup = null;

const initialGameAreaHTML = gameArea.innerHTML;

const GAME_SECONDS = 120;
let score = 0;
let timeLeft = GAME_SECONDS;
let gameRunning = false;
let timerId = null;
let dodgeId = null;

const initialScreenHTML = startScreen.innerHTML;

let bestScore = Number(localStorage.getItem('zlapPrzyciskBest')) || 0;
let isNewRecord = false;
bestScoreDisplay.textContent = bestScore;

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

function moveTarget() {
    if (!gameRunning) return;

    const padding = 45;
    const rect = gameArea.getBoundingClientRect();
    const size = target.offsetWidth;
    const availableWidth = Math.max(0, rect.width - size - padding * 2);
    const availableHeight = Math.max(0, rect.height - size - padding * 2);

    const x = padding + Math.random() * availableWidth;
    const y = padding + Math.random() * availableHeight;

    target.style.left = `${x + size / 2}px`;
    target.style.top = `${y + size / 2}px`;
}

function updateDifficulty() {
    const elapsed = GAME_SECONDS - timeLeft;
    const progress = elapsed / GAME_SECONDS;

    const size = Math.max(38, 105 - progress * 67);
    target.style.width = `${size}px`;
    target.style.height = `${size}px`;

    clearInterval(dodgeId);
    const dodgeDelay = Math.max(150, 720 - progress * 570);
    dodgeId = setInterval(moveTarget, dodgeDelay);
}

function startGame() {
    score = 0;
    timeLeft = GAME_SECONDS;
    isNewRecord = false;
    gameRunning = true;
    scoreDisplay.textContent = '0';
    timerDisplay.textContent = '2:00';
    startScreen.style.display = 'none';
    target.style.display = 'block';
    target.style.width = '105px';
    target.style.height = '105px';
    moveTarget();
    updateDifficulty();

    timerId = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = formatTime(timeLeft);

        if (timeLeft <= 30) {
            timerDisplay.style.color = '#ff5a50';
        } else {
            timerDisplay.style.color = '';
        }

        updateDifficulty();

        if (timeLeft <= 0) endGame();
    }, 1000);
}

function endGame() {
    gameRunning = false;
    clearInterval(timerId);
    clearInterval(dodgeId);
    target.style.display = 'none';

    if (score > bestScore) {
        bestScore = score;
        isNewRecord = true;
        localStorage.setItem('zlapPrzyciskBest', bestScore);
        bestScoreDisplay.textContent = bestScore;
    }

    startScreen.innerHTML = `
        <div class="overlay-card">
            <span class="badge">${isNewRecord ? 'NOWY REKORD!' : 'KONIEC CZASU'}</span>
            <h2>${score} punktów</h2>
            <p>Najlepszy wynik: <strong>${bestScore}</strong></p>
            <p>${score >= 35 ? 'Wow, masz niezwykłe refleksy!' : score >= 20 ? 'Całkiem dobrze – spróbuj pobić wynik!' : 'To było trudne, ale możesz spróbować jeszcze raz!'}</p>
            <button id="restartButton" class="start-button">JESZCZE RAZ</button>
        </div>
    `;
    startScreen.style.display = 'grid';
    document.getElementById('restartButton').addEventListener('click', resetGame);
}

function bindTargetClick() {
    target.addEventListener('click', () => {
        if (!gameRunning) return;

        score++;
        scoreDisplay.textContent = score;
        scoreDisplay.classList.remove('score-pop');
        void scoreDisplay.offsetWidth;
        scoreDisplay.classList.add('score-pop');

        target.classList.remove('pulse');
        void target.offsetWidth;
        target.classList.add('pulse');
        moveTarget();
    });
}

function resetGame() {
    if (activeMiniGameCleanup) {
        activeMiniGameCleanup();
        activeMiniGameCleanup = null;
    }

    gameRunning = false;
    clearInterval(timerId);
    clearInterval(dodgeId);

    score = 0;
    timeLeft = GAME_SECONDS;
    scoreDisplay.textContent = '0';
    timerDisplay.textContent = '2:00';
    timerDisplay.style.color = '';

    gameArea.innerHTML = initialGameAreaHTML;
    startScreen = document.getElementById('startScreen');
    target = document.getElementById('target');
    startButton = document.getElementById('startButton');

    startScreen.innerHTML = initialScreenHTML;
    startScreen.style.display = 'grid';
    target.style.display = 'none';
    target.style.width = '105px';
    target.style.height = '105px';

    document.querySelector('.title-block h1').textContent = 'Złap przycisk';
    document.querySelector('.title-block p').textContent = 'TRYB EKSTREMALNY';
    document.querySelectorAll('.game-card').forEach((card) => {
        card.classList.toggle('active-game', card.dataset.mode === 'catch');
    });

    closeGamesPanel();
    startButton.addEventListener('click', startGame);
    bindTargetClick();
}

function openGamesPanel() {
    gamesPanel.classList.add('open');
    gamesPanel.setAttribute('aria-hidden', 'false');
    gamesTab.setAttribute('aria-expanded', 'true');
}

function closeGamesPanel() {
    gamesPanel.classList.remove('open');
    gamesPanel.setAttribute('aria-hidden', 'true');
    gamesTab.setAttribute('aria-expanded', 'false');
}

gamesTab.addEventListener('click', () => {
    gamesPanel.classList.contains('open') ? closeGamesPanel() : openGamesPanel();
});
closeGames.addEventListener('click', closeGamesPanel);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeGamesPanel();
});

document.querySelectorAll('[data-game]').forEach((card) => {
    const name = card.dataset.game;
    card.addEventListener('click', () => {
        if (card.dataset.mode === 'catch') backToArcade();
        if (card.dataset.mode === 'reaction') startReactionGame();
        if (card.dataset.mode === 'memory') startMemoryGame();
        if (card.dataset.mode === 'ttt') startTicTacToe();
        if (card.dataset.mode === 'snake') startSnakeGame();
    });
});

function prepareMiniGame(title) {
    resetGame();
    closeGamesPanel();
    document.querySelector('.title-block h1').textContent = title;
    document.querySelector('.title-block p').textContent = 'MINIGRA';
    document.querySelectorAll('.game-card').forEach((card) => card.classList.remove('active-game'));
    document.querySelectorAll('.game-card').forEach((card) => {
        if (card.dataset.game === title) card.classList.add('active-game');
    });
}

function backToArcade() {
    location.reload();
}

function startReactionGame() {
    prepareMiniGame('Test refleksu');
    let round = 0;
    let startedAt = 0;
    let waiting = false;
    let timeoutId = null;
    const results = [];
    activeMiniGameCleanup = () => clearTimeout(timeoutId);

    gameArea.innerHTML = `
        <div class="mini-game reaction-game">
            <button id="reactionBack" class="back-button" type="button">← Powrót</button>
            <div class="mini-title"><span>Runda 1/5</span><h2>Czekaj na zielony!</h2></div>
            <button id="reactionButton" class="reaction-button waiting">CZEKAJ</button>
            <p id="reactionStatus">Nie klikaj za wcześnie!</p>
        </div>
    `;

    const button = document.getElementById('reactionButton');
    const status = document.getElementById('reactionStatus');
    const title = gameArea.querySelector('.mini-title span');

    function beginRound() {
        if (round >= 5) {
            const average = Math.round(results.reduce((sum, value) => sum + value, 0) / results.length);
            button.className = 'reaction-button finished';
            button.textContent = 'WYNIK GOTOWY';
            status.innerHTML = `Średni czas: <strong>${average} ms</strong>`;
            title.textContent = 'Wynik końcowy';
            return;
        }
        waiting = true;
        button.className = 'reaction-button waiting';
        button.textContent = 'CZEKAJ';
        title.textContent = `Runda ${round + 1}/5`;
        status.textContent = 'Nie klikaj za wcześnie!';
        timeoutId = setTimeout(() => {
            waiting = false;
            startedAt = performance.now();
            button.className = 'reaction-button ready';
            button.textContent = 'KLIKNIJ!';
        }, 1200 + Math.random() * 2800);
    }

    button.addEventListener('click', () => {
        if (waiting) {
            clearTimeout(timeoutId);
            status.textContent = 'Za wcześnie! Spróbuj ponownie.';
            button.className = 'reaction-button waiting';
            button.textContent = 'PONÓW';
            waiting = false;
            timeoutId = setTimeout(beginRound, 700);
            return;
        }
        if (startedAt) {
            const result = Math.round(performance.now() - startedAt);
            results.push(result);
            round++;
            startedAt = 0;
            status.innerHTML = `Twój czas: <strong>${result} ms</strong>`;
            setTimeout(beginRound, 800);
        }
    });

    document.getElementById('reactionBack').addEventListener('click', backToArcade);
    beginRound();
}

function startMemoryGame() {
    prepareMiniGame('Memory');
    const symbols = ['🍓', '🚀', '⭐', '🎸', '🐼', '🔥', '🌈', '🎮'];
    const cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
    let openCards = [];
    let matched = 0;
    let moves = 0;

    gameArea.innerHTML = `
        <div class="mini-game memory-game">
            <button id="memoryBack" class="back-button" type="button">← Powrót</button>
            <div class="memory-header"><div><span>RUCHY</span><strong id="moves">0</strong></div><h2>Memory</h2></div>
            <div id="memoryBoard" class="memory-board"></div>
        </div>
    `;

    const board = document.getElementById('memoryBoard');
    cards.forEach((symbol) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'memory-card';
        card.dataset.symbol = symbol;
        card.innerHTML = '<span>?</span>';
        card.addEventListener('click', () => {
            if (card.classList.contains('flipped') || openCards.length === 2) return;
            card.classList.add('flipped');
            card.innerHTML = `<span>${symbol}</span>`;
            openCards.push(card);

            if (openCards.length === 2) {
                moves++;
                document.getElementById('moves').textContent = moves;
                if (openCards[0].dataset.symbol === openCards[1].dataset.symbol) {
                    openCards.forEach((item) => item.classList.add('matched'));
                    openCards = [];
                    matched += 2;
                    if (matched === cards.length) {
                        setTimeout(() => {
                            board.innerHTML = `<div class="win-message"><h2>Wygrałeś!</h2><p>Ułożyłeś wszystkie pary w ${moves} ruchach.</p><button id="memoryAgain" class="start-button">POWRÓT</button></div>`;
                            document.getElementById('memoryAgain').addEventListener('click', backToArcade);
                        }, 350);
                    }
                } else {
                    const pair = [...openCards];
                    openCards = [];
                    setTimeout(() => pair.forEach((item) => {
                        item.classList.remove('flipped');
                        item.innerHTML = '<span>?</span>';
                    }), 700);
                }
            }
        });
        board.appendChild(card);
    });

    document.getElementById('memoryBack').addEventListener('click', backToArcade);
}

function startTicTacToe() {
    prepareMiniGame('Kółko i krzyżyk');
    let board = ['', '', '', '', '', '', '', '', ''];
    let playerTurn = true;

    gameArea.innerHTML = `
        <div class="mini-game ttt-game">
            <button id="tttBack" class="back-button" type="button">← Powrót</button>
            <h2 id="tttStatus">Twój ruch: O</h2>
            <div id="tttBoard" class="ttt-board"></div>
            <button id="tttReset" class="start-button small-button" type="button">RESETUJ</button>
        </div>
    `;

    const boardElement = document.getElementById('tttBoard');
    const status = document.getElementById('tttStatus');

    function winner(state) {
        const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (const [a,b,c] of lines) if (state[a] && state[a] === state[b] && state[a] === state[c]) return state[a];
        return null;
    }

    function finishCheck() {
        const win = winner(board);
        if (win) {
            status.textContent = win === 'O' ? 'Wygrałeś!' : 'Komputer wygrał!';
            playerTurn = false;
        } else if (board.every(Boolean)) {
            status.textContent = 'Remis!';
            playerTurn = false;
        }
    }

    function computerMove() {
        if (winner(board) || board.every(Boolean)) return;
        const empty = board.map((value, index) => value ? null : index).filter((value) => value !== null);
        board[empty[Math.floor(Math.random() * empty.length)]] = 'X';
        playerTurn = true;
        render();
        finishCheck();
    }

    function render() {
        boardElement.innerHTML = '';
        board.forEach((value, index) => {
            const cell = document.createElement('button');
            cell.type = 'button';
            cell.className = 'ttt-cell';
            cell.textContent = value;
            cell.disabled = Boolean(value) || !playerTurn;
            cell.addEventListener('click', () => {
                if (!playerTurn || board[index]) return;
                board[index] = 'O';
                playerTurn = false;
                render();
                finishCheck();
                if (!winner(board) && !board.every(Boolean)) {
                    status.textContent = 'Ruch komputera...';
                    setTimeout(computerMove, 450);
                }
            });
            boardElement.appendChild(cell);
        });
    }

    document.getElementById('tttReset').addEventListener('click', () => {
        board = ['', '', '', '', '', '', '', '', ''];
        playerTurn = true;
        status.textContent = 'Twój ruch: O';
        render();
    });
    document.getElementById('tttBack').addEventListener('click', backToArcade);
    render();
}

function startSnakeGame() {
    prepareMiniGame('Wąż');

    const size = 15;
    let snake = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
    let direction = { x: 1, y: 0 };
    let nextDirection = { x: 1, y: 0 };
    let food = { x: 11, y: 7 };
    let points = 0;
    let running = true;

    gameArea.innerHTML = `
        <div class="mini-game snake-game">
            <button id="snakeBack" class="back-button" type="button">← Powrót</button>
            <div class="snake-header">
                <h2>Wąż</h2>
                <div><span>PUNKTY</span><strong id="snakeScore">0</strong></div>
            </div>
            <div id="snakeBoard" class="snake-board" aria-label="Plansza gry Wąż"></div>
            <div class="snake-controls" aria-label="Sterowanie wężem">
                <button type="button" data-direction="up">▲</button>
                <button type="button" data-direction="left">◀</button>
                <button type="button" data-direction="down">▼</button>
                <button type="button" data-direction="right">▶</button>
            </div>
        </div>
    `;

    const board = document.getElementById('snakeBoard');
    const scoreDisplaySnake = document.getElementById('snakeScore');
    const cells = [];

    for (let i = 0; i < size * size; i++) {
        const cell = document.createElement('div');
        cell.className = 'snake-cell';
        board.appendChild(cell);
        cells.push(cell);
    }

    function spawnFood() {
        let position;
        do {
            position = {
                x: Math.floor(Math.random() * size),
                y: Math.floor(Math.random() * size)
            };
        } while (snake.some((part) => part.x === position.x && part.y === position.y));
        food = position;
    }

    function renderSnake() {
        cells.forEach((cell) => cell.className = 'snake-cell');
        snake.forEach((part, index) => {
            const cell = cells[part.y * size + part.x];
            cell.classList.add(index === 0 ? 'snake-head' : 'snake-body');
        });
        cells[food.y * size + food.x].classList.add('snake-food');
    }

    function endSnakeGame() {
        running = false;
        clearInterval(snakeInterval);
        document.removeEventListener('keydown', snakeKeyHandler);
        const head = snake[0];
        if (head.x >= 0 && head.x < size && head.y >= 0 && head.y < size) {
            cells[head.y * size + head.x].classList.add('snake-crash');
        }
        scoreDisplaySnake.parentElement.innerHTML = `<span>KONIEC</span><strong>${points}</strong>`;
    }

    function stepSnake() {
        if (!running) return;
        direction = nextDirection;
        const head = snake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        const hitWall = newHead.x < 0 || newHead.x >= size || newHead.y < 0 || newHead.y >= size;
        const hitSnake = snake.some((part) => part.x === newHead.x && part.y === newHead.y);
        if (hitWall || hitSnake) {
            endSnakeGame();
            return;
        }

        snake.unshift(newHead);
        if (newHead.x === food.x && newHead.y === food.y) {
            points++;
            scoreDisplaySnake.textContent = points;
            spawnFood();
        } else {
            snake.pop();
        }
        renderSnake();
    }

    function setDirection(name) {
        const directions = {
            up: { x: 0, y: -1 },
            down: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            right: { x: 1, y: 0 }
        };
        const candidate = directions[name];
        if (candidate.x + direction.x === 0 && candidate.y + direction.y === 0) return;
        nextDirection = candidate;
    }

    document.querySelectorAll('[data-direction]').forEach((button) => {
        button.addEventListener('click', () => setDirection(button.dataset.direction));
    });

    document.addEventListener('keydown', snakeKeyHandler);

    function snakeKeyHandler(event) {
        const keys = {
            ArrowUp: 'up',
            ArrowDown: 'down',
            ArrowLeft: 'left',
            ArrowRight: 'right',
            w: 'up',
            s: 'down',
            a: 'left',
            d: 'right'
        };
        if (keys[event.key]) {
            event.preventDefault();
            setDirection(keys[event.key]);
        }
    }

    document.getElementById('snakeBack').addEventListener('click', () => {
        clearInterval(snakeInterval);
        document.removeEventListener('keydown', snakeKeyHandler);
        backToArcade();
    });

    renderSnake();
    const snakeInterval = setInterval(stepSnake, 170);
    activeMiniGameCleanup = () => {
        clearInterval(snakeInterval);
        document.removeEventListener('keydown', snakeKeyHandler);
    };
}

startButton.addEventListener('click', startGame);
bindTargetClick();
