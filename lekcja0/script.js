var colors = [
    'rgba(255, 59, 48, 0.50)',
    'rgba(255, 149, 0, 0.50)',
    'rgba(255, 204, 0, 0.50)',
    'rgba(52, 199, 89, 0.50)',
    'rgba(0, 122, 255, 0.50)',
    'rgba(88, 86, 214, 0.50)',
    'rgba(175, 82, 222, 0.50)'
];

var canvas = document.querySelector('.art-canvas');
var soundButton = document.querySelector('.sound-control');
var exitButton = document.querySelector('.exit-button');
var menu = document.querySelector('.story-menu');
var pieces = [];
var sceneIndex = -1;
var startedAt = 0;
var narrationTimer = null;
var sceneTimer = null;
var storyTimer = null;
var storyRunning = false;

var storyLibrary = {
    dolina: [
        {
            words: 'Dawno temu nad spokojną doliną żyło siedem małych światów, każdy mieszkał w innym kolorze. Czerwony był odważny, pomarańczowy pełen marzeń, żółty przynosił ciepło, zielony znał tajemnice lasu, niebieski opowiadał o morzu, granatowy pilnował gwiazd, a fioletowy słuchał snów.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeCircle(i, 0.18 + i * 0.016); }
        },
        {
            words: 'Jednego dnia dolina pogrążyła się w ciemności. Czerwony ruszył pierwszy po światło. Dołączyły do niego pomarańczowy i żółty. Razem przeszli przez las i znaleźli małą zamkniętą szkatułkę.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeLine(i); }
        },
        {
            words: 'Zielony otworzył szkatułkę. Z wnętrza wypadła samotna kropla deszczu. Niebieski poznał ją od razu i poprowadził wszystkich w stronę góry. Granatowy wskazał drogę między gwiazdami, a fioletowy zapamiętał każde miejsce.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeCircle(i, 0.22); }
        },
        {
            words: 'Na szczycie kolory połączyły swoje światła. Czerwony i żółty stworzyły pomarańczowy blask. Niebieski i czerwony zmieniły się w fiolet. Żółty i niebieski przyniosły zielony, a wszystkie razem wystrzeliły w niebo.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeCluster(i); }
        },
        {
            words: 'Mrok odpłynął, a dolina znów rozbłysła życiem. Siedem kolorów nigdy już się nie rozdzieliło. Zrozumiały, że każde z nich jest potrzebne, a razem tworzą największe piękno.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeRainbow(i); }
        }
    ],
    las: [
        {
            words: 'W głębokim lesie rosło siedem tajemniczych drzew. Każde miało liście innego koloru i każdy kolor znał własną ścieżkę.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeForest(i); }
        },
        {
            words: 'Kiedy burza zerwała wszystkie gałęzie, kolory ruszyły szukać nasion. Czerwony prowadził, zielony rozpoznawał tropy, a żółty oświetlał drogę.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) {
                    var size = 120 + i * 8;
                    setPiece(i, 60 + i * 105, 0.62 * window.innerHeight - Math.sin(i) * 70, size, i % 2 ? 8 : 70, i * 12);
                }
            }
        },
        {
            words: 'Niebieski usłyszał lekkie bicie serca pod ziemią. Z pomocą fioletowego i granatowego odkryli ukryte nasiona, które nie chciały jeszcze budzić się do życia.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) {
                    var size = 150;
                    setPiece(i, window.innerWidth * 0.30 + (i % 3) * 150, window.innerHeight * 0.25 + Math.floor(i / 3) * 150, size, i % 3 === 0 ? 80 : 12, i * 20);
                }
            }
        },
        {
            words: 'Kolory zakryły nasiona własnym blaskiem i zaczęły krążyć wokół nich. Ich światła połączyły się, tworząc ciepłą tęczę, która rozpędziła chłód.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) placeMoon(i);
            }
        },
        {
            words: 'Następnego poranka las był zielony jak nigdy przedtem. Nowe drzewo miało siedem gałęzi i każdy kolor znalazł w nim swoje miejsce.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeForest(i); }
        }
    ],
    ksiaze: [
        {
            words: 'Na księżycu mieszkała mała dziewczynka imieniem Mira. Zbierala kolorowe promienie i układała z nich most prowadzący do domu.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeMoon(i); }
        },
        {
            words: 'Jednej nocy czerwony promień oderwał się od ziemi i popłynął w kosmos. Mira ruszyła za nim, a pozostałe kolory utworzyły jej drogę.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeCrystals(i); }
        },
        {
            words: 'Po drodze spotkała sennego lwa z gwiaździstego pyłu. Fioletowy kolor obudził jego marzenia, niebieski pokazał mapę, a granatowy zapalił latarnie.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) {
                    var angle = i * Math.PI * 2 / 7;
                    setPiece(i, window.innerWidth * 0.48 + Math.cos(angle) * 230 - 85, window.innerHeight * 0.48 + Math.sin(angle) * 145 - 85, 170, i % 2 ? 85 : 4, angle * 40);
                }
            }
        },
        {
            words: 'Razem dotarli do siedmiu księżycowych kolumn. Każda z nich zniknęła, kiedy barwy utworzyły wokół nich wspólną świetlną łódź.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) {
                    setPiece(i, window.innerWidth * 0.18 + i * 110, window.innerHeight * 0.62 - Math.sin(i * 0.9) * 120, 175, i === 3 ? 20 : 88, i * 10);
                }
            }
        },
        {
            words: 'Mira wróciła do domu przed świtem. Wokół księżyca zostawiła tęczę z siedmiu promieni, która przez wieczory przypominała wszystkim o wspólnej podróży.',
            draw: function () { for (var i = 0; i < pieces.length; i++) placeRainbow(i); }
        }
    ],
    emocje: [
        {
            words: 'Pewnego poranka wszystkie emocje obudziły się razem. Radość była jasna i lekka, smutek chciał zostać w ciszy, gniew płonął mocno, a strach ukrył się za spokojną przeszkodą.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) placeEmotionWave(i);
            }
        },
        {
            words: 'Radość próbowała poradzić gniewowi, ale gniew był zbyt silny i rozpraszał wszystkie kolory. Strach chciał uciekać, smutek zaczął zwalniać, a spokój przestał się odzywać.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) placeEmotionStorm(i);
            }
        },
        {
            words: 'Wtedy każdy uczuł, że nie musi być sam. Radość dotknęła smutku, gniew odczuł zmęczenie, a strach zrozumiał, że może poprosić o pomoc.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) placeEmotionHeart(i);
            }
        },
        {
            words: 'Emocje przestały się kłócić i zaczęły krążyć wokół siebie. Ich różne światła mieszały się, ale niczego nie trzeba było ukrywać ani zmieniać.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) placeCircle(i, 0.19 + i * 0.012);
            }
        },
        {
            words: 'Na końcu wszystkie uczucia stworzyły wspólny kształt serca. Każde miało swoją barwę i miejsce. Radość, smutek, gniew, strach i spokój były częścią tej samej historii.',
            draw: function () {
                for (var i = 0; i < pieces.length; i++) placeEmotionHeart(i);
            }
        }
    ]
};

