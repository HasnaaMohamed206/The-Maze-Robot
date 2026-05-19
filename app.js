const GRID_SIZE = 20;
const CELL_SIZE = 30;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

// Game State
let gameState = {
    episode: 0,
    steps: 0,
    totalReward: 0,
    isRunning: false,
    isPaused: false,
    speed: 50,
    timeElapsed: 0,
    rewardHistory: [],
    successHistory: [],
    logs: [],
    robotPos: { row: 0, col: 0 },
};

// Canvas and Context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_SIZE;
canvas.height = CANVAS_SIZE;

// Maze Environment Data
const OBSTACLES = [
    [0, 5], [1, 7], [2, 10], [3, 4],
    [4, 12], [5, 8], [6, 15], [7, 3],
    [8, 9], [9, 14], [10, 6], [11, 11],
    [12, 17], [13, 2], [14, 13], [15, 7],
    [16, 18], [17, 5], [18, 10] 
];

const TRAPS = [
    [2, 2], [5, 5], [7, 12], [10, 10], [13, 15], [16, 4]
];

const START = [0, 0];
const GOAL = [19, 19];

// Colors
const COLORS = {
    empty: '#1e293b',
    obstacle: '#374151',
    trap: '#7f1d1d',
    start: '#3b82f6',
    goal: '#10b981',
    robot: '#fbbf24',
    border: '#475569'
};

// Charts
let rewardChart = null;
let successChart = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeCharts();
    drawGrid();
    attachEventListeners();
    updateUI();
});

function initializeCharts() {
    const rewardCtx = document.getElementById('rewardChart').getContext('2d');
    const successCtx = document.getElementById('successChart').getContext('2d');

    rewardChart = new Chart(rewardCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Reward Over Time',
                data: [],
                borderColor: '#fbbf24',
                backgroundColor: 'rgba(251, 191, 36, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 3,
                pointBackgroundColor: '#fbbf24'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { labels: { color: '#cbd5e1' } }
            },
            scales: {
                y: {
                    ticks: { color: '#94a3b8' },
                    grid: { color: '#334155' }
                },
                x: {
                    ticks: { color: '#94a3b8' },
                    grid: { color: '#334155' }
                }
            }
        }
    });

    successChart = new Chart(successCtx, {
        type: 'doughnut',
        data: {
            labels: ['Successful', 'Failed'],
            datasets: [{
                data: [0, 0],
                backgroundColor: ['#10b981', '#ef4444'],
                borderColor: ['#059669', '#dc2626'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { labels: { color: '#cbd5e1' } }
            }
        }
    });
}

function drawGrid() {
    // Clear canvas
    ctx.fillStyle = COLORS.empty;
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid lines
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 0.5;

    for (let i = 0; i <= GRID_SIZE; i++) {
        const pos = i * CELL_SIZE;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, CANVAS_SIZE);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(CANVAS_SIZE, pos);
        ctx.stroke();
    }

    // Draw obstacles
    OBSTACLES.forEach(([row, col]) => {
        drawCell(row, col, COLORS.obstacle, '🧱');
    });

    // Draw traps
    TRAPS.forEach(([row, col]) => {
        drawCell(row, col, COLORS.trap, '💧');
    });

    // Draw start
    drawCell(START[0], START[1], COLORS.start, '🚀');

    // Draw goal
    drawCell(GOAL[0], GOAL[1], COLORS.goal, '🎯');

    // Draw robot
    drawRobot(gameState.robotPos.row, gameState.robotPos.col);
}

function drawCell(row, col, backgroundColor, emoji) {
    const x = col * CELL_SIZE;
    const y = row * CELL_SIZE;

    ctx.fillStyle = backgroundColor;
    ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);

    if (emoji) {
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, x + CELL_SIZE / 2, y + CELL_SIZE / 2);
    }
}

