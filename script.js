const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const timeText = document.getElementById("time");
const levelText = document.getElementById("level");
const gravityText = document.getElementById("gravity");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const overlayButton = document.getElementById("overlayButton");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
const soundBtn = document.getElementById("soundBtn");

const W = canvas.width = 900;
const H = canvas.height = 450;

let player;
let obstacles;
let score = 0;
let time = 0;
let level = 1;
let gravity = 1;

let running = false;
let gameOver = false;
let soundOn = true;

let obstacleTimer = 0;
let lastTime = 0;
let animationId = null;
let elapsed = 0;

const keys = {};

function resetGame() {
    player = {
        x: 100,
        y: H - 75,
        size: 30,
        speed: 300,
        velocityY: 0
    };

    obstacles = [];
    score = 0;
    time = 0;
    level = 1;
    gravity = 1;
    obstacleTimer = 0;
    elapsed = 0;
    gameOver = false;

    updateDashboard();
    draw();
}

function updateDashboard() {
    scoreText.textContent = Math.floor(score);
    timeText.textContent = Math.floor(time);
    levelText.textContent = String(level).padStart(2, "0");
    gravityText.textContent = gravity === 1 ? "DOWN" : "UP";
}

function flipGravity() {
    if (!running) return;

    gravity *= -1;
    player.velocityY = gravity * 120;
    updateDashboard();
    playSound(450);
}

function playSound(frequency) {
    if (!soundOn) return;

    try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.frequency.value = frequency;
        gain.gain.value = 0.05;

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.1);
        oscillator.onended = () => audio.close();
    } catch (error) {
        console.log("Audio unavailable");
    }
}

function createObstacle() {
    const height = 35 + Math.random() * 45;

    obstacles.push({
        x: W,
        width: 25 + Math.random() * 20,
        height: height,
        y: gravity === 1 ? H - height : 0
    });
}

function drawBackground() {
    ctx.fillStyle = "#080817";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(0,234,255,0.12)";
    ctx.lineWidth = 1;

    for (let x = 0; x < W; x += 45) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
    }

    for (let y = 0; y < H; y += 45) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
    }

    ctx.fillStyle = "#7b2cff";
    ctx.fillRect(0, H - 5, W, 5);
    ctx.fillRect(0, 0, W, 5);
}

function drawPlayer() {
    ctx.save();

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#00eaff";
    ctx.fillStyle = "#00eaff";

    ctx.fillRect(
        player.x,
        player.y,
        player.size,
        player.size
    );

    ctx.restore();
}

function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#ff267e";
        ctx.fillStyle = "#ff267e";

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.restore();
    });
}

function draw() {
    drawBackground();
    drawObstacles();
    drawPlayer();
}

function checkCollision(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.size > b.x &&
        a.y < b.y + b.height &&
        a.y + a.size > b.y
    );
}

function endGame() {
    running = false;
    gameOver = true;

    overlayTitle.textContent = "GAME OVER!";
    overlayText.textContent =
        "Your score: " + Math.floor(score);

    overlayButton.textContent = "PLAY AGAIN";
    overlay.style.display = "flex";

    playSound(150);
}

function update(delta) {
    if (!running) return;

    time += delta;
    score += delta * 10;

    level = Math.floor(score / 100) + 1;

    const speed = 260 + level * 25;

    // Player movement
    if (keys.ArrowRight || keys.KeyD) {
        player.x += player.speed * delta;
    }

    if (keys.ArrowLeft || keys.KeyA) {
        player.x -= player.speed * delta;
    }

    player.x = Math.max(
        0,
        Math.min(W - player.size, player.x)
    );

    // Gravity movement
    player.velocityY += gravity * 1000 * delta;
    player.y += player.velocityY * delta;

    // Top and bottom boundaries
    if (player.y + player.size >= H) {
        player.y = H - player.size;
        player.velocityY = 0;
    }

    if (player.y <= 0) {
        player.y = 0;
        player.velocityY = 0;
    }

    // Create obstacles
    obstacleTimer += delta;

    if (obstacleTimer > Math.max(0.65, 1.4 - level * 0.05)) {
        createObstacle();
        obstacleTimer = 0;
    }

    // Move obstacles
    obstacles.forEach(obstacle => {
        obstacle.x -= speed * delta;

        if (checkCollision(player, obstacle)) {
            endGame();
        }
    });

    obstacles = obstacles.filter(
        obstacle => obstacle.x + obstacle.width > 0
    );

    updateDashboard();
}

function gameLoop(timestamp) {
    if (!running) return;

    const delta = Math.min(
        (timestamp - lastTime) / 1000,
        0.04
    );

    lastTime = timestamp;

    update(delta);
    draw();

    if (running) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

function startGame() {
    if (running) return;

    if (gameOver) {
        resetGame();
    }

    running = true;
    overlay.style.display = "none";

    lastTime = performance.now();

    animationId = requestAnimationFrame(gameLoop);
}

function pauseGame() {
    if (!running) return;

    running = false;
    cancelAnimationFrame(animationId);

    overlayTitle.textContent = "GAME PAUSED";
    overlayText.textContent = "Press resume to continue.";
    overlayButton.textContent = "RESUME";
    overlay.style.display = "flex";
}

function restartGame() {
    running = false;
    cancelAnimationFrame(animationId);

    resetGame();

    overlayTitle.textContent = "DEFY GRAVITY";
    overlayText.textContent =
        "Run, switch gravity and avoid obstacles!";
    overlayButton.textContent = "START GAME";
    overlay.style.display = "flex";
}

// Buttons
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
restartBtn.addEventListener("click", restartGame);
overlayButton.addEventListener("click", startGame);

// Sound
soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "SOUND ON" : "SOUND OFF";
});

// Keyboard controls
document.addEventListener("keydown", event => {
    keys[event.code] = true;

    if (event.code === "Space") {
        event.preventDefault();
        flipGravity();
    }

    if (event.code === "KeyP") {
        running ? pauseGame() : startGame();
    }
});

document.addEventListener("keyup", event => {
    keys[event.code] = false;
});

// Mobile controls
document.getElementById("leftBtn")
    .addEventListener("pointerdown", () => {
        keys.ArrowLeft = true;
    });

document.getElementById("leftBtn")
    .addEventListener("pointerup", () => {
        keys.ArrowLeft = false;
    });

document.getElementById("rightBtn")
    .addEventListener("pointerdown", () => {
        keys.ArrowRight = true;
    });

document.getElementById("rightBtn")
    .addEventListener("pointerup", () => {
        keys.ArrowRight = false;
    });

document.getElementById("flipBtn")
    .addEventListener("click", flipGravity);

// Initial screen
resetGame();
draw();