var scenes = storyLibrary.dolina;

function setRainbowHeight() {
    var rainbow = document.querySelector('.rainbow');
    if (rainbow) rainbow.style.height = window.innerHeight + 'px';
}

function createArtwork() {
    canvas.textContent = '';
    pieces = [];

    for (var i = 0; i < 7; i++) {
        var square = document.createElement('span');
        square.className = 'art-square';
        square.style.background = colors[i];
        square.style.left = (window.innerWidth - 12) + 'px';
        square.style.top = (i * window.innerHeight / 7) + 'px';
        canvas.appendChild(square);
        pieces.push(square);
    }

    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            sceneIndex = -1;
        });
    });
}

function setPiece(index, left, top, size, radius, rotation) {
    var piece = pieces[index];
    piece.style.left = left + 'px';
    piece.style.top = top + 'px';
    piece.style.width = size + 'px';
    piece.style.height = size + 'px';
    piece.style.borderRadius = radius + 'px';
    piece.style.opacity = '0.50';
    piece.style.transform = 'rotate(' + rotation + 'deg)';
}

function placeCircle(index, radiusFactor) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var centerX = width * 0.48;
    var centerY = height * 0.48;
    var radius = Math.min(width, height) * radiusFactor;
    var angle = index * Math.PI * 2 / 7 - Math.PI / 2;
    var size = Math.min(210, width * 0.20, height * 0.28);

    setPiece(
        index,
        centerX + Math.cos(angle) * radius - size / 2,
        centerY + Math.sin(angle) * radius - size / 2,
        size,
        6,
        index * 11
    );
}

function placeLine(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var size = Math.min(170, width * 0.16, height * 0.24);

    setPiece(
        index,
        width * 0.16 + index * (width * 0.095),
        height * 0.50 - size / 2 + Math.sin(index * 0.8) * 55,
        size,
        10,
        index * 8
    );
}

function placeCluster(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var centerX = width * 0.48;
    var centerY = height * 0.48;
    var size = Math.min(200, width * 0.17, height * 0.25);
    var positions = [
        [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]
    ];

    setPiece(
        index,
        centerX + positions[index][0] * size * 0.70 - size / 2,
        centerY + positions[index][1] * size * 0.70 - size / 2,
        size,
        18,
        index * 15
    );
}

function placeRainbow(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var centerX = width * 0.48;
    var centerY = height * 0.58;
    var size = Math.min(180, width * 0.16, height * 0.23);
    var angle = Math.PI + index * Math.PI / 6;
    var radius = Math.min(width * 0.32, height * 0.36);

    setPiece(
        index,
        centerX + Math.cos(angle) * radius - size / 2,
        centerY + Math.sin(angle) * radius - size / 2,
        size,
        90,
        0
    );
}

function placeForest(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var size = Math.min(150, width * 0.14, height * 0.22);
    var centerX = width * 0.46;
    var ground = height * 0.72;

    setPiece(
        index,
        centerX - 290 + (index % 4) * 190,
        ground - size - Math.floor(index / 4) * 95,
        size,
        index % 2 === 0 ? 70 : 8,
        index * 7
    );
}

function placeMoon(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var size = Math.min(170, width * 0.16, height * 0.24);
    var centerX = width * 0.48;
    var centerY = height * 0.42;
    var angle = index * Math.PI * 2 / 7;
    var radius = Math.min(width * 0.28, height * 0.30);

    setPiece(
        index,
        centerX + Math.cos(angle) * radius - size / 2,
        centerY + Math.sin(angle) * radius - size / 2,
        size,
        index === 3 ? 90 : 28,
        angle * 57
    );
}

function placeCrystals(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var size = Math.min(180, width * 0.17, height * 0.25);
    var x = width * 0.18 + (index % 4) * width * 0.18;
    var y = height * 0.25 + Math.floor(index / 4) * height * 0.28;

    setPiece(
        index,
        x,
        y,
        size,
        2,
        index * 45
    );
}

function placeEmotionHeart(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var centerX = width * 0.48;
    var centerY = height * 0.46;
    var size = Math.min(150, width * 0.14, height * 0.20);
    var points = [
        [-1.1, -0.7], [1.1, -0.7], [-1.8, 0.1], [1.8, 0.1],
        [-1.1, 0.9], [1.1, 0.9], [0, 1.55]
    ];

    setPiece(
        index,
        centerX + points[index][0] * size - size / 2,
        centerY + points[index][1] * size - size / 2,
        size,
        index % 2 === 0 ? 70 : 18,
        index * 8
    );
}

function placeEmotionWave(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var size = Math.min(175, width * 0.16, height * 0.24);
    var angle = index * 0.9;

    setPiece(
        index,
        90 + index * (width - 180) / 6,
        height * 0.48 + Math.sin(angle) * height * 0.16 - size / 2,
        size,
        index % 3 === 0 ? 90 : 12,
        index * 14
    );
}

function placeEmotionStorm(index) {
    var width = window.innerWidth - 12;
    var height = window.innerHeight;
    var size = Math.min(170, width * 0.15, height * 0.22);
    var angle = index * Math.PI * 2 / 7;
    var radius = Math.min(width * 0.25, height * 0.28);

    setPiece(
        index,
        width * 0.48 + Math.cos(angle) * radius - size / 2,
        height * 0.48 + Math.sin(angle) * radius - size / 2,
        size,
        index % 2 === 0 ? 4 : 75,
        angle * 60
    );
}