function drawRobot(row, col) {
    const x = col * CELL_SIZE;
    const y = row * CELL_SIZE;

    ctx.fillStyle = COLORS.robot;
    ctx.beginPath();
    ctx.arc(x + CELL_SIZE / 2, y + CELL_SIZE / 2, CELL_SIZE / 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🤖', x + CELL_SIZE / 2, y + CELL_SIZE / 2);
}

function attachEventListeners() {
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('resetBtn').addEventListener('click', resetGame);
    document.getElementById('speedSlider').addEventListener('input', updateSpeed);
}

function startGame() {
    if (!gameState.isRunning) {
        gameState.episode++;
        gameState.isRunning = true;
        gameState.isPaused = false;
        gameState.steps = 0;
        gameState.totalReward = 0;
        gameState.logs = [];
        updateUI();
        gameLoop();
    }
}

function togglePause() {
    if (gameState.isRunning) {
        gameState.isPaused = !gameState.isPaused;
        updateUI();

        if (!gameState.isPaused) {
            gameLoop();
        }
    }
}

function resetGame() {
    gameState.steps = 0;
    gameState.totalReward = 0;
    gameState.isRunning = false;
    gameState.isPaused = false;
    gameState.timeElapsed = 0;
    gameState.robotPos = { row: 0, col: 0 };
    gameState.logs = [];

    addLog('Episode ' + gameState.episode + ' Reset');
    drawGrid();
    updateUI();
}

function updateSpeed(event) {
    gameState.speed = parseInt(event.target.value);
    document.getElementById('speedLabel').textContent = gameState.speed + '%';
}

function gameLoop() {
    if (!gameState.isRunning || gameState.isPaused) {
        return;
    }

    // Calculate delay based on speed (inverse relationship)
    const delay = Math.max(100, 1000 - gameState.speed * 9);

    // Move robot randomly or based on ML prediction
    moveRobot();

    setTimeout(() => {
        if (gameState.isRunning && !gameState.isPaused) {
            gameLoop();
        }
    }, delay);
}

async function moveRobot() {

    const row = gameState.robotPos.row;
    const col = gameState.robotPos.col;

    const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            state: [row, col]
        })
    });

    const data = await response.json();

    const action = data.action;

    let newRow = row;
    let newCol = col;
    let reward = -1;
    let info = "";

    switch (action) {
        case 0:
            newRow = Math.max(0, row - 1);
            info = "⬆️ Move UP";
            break;

        case 1:
            newRow = Math.min(GRID_SIZE - 1, row + 1);
            info = "⬇️ Move DOWN";
            break;

        case 2:
            newCol = Math.max(0, col - 1);
            info = "⬅️ Move LEFT";
            break;

        case 3:
            newCol = Math.min(GRID_SIZE - 1, col + 1);
            info = "➡️ Move RIGHT";
            break;
    }

    // Check for collisions
    const newPos = [newRow, newCol];

    if (OBSTACLES.some(obs => obs[0] === newRow && obs[1] === newCol)) {
        reward = -10;
        info += ' - Hit obstacle!';
        addLog(info);
        gameState.steps++;
        gameState.totalReward += reward;
        gameState.rewardHistory.push(gameState.totalReward);
        drawGrid();
        return;
    }

    if (TRAPS.some(trap => trap[0] === newRow && trap[1] === newCol)) {
        reward = -20;
        info += ' - Fell into trap!';
        addLog(info);
        gameState.steps++;
        gameState.totalReward += reward;
        gameState.rewardHistory.push(gameState.totalReward);
        drawGrid();
        return;
    }

    if (newRow === GOAL[0] && newCol === GOAL[1]) {
        reward = 100;
        info += ' - Goal found!';
        gameState.robotPos = { row: newRow , col: newCol };
        addLog(info);

        gameState.steps++;
        gameState.totalReward += reward;
        gameState.rewardHistory.push(gameState.totalReward);
        gameState.successHistory.push(1);

        updateCharts();
        drawGrid();
        endEpisode(true);
        return;
    }

    gameState.robotPos = { row: newRow, col: newCol };
    gameState.steps++;
    gameState.totalReward += reward;
    gameState.rewardHistory.push(gameState.totalReward);

    addLog(info);
    updateUI();
    drawGrid();
}

function endEpisode(success) {
    if (success) {
        gameState.successHistory.push(1);
        addLog('✅ Episode Complete!');
    } else {
        gameState.successHistory.push(0);
        addLog('❌ Episode Failed!');
    }

    gameState.isRunning = false;
    updateCharts();
    updateUI();
}

function addLog(message) {
    const timestamp = new Date().toLocaleTimeString();
    gameState.logs.unshift(`[${timestamp}] ${message}`);

    if (gameState.logs.length > 20) {
        gameState.logs.pop();
    }

    updateLogs();
}

function updateLogs() {
    const logContainer = document.getElementById('logContainer');
    
    if (gameState.logs.length === 0) {
        logContainer.innerHTML = '<p class="empty-logs">No actions yet...</p>';
        return;
    }

    logContainer.innerHTML = gameState.logs
        .map(log => `<div class="log-entry">${log}</div>`)
        .join('');
}

function updateCharts() {
    if (rewardChart && gameState.rewardHistory.length > 0) {
        const labels = gameState.rewardHistory.map((_, i) => i + 1);
        rewardChart.data.labels = labels;
        rewardChart.data.datasets[0].data = gameState.rewardHistory;
        rewardChart.update();
    }

    if (successChart && gameState.successHistory.length > 0) {
        const successCount = gameState.successHistory.filter(x => x === 1).length;
        const failureCount = gameState.successHistory.filter(x => x === 0).length;
        successChart.data.datasets[0].data = [successCount, failureCount];
        successChart.update();
    }
}

function updateUI() {
    document.getElementById('episodeDisplay').textContent = gameState.episode;
    document.getElementById('stepsDisplay').textContent = gameState.steps;
    document.getElementById('rewardDisplay').textContent = gameState.totalReward;
    document.getElementById('timeDisplay').textContent = formatTime(gameState.timeElapsed);
    document.getElementById('speedLabel').textContent = gameState.speed + '%';

    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');

    if (gameState.isRunning && !gameState.isPaused) {
        statusDot.className = 'status-dot running';
        statusText.textContent = 'Running';
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
    } else if (gameState.isPaused) {
        statusDot.className = 'status-dot paused';
        statusText.textContent = 'Paused';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = false;
    } else {
        statusDot.className = 'status-dot';
        statusText.textContent = 'Stopped';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
    }

    // Update reward color
    const rewardDisplay = document.getElementById('rewardDisplay');
    if (gameState.totalReward >= 0) {
        rewardDisplay.style.color = '#10b981';
    } else {
        rewardDisplay.style.color = '#ef4444';
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Update timer
setInterval(() => {
    if (gameState.isRunning && !gameState.isPaused) {
        gameState.timeElapsed++;
        updateUI();
    }
}, 1000);