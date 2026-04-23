/**
 * BioChain - Tactical Game Logic
 */

class ChainReaction {
    constructor() {
        this.rows = 10;
        this.cols = 6;
        this.playersCount = 3;
        this.currentPlayerIndex = 0;
        this.grid = [];
        this.players = [];
        this.gameActive = false;
        this.hasMovesStarted = false;
        this.isProcessing = false;
        this.musicEnabled = true;
        this.soundEnabled = true;
        this.playerColors = [
            'p1', 'p2', 'p3', 'p4', 'p5', 'p6'
        ];

        // Initialize sound
        this.bubbleSound = new Audio('bubble_sound.mp3');
        this.bubbleSound.volume = 0.4;

        this.bgMusic = new Audio('Background.mp3');
        this.bgMusic.loop = true;
        this.bgMusic.volume = 0.1;

        this.initDOM();
        this.setupEventListeners();
        this.setupMobileMenu();
        this.setupAudioControls();
        this.checkInitialHelp();
        this.initPWA();
    }

    setupMobileMenu() {
        const menu = document.getElementById('mobile-menu');
        const openBtn = document.getElementById('hamburger-btn');
        const closeBtn = document.getElementById('close-menu-btn');
        
        openBtn.addEventListener('click', () => menu.classList.add('active'));
        closeBtn.addEventListener('click', () => menu.classList.remove('active'));

        // Close menu when clicking items
        document.querySelectorAll('.menu-item').forEach(btn => {
            btn.addEventListener('click', () => menu.classList.remove('active'));
        });

        // Map mobile buttons
        document.getElementById('reset-btn-m').addEventListener('click', () => this.resetGame());
        document.getElementById('new-game-btn-m').addEventListener('click', () => this.showSetup());
        document.getElementById('help-btn-m').addEventListener('click', () => this.showHelp());
        document.getElementById('install-btn-m').addEventListener('click', () => {
            const installBtn = document.getElementById('install-btn');
            if (installBtn) installBtn.click();
        });
    }

    setupAudioControls() {
        const musicToggleM = document.getElementById('music-toggle');
        const soundToggleM = document.getElementById('sound-toggle');
        const musicToggleD = document.getElementById('music-toggle-d');
        const soundToggleD = document.getElementById('sound-toggle-d');

        const updateMusic = (enabled) => {
            this.musicEnabled = enabled;
            musicToggleM.checked = enabled;
            if (musicToggleD) musicToggleD.checked = enabled;
            
            if (this.musicEnabled) {
                if (this.bgMusic) this.bgMusic.play().catch(() => {});
            } else {
                if (this.bgMusic) this.bgMusic.pause();
            }
        };

        const updateSound = (enabled) => {
            this.soundEnabled = enabled;
            soundToggleM.checked = enabled;
            if (soundToggleD) soundToggleD.checked = enabled;
        };

        musicToggleM.addEventListener('change', () => updateMusic(musicToggleM.checked));
        soundToggleM.addEventListener('change', () => updateSound(soundToggleM.checked));
        
        if (musicToggleD) {
            musicToggleD.addEventListener('change', () => updateMusic(musicToggleD.checked));
            soundToggleD.addEventListener('change', () => updateSound(soundToggleD.checked));
        }
    }

    initPWA() {
        // Register Service Worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(() => console.log('Service Worker Registered'))
                .catch(err => console.log('Service Worker Failed', err));
        }

        // Handle Install Prompt
        let deferredPrompt;
        const installBtnD = document.getElementById('install-btn');
        const installBtnM = document.getElementById('install-btn-m');

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            if (installBtnD) installBtnD.style.display = 'flex';
            if (installBtnM) installBtnM.style.display = 'block';
        });

        const handleInstall = () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        if (installBtnD) installBtnD.style.display = 'none';
                        if (installBtnM) installBtnM.style.display = 'none';
                    }
                    deferredPrompt = null;
                });
            }
        };

        if (installBtnD) installBtnD.addEventListener('click', handleInstall);
        if (installBtnM) installBtnM.addEventListener('click', handleInstall);
    }

    checkInitialHelp() {
        if (!localStorage.getItem('chainReactionHelpShown')) {
            this.showHelp();
        }
    }

    initDOM() {
        this.playerCountBtns = document.querySelectorAll('.player-count-btn');
        this.gridElement = document.getElementById('grid');
        this.turnIndicator = document.getElementById('current-player-indicator');
        this.playerNameDisplay = document.getElementById('player-name-display');
        this.startBtn = document.getElementById('start-game-btn');
        this.aiCheckbox = document.getElementById('ai-mode-checkbox');

        this.scoreboard = document.getElementById('scoreboard');
        this.setupModal = document.getElementById('setup-modal');
        this.winModal = document.getElementById('win-modal');
        this.helpModal = document.getElementById('help-modal');
        this.winnerText = document.getElementById('winner-text');
    }

    setupEventListeners() {
        document.getElementById('start-game-btn').addEventListener('click', () => this.startGame());
        document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
        document.getElementById('new-game-btn').addEventListener('click', () => this.showSetup());
        document.getElementById('play-again-btn').addEventListener('click', () => this.showSetup());
        document.getElementById('help-btn').addEventListener('click', () => this.showHelp());
        document.getElementById('close-help-btn').addEventListener('click', () => {
            this.helpModal.classList.remove('active');
        });

        document.getElementById('close-help-x').addEventListener('click', () => {
            this.helpModal.classList.remove('active');
        });

        // Player count selection
        this.playerCountBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.playerCountBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.playersCount = parseInt(btn.dataset.count);
            });
        });
    }

