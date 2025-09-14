
let gameActive = true;
let currentPlayer = 'X';
let gameState = ['', '', '', '', '', '', '', '', ''];
let scores = { X: 0, O: 0 };
let isAgainstAI = false;
let aiDifficulty = 'medium';
let playerNames = { X: 'Player 1', O: 'Player 2' };


const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];


const statusDisplay = document.getElementById('status');
const cells = document.querySelectorAll('.cell');
const playerXDisplay = document.getElementById('player-x');
const playerODisplay = document.getElementById('player-o');
const playerXScore = playerXDisplay.querySelector('.player-score');
const playerOScore = playerODisplay.querySelector('.player-score');
const resetGameButton = document.getElementById('reset-game');
const resetScoreButton = document.getElementById('reset-score');
const winModal = document.getElementById('win-modal');
const winnerMessage = document.getElementById('winner-message');
const newGameButton = document.getElementById('new-game-btn');
const settingsToggle = document.getElementById('settings-toggle');
const settingsPanel = document.getElementById('settings-panel');
const applySettingsButton = document.getElementById('apply-settings');
const player1NameInput = document.getElementById('player1-name');
const player2NameInput = document.getElementById('player2-name');
const aiOpponentCheckbox = document.getElementById('ai-opponent');
const aiDifficultySelect = document.getElementById('ai-difficulty');


const winningMessage = () => `${playerNames[currentPlayer]} Wins!`;
const drawMessage = () => `Game ended in a Draw!`;
const currentPlayerTurn = () => `${playerNames[currentPlayer]}'s turn`;


function initializeGame() {
    gameActive = true;
    currentPlayer = 'X';
    gameState = ['', '', '', '', '', '', '', '', ''];
    statusDisplay.textContent = currentPlayerTurn();
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'win-highlight');
        cell.addEventListener('click', handleCellClick);
    });
    updatePlayerDisplay();
}


function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-cell-index'));


    if (gameState[clickedCellIndex] !== '' || !gameActive) {
        return;
    }


    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();


    if (isAgainstAI && gameActive && currentPlayer === 'O') {
        setTimeout(() => {
            makeAIMove();
        }, 700);
    }
}


function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;

    if (currentPlayer === 'X') {
        clickedCell.textContent = 'X';
        clickedCell.classList.add('x');
    } else {
        clickedCell.textContent = '';
        clickedCell.classList.add('o');
    }


    clickedCell.style.animation = 'cellFill 0.3s forwards';
}


function handleResultValidation() {
    let roundWon = false;
    let winLine = null;


    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];

        if (
            gameState[a] !== '' &&
            gameState[a] === gameState[b] &&
            gameState[a] === gameState[c]
        ) {
            roundWon = true;
            winLine = [a, b, c];
            break;
        }
    }


    if (roundWon) {
        gameActive = false;
        highlightWinningCells(winLine);
        incrementScore(currentPlayer);
        setTimeout(() => {
            showWinModal(winningMessage());
        }, 1000);
        return;
    }


    const roundDraw = !gameState.includes('');
    if (roundDraw) {
        gameActive = false;
        setTimeout(() => {
            showWinModal(drawMessage());
        }, 1000);
        return;
    }


    changePlayer();
}


function highlightWinningCells(winLine) {
    winLine.forEach(index => {
        document.querySelector(`[data-cell-index="${index}"]`).classList.add('win-highlight');
    });
}


function changePlayer() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusDisplay.textContent = currentPlayerTurn();
    updatePlayerDisplay();
}


function updatePlayerDisplay() {
    if (currentPlayer === 'X') {
        playerXDisplay.classList.add('active');
        playerODisplay.classList.remove('active');
    } else {
        playerXDisplay.classList.remove('active');
        playerODisplay.classList.add('active');
    }
}


function incrementScore(player) {
    scores[player]++;
    if (player === 'X') {
        playerXScore.textContent = scores[player];
    } else {
        playerOScore.textContent = scores[player];
    }
}


function showWinModal(message) {
    winnerMessage.textContent = message;
    winModal.classList.add('active');
}


function makeAIMove() {
    if (!gameActive) return;

    let cellIndex;

    switch (aiDifficulty) {
        case 'easy':
            cellIndex = getRandomEmptyCell();
            break;
        case 'hard':
            cellIndex = getBestMove();
            break;
        case 'medium':
        default:

            if (Math.random() > 0.5) {
                cellIndex = getBestMove();
            } else {
                cellIndex = getRandomEmptyCell();
            }
            break;
    }

    if (cellIndex !== null) {
        const cell = document.querySelector(`[data-cell-index="${cellIndex}"]`);
        handleCellPlayed(cell, cellIndex);
        handleResultValidation();
    }
}