function speak(words) {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    var utterance = new SpeechSynthesisUtterance(words);
    utterance.lang = 'pl-PL';
    utterance.rate = 1.22;
    utterance.pitch = 1.02;

    var spokenIndex = 0;
    utterance.onboundary = function (event) {
        if (event.name === 'word' || event.charIndex !== undefined) {
            spokenIndex++;

            for (var i = 0; i < pieces.length; i++) {
                var piece = pieces[i];
                var currentLeft = parseFloat(piece.style.left) || 0;
                var currentTop = parseFloat(piece.style.top) || 0;
                var wave = Math.sin(spokenIndex * 0.9 + i * 1.1);
                var lift = Math.cos(spokenIndex * 0.72 + i * 0.8);
                piece.style.transition = 'left 2600ms linear, top 2600ms linear, width 2600ms ease-in-out, height 2600ms ease-in-out, border-radius 2600ms ease-in-out, transform 2600ms ease-in-out';
                piece.style.left = (currentLeft + wave * 7) + 'px';
                piece.style.top = (currentTop + lift * 6) + 'px';
                piece.style.transform = 'rotate(' + (spokenIndex * 3 + i * 11) + 'deg)';
            }
        }
    };

    var voices = window.speechSynthesis.getVoices();
    var polishVoice = null;
    for (var i = 0; i < voices.length; i++) {
        if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('pl') === 0) {
            polishVoice = voices[i];
            break;
        }
    }
    if (polishVoice) utterance.voice = polishVoice;

    utterance.onend = function () {
        if (!storyRunning) return;
        if (startedAt && Date.now() - startedAt >= 120000) {
            stopStory();
            return;
        }

        playNextScene();
    };

    window.speechSynthesis.speak(utterance);
}

function playNextScene() {
    if (sceneIndex >= scenes.length - 1) {
        stopStory();
        return;
    }

    sceneIndex++;
    scenes[sceneIndex].draw();
    speak(scenes[sceneIndex].words);
}

function startStory() {
    if (sceneTimer) clearTimeout(sceneTimer);
    sceneTimer = null;
    if (storyTimer) clearTimeout(storyTimer);

    startedAt = Date.now();
    storyRunning = true;
    soundButton.classList.add('playing');

    if (sceneIndex === -1) {
        sceneIndex = 0;
        scenes[0].draw();
    }

    speak(scenes[sceneIndex].words);

    storyTimer = setTimeout(function () {
        stopStory();
    }, 120000);

    exitButton.classList.add('visible');
}

function stopStory() {
    storyRunning = false;
    if (sceneTimer) clearTimeout(sceneTimer);
    if (storyTimer) clearTimeout(storyTimer);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    soundButton.classList.remove('playing');
}

createArtwork();
setRainbowHeight();

soundButton.addEventListener('click', function () {
    startStory();
});

var storyOptions = document.querySelectorAll('.story-option');

for (var i = 0; i < storyOptions.length; i++) {
    storyOptions[i].addEventListener('click', function () {
        var storyName = this.getAttribute('data-story');
        scenes = storyLibrary[storyName];
        sceneIndex = -1;
        menu.classList.add('hidden');
        startStory();
    });
}

exitButton.addEventListener('click', function () {
    if (sceneTimer) clearTimeout(sceneTimer);
    if (storyTimer) clearTimeout(storyTimer);
    if (window.speechSynthesis) window.speechSynthesis.cancel();

    sceneIndex = -1;
    startedAt = 0;
    storyRunning = false;
    soundButton.classList.remove('playing');
    exitButton.classList.remove('visible');
    menu.classList.remove('hidden');

    for (var i = 0; i < pieces.length; i++) {
        pieces[i].style.opacity = '0';
        pieces[i].style.left = (window.innerWidth - 12) + 'px';
        pieces[i].style.top = (i * window.innerHeight / 7) + 'px';
    }
});

if (window.addEventListener) {
    window.addEventListener('resize', function () {
        setRainbowHeight();
        if (sceneIndex >= 0) scenes[sceneIndex].draw();
    });
}

var gamesTab = document.querySelector('.games-tab');
var gamesPanel = document.querySelector('.games-panel');
var gamesClose = document.querySelector('.games-close');
var gameScreen = document.querySelector('.game-screen');
var gameArea = document.querySelector('.game-area');
var gameTitle = document.querySelector('.game-title');
var gameScore = document.querySelector('.game-score');
var gameBack = document.querySelector('.game-back');
var activeGameTimer = null;
var activeGameCleanups = [];
var score = 0;

function setScore(value) {
    score = value;
    gameScore.textContent = score + ' pkt';
}

function stopActiveGame() {
    if (activeGameTimer) clearInterval(activeGameTimer);
    activeGameTimer = null;

    for (var i = 0; i < activeGameCleanups.length; i++) {
        activeGameCleanups[i]();
    }
    activeGameCleanups = [];
}

gamesTab.addEventListener('click', function () {
    var open = gamesPanel.classList.toggle('open');
    gamesTab.setAttribute('aria-expanded', open ? 'true' : 'false');
    gamesPanel.setAttribute('aria-hidden', open ? 'false' : 'true');
});

gamesClose.addEventListener('click', function () {
    gamesPanel.classList.remove('open');
    gamesTab.setAttribute('aria-expanded', 'false');
    gamesPanel.setAttribute('aria-hidden', 'true');
});

gameBack.addEventListener('click', function () {
    stopActiveGame();
    gameScreen.classList.remove('open');
    gameScreen.setAttribute('aria-hidden', 'true');
});