startGame() {
    this.setupModal.classList.remove('active');
    this.winModal.classList.remove('active');

    this.isAIMode = this.aiCheckbox.checked;

    // Start background music on first interaction
    if (this.bgMusic && this.musicEnabled) {
        this.bgMusic.play().catch(e => console.log("Music blocked until more interaction"));
    }

    this.initGame();
}

showSetup() {
    this.setupModal.classList.add('active');
    this.winModal.classList.remove('active');
    this.helpModal.classList.remove('active');
    this.gameActive = false;
}

showHelp() {
    this.helpModal.classList.add('active');
}

hideHelp() {
    this.helpModal.classList.remove('active');
    localStorage.setItem('chainReactionHelpShown', 'true');
}

initGame() {
    this.grid = [];
    this.currentPlayerIndex = 0;
    this.gameActive = true;
    this.hasMovesStarted = false;
    this.isProcessing = false;
    this.players = [];

    // Initialize players
    for (let i = 0; i < this.playersCount; i++) {
        this.players.push({
            id: i,
            colorClass: this.playerColors[i],
            name: `Player ${i + 1}`,
            dotsCount: 0,
            isEliminated: false,
            hasMoved: false
        });
    }

    this.renderGrid();
    this.updateUI();
}

renderGrid() {
    this.gridElement.innerHTML = '';
    for (let r = 0; r < this.rows; r++) {
        this.grid[r] = [];
        for (let c = 0; c < this.cols; c++) {
            const capacity = this.getCellCapacity(r, c);
            const cellObj = {
                row: r,
                col: c,
                dots: 0,
                owner: null,
                capacity: capacity
            };
            this.grid[r][c] = cellObj;

            const cellEl = document.createElement('div');
            cellEl.className = 'cell';
            cellEl.dataset.row = r;
            cellEl.dataset.col = c;
            cellEl.addEventListener('click', () => this.handleCellClick(r, c));
            this.gridElement.appendChild(cellEl);
            cellObj.element = cellEl;
        }
    }
}

getCellCapacity(r, c) {
    let neighbors = 0;
    if (r > 0) neighbors++;
    if (r < this.rows - 1) neighbors++;
    if (c > 0) neighbors++;
    if (c < this.cols - 1) neighbors++;
    return neighbors;
}

    async handleCellClick(r, c) {
    if (!this.gameActive || this.isProcessing) return;

    const cell = this.grid[r][c];
    const currentPlayer = this.players[this.currentPlayerIndex];

    // Validation: Must be empty or own color
    if (cell.owner !== null && cell.owner !== currentPlayer.id) {
        cell.element.classList.add('invalid-shake');
        setTimeout(() => cell.element.classList.remove('invalid-shake'), 400);
        return;
    }

    this.isProcessing = true;
    this.hasMovesStarted = true;
    currentPlayer.hasMoved = true;

    await this.addDot(r, c, currentPlayer.id);

    if (this.gameActive) {
        this.nextTurn();
    }

    this.isProcessing = false;
    this.updateUI();
}

    async addDot(r, c, playerId) {
    const cell = this.grid[r][c];
    cell.owner = playerId;
    cell.dots++;

    this.updateCellUI(r, c);

    if (cell.dots >= cell.capacity) {
        await this.explode(r, c, playerId);
    }
}

    async explode(r, c, playerId) {
    const cell = this.grid[r][c];
    cell.dots = 0;
    cell.owner = null;
    this.updateCellUI(r, c);

    const neighbors = [
        [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]
    ];

    const explosionPromises = [];
    const colorClass = this.players[playerId].colorClass;

    // Play sound
    this.playChainSound();

    for (const [nr, nc] of neighbors) {
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
            const neighbor = this.grid[nr][nc];
            explosionPromises.push((async () => {
                await this.animateProjectile(cell.element, neighbor.element, colorClass);
                await this.addDot(nr, nc, playerId);
            })());
        }
    }

    await Promise.all(explosionPromises);
    this.checkWinCondition();
}

    async animateProjectile(fromEl, toEl, colorClass) {
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();

    const dot = document.createElement('div');
    dot.className = `dot ${colorClass} projectile`;
    dot.style.position = 'fixed';

    const startTop = fromRect.top + fromRect.height / 2 - 7;
    const startLeft = fromRect.left + fromRect.width / 2 - 7;

    dot.style.top = `${startTop}px`;
    dot.style.left = `${startLeft}px`;
    dot.style.transition = 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

    document.body.appendChild(dot);
    dot.offsetHeight; // force reflow

    const targetTop = toRect.top + toRect.height / 2 - 7;
    const targetLeft = toRect.left + toRect.width / 2 - 7;

    dot.style.top = `${targetTop}px`;
    dot.style.left = `${targetLeft}px`;
    dot.style.transform = 'scale(1.5)';

    // Remove projectile after animation to save memory/CPU
    return new Promise(resolve => {
        setTimeout(() => {
            dot.remove();
            resolve();
        }, 300);
    });
}

    playChainSound() {
        if (this.bubbleSound && this.gameActive && this.soundEnabled) {
            const sound = this.bubbleSound.cloneNode();
            sound.volume = 0.4;
            sound.play().catch(() => { });
        }
    }

