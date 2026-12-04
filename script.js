const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 400;

let player = {
    x: 100,
    y: 300,
    size: 30,
    speed: 5,
    gravity: 1
};

let score = 0;
let running = false;

function drawPlayer() {
    ctx.fillStyle = "#00eaff";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#00eaff";

    ctx.fillRect(
        player.x,
        player.y,
        player.size,
        player.size
    );

    ctx.shadowBlur = 0;
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPlayer();

    if (running) {
        player.y += player.gravity;

        if (player.y + player.size >= canvas.height) {
            player.y = canvas.height - player.size;
        }

        requestAnimationFrame(gameLoop);
    }
}

document.addEventListener("keydown", function(event) {
    if (event.code === "Space") {
        player.gravity *= -1;
    }

    if (event.code === "ArrowRight") {
        player.x += player.speed;
    }

    if (event.code === "ArrowLeft") {
        player.x -= player.speed;
    }
});

running = true;
gameLoop();