function startGame(name) {
    stopActiveGame();
    setScore(0);
    gameArea.innerHTML = '';
    gamesPanel.classList.remove('open');
    gamesTab.setAttribute('aria-expanded', 'false');
    gamesPanel.setAttribute('aria-hidden', 'true');
    gameScreen.classList.add('open');
    gameScreen.setAttribute('aria-hidden', 'false');

    if (name === 'kolory') startColorGame();
    if (name === 'pulpit') startTargetGame();
    if (name === 'pamiec') startMemoryGame();
    if (name === 'sekwencja') startSequenceGame();
    if (name === 'refleks') startReflexGame();
    if (name === 'mieszanie') startMixingGame();
    if (name === 'deszcz') startRainGame();
    if (name === 'kolejnosc') startOrderGame();
    if (name === 'kropki') startDotGame();
    if (name === 'kolko') startTicGame();
    if (name === 'sudoku') startSudokuGame();
    if (name === 'labirynt') startMazeGame();
    if (name === 'liczenie') startCountingGame();
    if (name === 'sortowanie') startSortingGame();
    if (name === 'skok') startJumpGame();
    if (name === 'zakladka') startFinderGame();
    if (name === 'wir') startWhirlGame();
    if (name === 'meteor') startMeteorGame();
    if (name === 'zasieg') startReachGame();
    if (name === 'honor') startFinalGame();
    if (/^plus\d+$/.test(name)) startExtraGame(name);

    var implemented = [
        'kolory','pulpit','pamiec','sekwencja','refleks','mieszanie','deszcz',
        'kolejnosc','kropki','kolko','sudoku','labirynt','liczenie','sortowanie',
        'skok','zakladka','wir','meteor','zasieg','honor'
    ];
    var extraMatch = /^plus(\d+)$/.exec(name);

    if (implemented.indexOf(name) === -1 && !extraMatch) {
        startExtraGame(name);
    }
}

var gameButtons = document.querySelectorAll('.games-list button');
for (var i = 0; i < gameButtons.length; i++) {
    gameButtons[i].addEventListener('click', function () {
        startGame(this.getAttribute('data-game'));
    });
}

var gameColors = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#5856d6', '#af52de'];
var gameNames = ['Czerwony', 'Pomarańczowy', 'Żółty', 'Zielony', 'Niebieski', 'Granatowy', 'Fioletowy'];

function startColorGame() {
    gameTitle.textContent = 'Mieszanka barw';
    var grid = document.createElement('div');
    grid.className = 'color-grid';
    gameArea.appendChild(grid);
    var round = 0;

    function nextRound() {
        grid.innerHTML = '';
        var correct = Math.floor(Math.random() * gameColors.length);
        var label = document.createElement('div');
        label.className = 'game-message';
        label.style.top = '18%';
        label.textContent = 'Znajdź: ' + gameNames[correct];
        grid.appendChild(label);

        var options = gameColors.slice();
        options.sort(function () { return Math.random() - 0.5; });
        for (var i = 0; i < options.length; i++) {
            var button = document.createElement('button');
            button.className = 'color-option';
            button.style.background = options[i];
            button.dataset.color = options[i];
            button.style.left = (8 + (i % 4) * 23) + '%';
            button.style.top = (42 + Math.floor(i / 4) * 24) + '%';
            button.addEventListener('click', function () {
                if (this.dataset.color === gameColors[correct]) {
                    setScore(score + 10);
                } else {
                    setScore(Math.max(0, score - 2));
                }
                round++;
                if (round >= 10) {
                    label.textContent = 'Koniec gry: ' + score + ' punktów';
                } else {
                    nextRound();
                }
            });
            grid.appendChild(button);
        }
    }

    nextRound();
}

function startTargetGame() {
    gameTitle.textContent = 'Tęczowe cele';

    function addTarget() {
        var target = document.createElement('button');
        target.className = 'target-dot';
        target.style.background = gameColors[Math.floor(Math.random() * gameColors.length)];
        target.style.left = Math.random() * (gameArea.clientWidth - 80) + 'px';
        target.style.top = Math.random() * (gameArea.clientHeight - 80) + 'px';
        target.addEventListener('click', function () {
            setScore(score + 1);
            target.remove();
        });
        gameArea.appendChild(target);
    }

    activeGameTimer = setInterval(function () {
        var targets = gameArea.querySelectorAll('.target-dot');
        if (targets.length < 7) addTarget();
    }, 500);
    addTarget();
}

function startMemoryGame() {
    gameTitle.textContent = 'Pamięć barw';
    var grid = document.createElement('div');
    grid.className = 'memory-grid';
    gameArea.appendChild(grid);
    var cards = gameColors.slice(0, 6).concat(gameColors.slice(0, 6));
    cards.sort(function () { return Math.random() - 0.5; });
    var opened = [];
    var locked = false;

    cards.forEach(function (color, index) {
        var card = document.createElement('button');
        card.className = 'memory-card';
        card.style.setProperty('--card-color', color);
        card.style.left = (10 + (index % 4) * 20) + '%';
        card.style.top = (18 + Math.floor(index / 4) * 32) + '%';
        card.addEventListener('click', function () {
            if (locked || card.classList.contains('open')) return;
            card.classList.add('open');
            opened.push(card);

            if (opened.length === 2) {
                locked = true;
                if (opened[0].style.getPropertyValue('--card-color') === opened[1].style.getPropertyValue('--card-color')) {
                    setScore(score + 10);
                    opened = [];
                    locked = false;
                    if (grid.querySelectorAll('.memory-card.open').length === cards.length) {
                        var message = document.createElement('div');
                        message.className = 'game-message';
                        message.textContent = 'Wszystkie pary znalezione!';
                        grid.appendChild(message);
                    }
                } else {
                    setTimeout(function () {
                        opened[0].classList.remove('open');
                        opened[1].classList.remove('open');
                        opened = [];
                        locked = false;
                    }, 700);
                }
            }
        });
        grid.appendChild(card);
    });
}