updateCellUI(r, c) {
    const cell = this.grid[r][c];
    const el = cell.element;
    el.innerHTML = '';
    el.dataset.dots = cell.dots;

    if (cell.dots > 0) {
        const player = this.players[cell.owner];
        for (let i = 0; i < cell.dots; i++) {
            const container = document.createElement('div');
            container.className = 'dot-container';
            const dot = document.createElement('div');
            dot.className = `dot ${player.colorClass}`;
            container.appendChild(dot);
            el.appendChild(container);
        }

        if (cell.dots >= cell.capacity - 1) {
            el.classList.add('unstable');
        } else {
            el.classList.remove('unstable');
        }
    } else {
        el.classList.remove('unstable');
    }
}

nextTurn() {
    let attempts = 0;
    do {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.playersCount;
        attempts++;
    } while (this.players[this.currentPlayerIndex].isEliminated && attempts < this.playersCount);

    this.updateUI();

    // If AI mode is on and it's not Player 1's turn
    if (this.isAIMode && this.currentPlayerIndex > 0 && this.gameActive) {
        setTimeout(() => this.makeAIMove(), 1000);
    }
}

makeAIMove() {
    if (!this.gameActive) return;

    const validMoves = [];
    const highValueMoves = [];

    for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
            const cell = this.grid[r][c];
            if (cell.owner === null || cell.owner === this.currentPlayerIndex) {
                validMoves.push({ r, c });

                // High value: unstable cells or cells near capacity
                if (cell.dots === cell.capacity - 1) {
                    highValueMoves.push({ r, c });
                }
            }
        }
    }

    if (validMoves.length === 0) return;

    let move;
    const randomChance = Math.random();

    // 80% time play smart, 20% time play random/wrong
    if (randomChance > 0.2 && highValueMoves.length > 0) {
        move = highValueMoves[Math.floor(Math.random() * highValueMoves.length)];
    } else {
        move = validMoves[Math.floor(Math.random() * validMoves.length)];
    }

    this.handleCellClick(move.r, move.c);
}

checkWinCondition() {
    if (!this.hasMovesStarted) return;

    const playerStats = this.players.map(() => 0);
    for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
            if (this.grid[r][c].owner !== null) {
                playerStats[this.grid[r][c].owner]++;
            }
        }
    }

    let activePlayersCount = 0;
    this.players.forEach((p, index) => {
        if (p.hasMoved && playerStats[index] === 0) {
            p.isEliminated = true;
        }
        if (!p.isEliminated) {
            activePlayersCount++;
        }
    });

    const playersWhoMoved = this.players.filter(p => p.hasMoved).length;
    if (activePlayersCount === 1 && playersWhoMoved > 1) {
        const winner = this.players.find(p => !p.isEliminated);
        if (winner) this.handleWin(winner);
    }
}

updateUI() {
    const currentPlayer = this.players[this.currentPlayerIndex];
    this.turnIndicator.className = `player-indicator ${currentPlayer.colorClass}`;

    if (this.playerNameDisplay) {
        this.playerNameDisplay.textContent = (this.isAIMode && this.currentPlayerIndex > 0)
            ? `AI UNIT ${this.currentPlayerIndex}`
            : currentPlayer.name.toUpperCase();
    }

    // Highlight border
    const playerColor = getComputedStyle(document.documentElement).getPropertyValue(`--${currentPlayer.colorClass}-color`);
    const playerGlow = getComputedStyle(document.documentElement).getPropertyValue(`--${currentPlayer.colorClass}-glow`);

    this.gridElement.style.borderColor = playerColor;
    this.gridElement.style.boxShadow = `0 10px 40px rgba(0, 0, 0, 0.9), 0 0 25px ${playerGlow}`;

    this.scoreboard.innerHTML = '';
    this.players.forEach((p, i) => {
        const scoreItem = document.createElement('div');
        scoreItem.className = `score-item ${i === this.currentPlayerIndex ? 'active' : ''}`;
        if (p.isEliminated) scoreItem.style.opacity = '0.1';
        scoreItem.innerHTML = `<div class="score-dot ${p.colorClass}"></div>`;
        this.scoreboard.appendChild(scoreItem);
    });
}

handleWin(winner) {
    this.gameActive = false;
    this.winnerText.textContent = `VICTORY!`;
    this.winModal.classList.add('active');
}

resetGame() {
    this.initGame();
}
}

document.addEventListener('DOMContentLoaded', () => {
    window.game = new ChainReaction();
});
