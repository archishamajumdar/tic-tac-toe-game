// Sound System
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'move') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'win') {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); 
        oscillator.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'draw') {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(220, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.2);
    }
}

// Backend URL
const API_URL = 'http://localhost:8000';

// Game State
let board = Array(9).fill("");
let currentPlayer = 'X';
let gameActive = true;
let isAiMode = false;
let scores = { X: 0, O: 0, draws: 0 };

// DOM Elements
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const pvpBtn = document.getElementById('btn-pvp');
const pvaiBtn = document.getElementById('btn-pvai');
const scoreXDisplay = document.getElementById('score-x');
const scoreODisplay = document.getElementById('score-o');
const scoreDrawsDisplay = document.getElementById('score-draws');

async function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== "" || !gameActive) return;

    try {
        const response = await fetch(`${API_URL}/move`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                board: board,
                player: currentPlayer,
                position: clickedCellIndex
            })
        });

        const data = await response.json();
        updateUI(data);

        if (isAiMode && data.status === 'continue') {
            currentPlayer = 'O'; // Visual sync
            statusDisplay.innerHTML = `AI thinking...`;
            setTimeout(makeAiMove, 600);
        } else if (data.status === 'continue') {
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            statusDisplay.innerHTML = `Player <span style="color: var(--accent-${currentPlayer.toLowerCase()})">${currentPlayer}</span>'s Turn`;
        }
    } catch (error) {
        console.error("Backend error:", error);
        statusDisplay.innerText = "Error connecting to server.";
    }
}

async function makeAiMove() {
    if (!gameActive) return;
    
    try {
        const response = await fetch(`${API_URL}/ai-move`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ board: board })
        });

        const data = await response.json();
        updateUI(data);
        
        if (data.status === 'continue') {
            currentPlayer = 'X';
            statusDisplay.innerHTML = `Player <span style="color: var(--accent-x)">X</span>'s Turn`;
        }
    } catch (error) {
        console.error("AI Move error:", error);
    }
}

function updateUI(data) {
    board = data.board;
    board.forEach((val, i) => {
        if (val !== "") {
            cells[i].innerHTML = `<span>${val}</span>`;
            cells[i].classList.add('taken', val.toLowerCase());
        }
    });

    if (data.status === 'win') {
        gameActive = false;
        statusDisplay.innerHTML = `Player <span style="color: var(--accent-${data.winner.toLowerCase()})">${data.winner}</span> Wins!`;
        scores[data.winner]++;
        updateScoreboard();
        highlightWinner();
        playSound('win');
    } else if (data.status === 'draw') {
        gameActive = false;
        statusDisplay.innerText = "It's a Draw!";
        scores.draws++;
        updateScoreboard();
        playSound('draw');
    } else {
        playSound('move');
    }
}

function highlightWinner() {
    // Basic win detection for highlighting (could be improved by returning combo from backend)
    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    
    for (let combo of winningConditions) {
        const [a, b, c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            [a, b, c].forEach(idx => cells[idx].classList.add('winner'));
        }
    }
}

function updateScoreboard() {
    scoreXDisplay.innerText = scores.X;
    scoreODisplay.innerText = scores.O;
    scoreDrawsDisplay.innerText = scores.draws;
}

async function restartGame() {
    try {
        const response = await fetch(`${API_URL}/start`, { method: 'POST' });
        const data = await response.json();
        
        board = data.board;
        currentPlayer = 'X';
        gameActive = true;
        statusDisplay.innerHTML = `Player <span style="color: var(--accent-x)">X</span>'s Turn`;
        
        cells.forEach(cell => {
            cell.innerHTML = '';
            cell.classList.remove('taken', 'x', 'o', 'winner');
        });
    } catch (error) {
        console.error("Restart error:", error);
    }
}

// Mode Selection
pvpBtn.addEventListener('click', () => {
    isAiMode = false;
    pvpBtn.classList.add('active');
    pvaiBtn.classList.remove('active');
    restartGame();
});

pvaiBtn.addEventListener('click', () => {
    isAiMode = true;
    pvaiBtn.classList.add('active');
    pvpBtn.classList.remove('active');
    restartGame();
});

// Event Listeners
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', restartGame);

// Interaction start to unlock AudioContext
document.addEventListener('click', () => {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}, { once: true });