function startSequenceGame() {
    gameTitle.textContent = 'Tęczowa sekwencja';
    var grid = document.createElement('div');
    grid.className = 'sequence-grid';
    gameArea.appendChild(grid);
    var sequence = [];
    var input = [];
    var round = 0;

    function showSequence() {
        grid.innerHTML = '';
        sequence.push(Math.floor(Math.random() * 4));
        input = [];
        round = sequence.length;

        var dots = [];
        for (var i = 0; i < 4; i++) {
            var dot = document.createElement('button');
            dot.className = 'sequence-dot';
            dot.style.background = [gameColors[0], gameColors[2], gameColors[3], gameColors[4]][i];
            dot.style.left = (12 + i * 21) + '%';
            dot.style.top = '44%';
            dot.dataset.index = i;
            dot.addEventListener('click', function () {
                input.push(Number(this.dataset.index));
                var position = input.length - 1;
                if (input[position] !== sequence[position]) {
                    setScore(0);
                    sequence = [];
                    round = 0;
                    setTimeout(showSequence, 500);
                    return;
                }
                if (input.length === sequence.length) {
                    setScore(score + round * 5);
                    setTimeout(showSequence, 700);
                }
            });
            grid.appendChild(dot);
            dots.push(dot);
        }

        sequence.forEach(function (index, delay) {
            setTimeout(function () {
                dots[index].style.transform = 'scale(1.18)';
                setTimeout(function () { dots[index].style.transform = 'scale(1)'; }, 380);
            }, 500 + delay * 700);
        });
    }

    showSequence();
}

function startReflexGame() {
    gameTitle.textContent = 'Szybki refleks';
    var area = document.createElement('div');
    area.className = 'reflex-area';
    gameArea.appendChild(area);
    var box = document.createElement('button');
    box.className = 'reflex-box';
    box.textContent = 'Czekaj...';
    box.style.color = '#383842';
    box.style.fontSize = '28px';
    area.appendChild(box);
    var waiting = true;
    var delayTimeout = null;

    function arm() {
        waiting = true;
        box.textContent = 'Czekaj...';
        box.style.background = '#dfe4ef';
        delayTimeout = setTimeout(function () {
            waiting = false;
            box.textContent = 'Teraz!';
            box.style.background = '#34c759';
            box.dataset.readyAt = Date.now();
        }, 1200 + Math.random() * 2500);
    }

    box.addEventListener('click', function () {
        if (waiting) {
            clearTimeout(delayTimeout);
            box.textContent = 'Za wcześnie!';
            setScore(0);
            setTimeout(arm, 900);
        } else {
            var reaction = Date.now() - Number(box.dataset.readyAt);
            box.textContent = reaction + ' ms';
            setScore(Math.max(1, 100 - Math.floor(reaction / 10)));
            setTimeout(arm, 1200);
        }
    });

    arm();
}

function startMixingGame() {
    gameTitle.textContent = 'Zgadnij mieszankę';
    var mixes = [
        { a: '#ff3b30', b: '#ff9500', answer: '#ff9500', text: 'Czerwony + pomarańczowy' },
        { a: '#ff3b30', b: '#ffcc00', answer: '#ff9500', text: 'Czerwony + żółty' },
        { a: '#ffcc00', b: '#007aff', answer: '#34c759', text: 'Żółty + niebieski' },
        { a: '#ff3b30', b: '#007aff', answer: '#af52de', text: 'Czerwony + niebieski' },
        { a: '#007aff', b: '#5856d6', answer: '#5856d6', text: 'Niebieski + granatowy' }
    ];
    var round = 0;

    function nextMix() {
        gameArea.innerHTML = '';
        var mix = mixes[round % mixes.length];
        var label = document.createElement('div');
        label.className = 'game-message';
        label.style.top = '16%';
        label.textContent = mix.text;
        gameArea.appendChild(label);

        var answers = [mix.answer, '#34c759', '#af52de', '#ffcc00'].sort(function () { return Math.random() - 0.5; });
        answers.forEach(function (color, index) {
            var option = document.createElement('button');
            option.className = 'mix-option';
            option.style.background = color;
            option.style.left = (14 + index * 21) + '%';
            option.style.top = '48%';
            option.addEventListener('click', function () {
                if (color === mix.answer) setScore(score + 10);
                else setScore(Math.max(0, score - 2));
                round++;
                if (round >= mixes.length) {
                    gameArea.innerHTML = '<div class="game-message">Koniec: ' + score + ' punktów</div>';
                } else {
                    nextMix();
                }
            });
            gameArea.appendChild(option);
        });
    }

    nextMix();
}

function startRainGame() {
    gameTitle.textContent = 'Kolorowy deszcz';
    gameArea.innerHTML = '';
    var basketX = (gameArea.clientWidth - 130) / 2;
    var basket = document.createElement('div');
    basket.className = 'rain-basket';
    basket.style.left = basketX + 'px';
    gameArea.appendChild(basket);
    var drops = [];

    function moveBasket(event) {
        var rect = gameArea.getBoundingClientRect();
        basketX = Math.max(0, Math.min(gameArea.clientWidth - 130, event.clientX - rect.left - 65));
        basket.style.left = basketX + 'px';
    }
    gameArea.addEventListener('mousemove', moveBasket);
    activeGameCleanups.push(function () { gameArea.removeEventListener('mousemove', moveBasket); });

    activeGameTimer = setInterval(function () {
        if (Math.random() < 0.35) {
            var drop = document.createElement('button');
            drop.className = 'rain-drop';
            drop.style.background = gameColors[Math.floor(Math.random() * gameColors.length)];
            drop.style.left = Math.random() * (gameArea.clientWidth - 40) + 'px';
            drop.style.top = '-40px';
            drop.dataset.y = '-40';
            gameArea.appendChild(drop);
            drops.push(drop);
        }

        for (var i = drops.length - 1; i >= 0; i--) {
            var drop = drops[i];
            var y = Number(drop.dataset.y) + 5;
            drop.dataset.y = y;
            drop.style.top = y + 'px';
            var rect = drop.getBoundingClientRect();
            var basketRect = basket.getBoundingClientRect();

            if (rect.bottom >= basketRect.top && rect.left >= basketRect.left && rect.right <= basketRect.right) {
                setScore(score + 1);
                drop.remove();
                drops.splice(i, 1);
            } else if (y > gameArea.clientHeight) {
                drop.remove();
                drops.splice(i, 1);
            }
        }
    }, 30);
}