function getRandomEmptyCell() {
    const emptyCells = gameState
        .map((val, idx) => val === '' ? idx : null)
        .filter(val => val !== null);

    if (emptyCells.length === 0) return null;

    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}


function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = null;


    for (let i = 0; i < gameState.length; i++) {
        if (gameState[i] === '') {

            gameState[i] = 'O';


            let score = minimax(gameState, 0, false);


            gameState[i] = '';


            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}


function minimax(board, depth, isMaximizing) {

    const winner = checkWinner(board);
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (!board.includes('')) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                let score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                let score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}


function checkWinner(board) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}


function resetGame() {
    gameActive = true;
    currentPlayer = 'X';
    gameState = ['', '', '', '', '', '', '', '', ''];
    statusDisplay.textContent = currentPlayerTurn();
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'win-highlight');
        cell.style.animation = '';
    });
    updatePlayerDisplay();
    winModal.classList.remove('active');
}


function resetScore() {
    scores = { X: 0, O: 0 };
    playerXScore.textContent = '0';
    playerOScore.textContent = '0';
}


function applySettings() {
    playerNames.X = player1NameInput.value || 'Player 1';
    playerNames.O = player2NameInput.value || 'Player 2';

    isAgainstAI = aiOpponentCheckbox.checked;
    aiDifficulty = aiDifficultySelect.value;


    playerXDisplay.querySelector('.player-name').textContent = playerNames.X;
    playerODisplay.querySelector('.player-name').textContent = playerNames.O;

    statusDisplay.textContent = currentPlayerTurn();

    settingsPanel.classList.remove('active');


    resetGame();
}


function animateGameBoard() {

    cells.forEach((cell, index) => {
        cell.style.opacity = '0';
        cell.style.transform = 'scale(0.8)';

        setTimeout(() => {
            cell.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            cell.style.opacity = '1';
            cell.style.transform = 'scale(1)';
        }, 100 + (index * 50));
    });


    playerXDisplay.style.opacity = '0';
    playerXDisplay.style.transform = 'translateX(-20px)';
    playerODisplay.style.opacity = '0';
    playerODisplay.style.transform = 'translateX(20px)';

    setTimeout(() => {
        playerXDisplay.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        playerXDisplay.style.opacity = '1';
        playerXDisplay.style.transform = 'translateX(0)';

        playerODisplay.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        playerODisplay.style.opacity = '1';
        playerODisplay.style.transform = 'translateX(0)';
    }, 300);


    const controls = document.querySelector('.game-controls');
    controls.style.opacity = '0';

    setTimeout(() => {
        controls.style.transition = 'opacity 0.5s ease';
        controls.style.opacity = '1';
    }, 600);
}


document.addEventListener('DOMContentLoaded', () => {

    initializeGame();


    resetGameButton.addEventListener('click', resetGame);
    resetScoreButton.addEventListener('click', resetScore);
    newGameButton.addEventListener('click', resetGame);


    settingsToggle.addEventListener('click', () => {
        settingsPanel.classList.toggle('active');
    });


    document.addEventListener('click', (event) => {
        if (!settingsPanel.contains(event.target) && !settingsToggle.contains(event.target)) {
            settingsPanel.classList.remove('active');
        }
    });


    applySettingsButton.addEventListener('click', applySettings);


    aiOpponentCheckbox.addEventListener('change', () => {
        aiDifficultySelect.disabled = !aiOpponentCheckbox.checked;
    });


    cells.forEach(cell => {
        cell.addEventListener('mouseenter', () => {
            if (gameState[cell.getAttribute('data-cell-index')] === '' && gameActive) {
                cell.style.transform = 'scale(1.05)';
                cell.style.boxShadow = '0 0 15px rgba(255, 255, 255, 0.2)';


                if (currentPlayer === 'X') {
                    cell.style.backgroundImage = "linear-gradient(45deg, rgba(233, 69, 96, 0.1) 0%, rgba(233, 69, 96, 0.05) 100%)";
                } else {
                    cell.style.backgroundImage = "linear-gradient(45deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.05) 100%)";
                }
            }
        });

        cell.addEventListener('mouseleave', () => {
            cell.style.transform = '';
            cell.style.boxShadow = '';
            cell.style.backgroundImage = '';
        });
    });


    animateGameBoard();
});