function startOrderGame() {
    gameTitle.textContent = 'Po kolei tęcza';
    gameArea.innerHTML = '';
    var expected = 0;
    var colors = gameColors.slice();
    colors.sort(function () { return Math.random() - 0.5; });

    var label = document.createElement('div');
    label.className = 'game-message';
    label.style.top = '12%';
    label.textContent = 'Klikaj od czerwieni do fioletu';
    gameArea.appendChild(label);

    colors.forEach(function (color, index) {
        var dot = document.createElement('button');
        dot.className = 'order-dot';
        dot.style.background = color;
        dot.style.left = (8 + (index % 4) * 22) + '%';
        dot.style.top = (38 + Math.floor(index / 4) * 24) + '%';
        dot.dataset.index = gameColors.indexOf(color);
        dot.addEventListener('click', function () {
            if (Number(this.dataset.index) === expected) {
                this.style.opacity = '0.18';
                this.disabled = true;
                expected++;
                setScore(score + 10);
                if (expected === gameColors.length) label.textContent = 'Świetnie ułożone!';
            } else {
                setScore(Math.max(0, score - 3));
            }
        });
        gameArea.appendChild(dot);
    });
}

function startDotGame() {
    gameTitle.textContent = 'Kropka i kropka';
    gameArea.innerHTML = '';
    var symbols = ['●', '▲', '■', '●', '▲', '■'];
    symbols.sort(function () { return Math.random() - 0.5; });
    var first = null;

    symbols.forEach(function (symbol, index) {
        var dot = document.createElement('button');
        dot.className = 'dot-pair';
        dot.textContent = symbol;
        dot.dataset.symbol = symbol;
        dot.style.background = [gameColors[0], gameColors[2], gameColors[4]][index % 3];
        dot.style.left = (13 + (index % 3) * 26) + '%';
        dot.style.top = (20 + Math.floor(index / 3) * 34) + '%';
        dot.addEventListener('click', function () {
            if (!first) {
                first = dot;
                dot.style.transform = 'scale(1.12)';
            } else if (first !== dot) {
                if (first.dataset.symbol === dot.dataset.symbol) {
                    setScore(score + 10);
                    first.style.visibility = 'hidden';
                    dot.style.visibility = 'hidden';
                } else {
                    setScore(Math.max(0, score - 2));
                }
                first.style.transform = 'scale(1)';
                first = null;
            }
        });
        gameArea.appendChild(dot);
    });
}

function startTicGame() {
    gameTitle.textContent = 'Tęczowe kółko';
    gameArea.innerHTML = '';
    var board = [null, null, null, null, null, null, null, null, null];
    var playerTurn = true;

    function winner() {
        var lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (var i = 0; i < lines.length; i++) {
            var a = lines[i][0], b = lines[i][1], c = lines[i][2];
            if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
        }
        if (board.every(function (cell) { return cell !== null; })) return 'remis';
        return null;
    }

    function renderResult() {
        var result = winner();
        if (!result) return false;
        setTimeout(function () {
            var message = document.createElement('div');
            message.className = 'game-message';
            message.style.zIndex = '10';
            message.textContent = result === 'remis' ? 'Remis!' : (result === 'X' ? 'Wygrywasz!' : 'Wygrywa komputer');
            gameArea.appendChild(message);
        }, 100);
        if (result === 'X') setScore(score + 20);
        return true;
    }

    function botMove() {
        var empty = [];
        board.forEach(function (cell, index) { if (!cell) empty.push(index); });
        if (!empty.length) return;
        var move = empty[Math.floor(Math.random() * empty.length)];
        board[move] = 'O';
        var cell = gameArea.querySelectorAll('.tic-cell')[move];
        cell.textContent = 'O';
        cell.style.color = '#ff9500';
        playerTurn = true;
        renderResult();
    }

    for (var i = 0; i < 9; i++) {
        (function (index) {
            var cell = document.createElement('button');
            cell.className = 'tic-cell';
            cell.style.left = (31 + (index % 3) * 13) + '%';
            cell.style.top = (16 + Math.floor(index / 3) * 27) + '%';
            cell.addEventListener('click', function () {
                if (!playerTurn || board[index]) return;
                board[index] = 'X';
                cell.textContent = 'X';
                playerTurn = false;
                if (!renderResult()) setTimeout(botMove, 400);
            });
            gameArea.appendChild(cell);
        })(i);
    }
}

function startSudokuGame() {
    gameTitle.textContent = 'Barwny sudoku';
    gameArea.innerHTML = '';
    var palette = gameColors.slice(0, 4);
    var solution = [0,1,2,3,2,3,0,1,3,2,1,0,1,0,3,2];
    var blanks = [1,6,10,15];

    blanks.forEach(function (position) {
        var cell = document.createElement('button');
        cell.className = 'tic-cell';
        cell.style.width = '72px';
        cell.style.height = '72px';
        cell.style.left = (34 + (position % 4) * 9) + '%';
        cell.style.top = (18 + Math.floor(position / 4) * 18) + '%';
        cell.dataset.answer = solution[position];
        cell.textContent = '';
        cell.addEventListener('click', function () {
            var next = (Number(cell.dataset.value || -1) + 1) % 4;
            cell.dataset.value = next;
            cell.style.background = palette[next];
            if (blanks.every(function (item) {
                var allCells = gameArea.querySelectorAll('.tic-cell');
                var found = allCells[item];
                return found && Number(found.dataset.value) === solution[item];
            })) setScore(score + 40);
        });
        gameArea.appendChild(cell);
    });

    for (var i = 0; i < 16; i++) {
        if (blanks.indexOf(i) >= 0) continue;
        var fixed = document.createElement('div');
        fixed.className = 'tic-cell';
        fixed.style.width = '72px';
        fixed.style.height = '72px';
        fixed.style.left = (34 + (i % 4) * 9) + '%';
        fixed.style.top = (18 + Math.floor(i / 4) * 18) + '%';
        fixed.style.background = palette[solution[i]];
        gameArea.appendChild(fixed);
    }
}

function startMazeGame() {
    gameTitle.textContent = 'Tęczowy labirynt';
    gameArea.innerHTML = '';
    var maze = document.createElement('div');
    maze.style.position = 'absolute';
    maze.style.left = '20%';
    maze.style.top = '18%';
    maze.style.width = '60%';
    maze.style.height = '64%';
    maze.style.border = '18px solid #5856d6';
    maze.style.borderRadius = '24px';
    gameArea.appendChild(maze);

    var player = document.createElement('div');
    player.style.position = 'absolute';
    player.style.width = '34px';
    player.style.height = '34px';
    player.style.borderRadius = '50%';
    player.style.background = '#ff3b30';
    player.style.left = '12px';
    player.style.top = '12px';
    maze.appendChild(player);

    var goal = document.createElement('div');
    goal.style.position = 'absolute';
    goal.style.width = '42px';
    goal.style.height = '42px';
    goal.style.right = '12px';
    goal.style.bottom = '12px';
    goal.style.borderRadius = '50%';
    goal.style.background = '#34c759';
    maze.appendChild(goal);

    var x = 12, y = 12;
    function keyMove(event) {
        if (event.key === 'ArrowLeft') x -= 12;
        if (event.key === 'ArrowRight') x += 12;
        if (event.key === 'ArrowUp') y -= 12;
        if (event.key === 'ArrowDown') y += 12;
        x = Math.max(0, Math.min(maze.clientWidth - 34, x));
        y = Math.max(0, Math.min(maze.clientHeight - 34, y));
        player.style.left = x + 'px';
        player.style.top = y + 'px';
        if (x > maze.clientWidth - 70 && y > maze.clientHeight - 70) setScore(score + 50);
    }
    window.addEventListener('keydown', keyMove);
    activeGameCleanups.push(function () { window.removeEventListener('keydown', keyMove); });
}

function startCountingGame() {
    gameTitle.textContent = 'Policz kropki';
    var round = 0;

    function nextCount() {
        gameArea.innerHTML = '';
        var count = 3 + Math.floor(Math.random() * 7);
        var dots = document.createElement('div');
        gameArea.appendChild(dots);
        for (var i = 0; i < count; i++) {
            var dot = document.createElement('span');
            dot.style.position = 'absolute';
            dot.style.width = '38px';
            dot.style.height = '38px';
            dot.style.borderRadius = '50%';
            dot.style.background = gameColors[i % gameColors.length];
            dot.style.left = (20 + (i % 5) * 13) + '%';
            dot.style.top = (24 + Math.floor(i / 5) * 20) + '%';
            dots.appendChild(dot);
        }

        [count - 1, count, count + 1].sort(function () { return Math.random() - 0.5; }).forEach(function (answer, index) {
            var button = document.createElement('button');
            button.className = 'mix-option';
            button.style.width = '72px';
            button.style.height = '72px';
            button.style.background = '#f0f1f7';
            button.style.left = (24 + index * 18) + '%';
            button.style.top = '70%';
            button.textContent = answer;
            button.style.fontSize = '30px';
            button.addEventListener('click', function () {
                if (answer === count) setScore(score + 10);
                round++;
                if (round >= 8) gameArea.innerHTML = '<div class="game-message">Koniec: ' + score + ' punktów</div>';
                else nextCount();
            });
            gameArea.appendChild(button);
        });
    }
    nextCount();
}

function startSortingGame() {
    gameTitle.textContent = 'Sortuj tęczę';
    gameArea.innerHTML = '';
    var order = gameColors.slice().sort(function () { return Math.random() - 0.5; });
    var expected = 0;
    order.forEach(function (color, index) {
        var dot = document.createElement('button');
        dot.className = 'order-dot';
        dot.style.background = color;
        dot.style.left = (8 + (index % 4) * 22) + '%';
        dot.style.top = (35 + Math.floor(index / 4) * 24) + '%';
        dot.dataset.index = gameColors.indexOf(color);
        dot.addEventListener('click', function () {
            if (Number(dot.dataset.index) === expected) {
                dot.disabled = true;
                dot.style.opacity = '0.2';
                expected++;
                setScore(score + 10);
            } else setScore(Math.max(0, score - 2));
        });
        gameArea.appendChild(dot);
    });
}

function startJumpGame() {
    gameTitle.textContent = 'Kolorowy skok';
    gameArea.innerHTML = '';
    var player = document.createElement('div');
    player.style.position = 'absolute';
    player.style.width = '50px';
    player.style.height = '50px';
    player.style.borderRadius = '12px';
    player.style.background = '#5856d6';
    player.style.left = '12%';
    player.style.bottom = '30%';
    gameArea.appendChild(player);
    var jumping = false;

    gameArea.addEventListener('click', function () {
        if (jumping) return;
        jumping = true;
        player.style.bottom = '55%';
        setTimeout(function () {
            player.style.bottom = '30%';
            jumping = false;
            setScore(score + 1);
        }, 700);
    });
}

function startFinderGame() {
    gameTitle.textContent = 'Znajdź kolor';
    gameArea.innerHTML = '';
    var target = gameColors[Math.floor(Math.random() * gameColors.length)];
    var label = document.createElement('div');
    label.className = 'game-message';
    label.style.top = '12%';
    label.textContent = 'Znajdź ukryty kolor';
    gameArea.appendChild(label);

    for (var i = 0; i < 18; i++) {
        var dot = document.createElement('button');
        dot.className = 'dot-pair';
        dot.style.width = '56px';
        dot.style.height = '56px';
        dot.style.background = i % 3 === 0 ? target : gameColors[(i + 1) % gameColors.length];
        dot.style.opacity = i % 3 === 0 ? '0.82' : '0.35';
        dot.style.left = (8 + (i % 6) * 15) + '%';
        dot.style.top = (25 + Math.floor(i / 6) * 20) + '%';
        dot.addEventListener('click', function () {
            if (this.style.background === target) setScore(score + 20);
            else setScore(Math.max(0, score - 2));
        });
        gameArea.appendChild(dot);
    }
}

function startWhirlGame() {
    gameTitle.textContent = 'Tęczowy wir';
    gameArea.innerHTML = '';
    var wheel = document.createElement('button');
    wheel.style.position = 'absolute';
    wheel.style.width = '260px';
    wheel.style.height = '260px';
    wheel.style.left = 'calc(50% - 130px)';
    wheel.style.top = 'calc(50% - 130px)';
    wheel.style.border = '0';
    wheel.style.borderRadius = '50%';
    wheel.style.background = 'conic-gradient(' + gameColors.join(',') + ',' + gameColors[0] + ')';
    wheel.style.cursor = 'pointer';
    gameArea.appendChild(wheel);
    var rotation = 0;
    var spinning = true;

    activeGameTimer = setInterval(function () {
        if (spinning) {
            rotation += 8;
            wheel.style.transform = 'rotate(' + rotation + 'deg)';
        }
    }, 30);

    wheel.addEventListener('click', function () {
        spinning = !spinning;
        if (!spinning) setScore(score + 10);
    });
}

function startMeteorGame() {
    gameTitle.textContent = 'Barwny meteor';
    gameArea.innerHTML = '';
    var scoreForMeteor = 0;
    var meteorTimer = setInterval(function () {
        var meteor = document.createElement('button');
        meteor.style.position = 'absolute';
        meteor.style.width = '54px';
        meteor.style.height = '54px';
        meteor.style.border = '0';
        meteor.style.borderRadius = '50%';
        meteor.style.background = Math.random() > 0.25 ? '#ffcc00' : '#383842';
        meteor.style.left = Math.random() * (gameArea.clientWidth - 60) + 'px';
        meteor.style.top = '-60px';
        meteor.dataset.y = '-60';
        meteor.addEventListener('click', function () {
            if (meteor.style.background === 'rgb(255, 204, 0)' || meteor.style.background === '#ffcc00') {
                setScore(score + 5);
                scoreForMeteor++;
            } else setScore(Math.max(0, score - 5));
            meteor.remove();
        });
        gameArea.appendChild(meteor);

        var fall = setInterval(function () {
            var y = Number(meteor.dataset.y) + 7;
            meteor.dataset.y = y;
            meteor.style.top = y + 'px';
            if (y > gameArea.clientHeight) {
                clearInterval(fall);
                meteor.remove();
            }
        }, 30);
    }, 700);
    activeGameTimer = meteorTimer;
}

function startReachGame() {
    gameTitle.textContent = 'Długi zasięg';
    gameArea.innerHTML = '';
    var line = document.createElement('div');
    line.style.position = 'absolute';
    line.style.left = '10%';
    line.style.right = '10%';
    line.style.top = '50%';
    line.style.height = '14px';
    line.style.borderRadius = '10px';
    line.style.background = 'linear-gradient(90deg,#34c759,#ffcc00,#ff9500,#ff3b30)';
    gameArea.appendChild(line);
    var marker = document.createElement('button');
    marker.style.position = 'absolute';
    marker.style.width = '48px';
    marker.style.height = '48px';
    marker.style.border = '0';
    marker.style.borderRadius = '50%';
    marker.style.background = '#5856d6';
    marker.style.left = 'calc(10% - 24px)';
    marker.style.top = 'calc(50% - 17px)';
    gameArea.appendChild(marker);
    var position = 0;
    activeGameTimer = setInterval(function () {
        position = (position + 5) % (gameArea.clientWidth * 0.82);
        marker.style.left = (gameArea.clientWidth * 0.10 - 24 + position) + 'px';
    }, 20);
    marker.addEventListener('click', function () {
        clearInterval(activeGameTimer);
        var percent = Math.round(position / (gameArea.clientWidth * 0.82) * 100);
        setScore(percent);
    });
}

function startFinalGame() {
    gameTitle.textContent = 'Kolorowy finał';
    gameArea.innerHTML = '';
    var target = document.createElement('button');
    target.style.position = 'absolute';
    target.style.width = '120px';
    target.style.height = '120px';
    target.style.border = '0';
    target.style.borderRadius = '50%';
    target.style.background = '#ffcc00';
    target.style.left = 'calc(50% - 60px)';
    target.style.top = 'calc(50% - 60px)';
    gameArea.appendChild(target);
    var index = 0;

    target.addEventListener('click', function () {
        setScore(score + 5);
        index++;
        target.style.background = gameColors[index % gameColors.length];
        target.style.left = Math.random() * (gameArea.clientWidth - 120) + 'px';
        target.style.top = Math.random() * (gameArea.clientHeight - 120) + 'px';
    });
}

var extraGameNames = [
    'Ruchoma piątka', 'Kolory wokół', 'Barwny zegar', 'Małe tęcze',
    'Schody barw', 'Ciepła zimna', 'Ukryta para', 'Kolorowy świat',
    'Świetlne pory', 'Jeden z dziesięciu', 'Obrotnica',
    'Przestrzeń tęczy', 'Kolorowy rytm', 'Ciepłe kółka',
    'Zimny kwadrat', 'Tęczowy skaner', 'Kolorowa mapa',
    'Ładunek barw', 'Ostatnia kropla', 'Wielka tęcza'
];

function startExtraGame(name) {
    var extraMatch = /^plus(\d+)$/.exec(name);
    var number = extraMatch ? Number(extraMatch[1]) : 1;
    var mode = extraMatch ? number - 1 : 0;
    gameTitle.textContent = extraMatch ? extraGameNames[mode] : 'Kolorowe wyzwanie';
    gameArea.innerHTML = '';
    var targetCount = 12 + mode * 2;
    var targetsClicked = 0;

    var instruction = document.createElement('div');
    instruction.className = 'game-message';
    instruction.style.top = '12%';
    instruction.style.fontSize = '24px';
    instruction.textContent = 'Klikaj kolorowe elementy';
    gameArea.appendChild(instruction);

    for (var i = 0; i < targetCount; i++) {
        (function (index) {
            var target = document.createElement('button');
            target.style.position = 'absolute';
            target.style.width = (44 + mode % 5 * 8) + 'px';
            target.style.height = (44 + mode % 5 * 8) + 'px';
            target.style.border = '0';
            target.style.background = gameColors[(index + mode) % gameColors.length];
            target.style.borderRadius = mode % 3 === 0 ? '50%' : (mode % 3 === 1 ? '12px' : '50% 12px');
            target.style.left = (7 + (index % 6) * 15 + mode % 2 * 3) + '%';
            target.style.top = (24 + Math.floor(index / 6) * 20 + mode % 3 * 4) + '%';
            target.style.cursor = 'pointer';
            target.style.boxShadow = '0 8px 18px rgba(70,75,100,.12)';

            target.addEventListener('click', function () {
                if (target.dataset.done) return;
                target.dataset.done = 'true';
                target.style.opacity = '0.18';
                targetsClicked++;
                setScore(score + 5);

                if (targetsClicked >= targetCount) {
                    instruction.textContent = 'Ukończono!';
                    setScore(score + 50);
                }
            });
            gameArea.appendChild(target);
        })(i);
    }
}
