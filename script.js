const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const restartBtn = document.getElementById("restartBtn");

let frames = 0;
let score = 0;
let isGameOver = false;

const GRAVITY = 0.37;
const FLAP = -6;
const PIPE_WIDTH = 50;
const PIPE_GAP = 120;

// 🔹 IMÁGENES INTEGRADAS 🔹
const bgImg = new Image();
bgImg.src = "https://i.postimg.cc/13qFkKGM/Fondo-del-juego.jpg";

const birdImg = new Image();
birdImg.src = "https://i.postimg.cc/1zKVZGBG/pajarraco.png";

const pipeImg = new Image();
pipeImg.src = "https://i.postimg.cc/J0YhzKHq/edificio-huevon.png";
// 🔹 FIN DE IMÁGENES 🔹

const bird = {
  x: 50,
  y: 150,
  width: 30, // tamaño visual en el juego
  height: 30,
  velocity: 0,
  update() {
    this.velocity += GRAVITY;
    this.y += this.velocity;

    // Límite inferior
    if (this.y + this.height > canvas.height) {
      this.y = canvas.height - this.height;
      triggerGameOver();
    }

    // Límite superior
    if (this.y < 0) {
      this.y = 0;
      this.velocity = 0;
    }
  },
  draw() {
    // Dibuja la imagen del pájaro
    ctx.drawImage(birdImg, this.x, this.y, this.width, this.height);

    // OPCIONAL: mostrar hitbox para depurar
    // ctx.strokeStyle = "red";
    // ctx.strokeRect(this.x, this.y, this.width, this.height);
  },
  flap() {
    this.velocity = FLAP;
  },
  reset() {
    this.y = 150;
    this.velocity = 0;
  }
};

let pipes = [];

function spawnPipe() {
  const topHeight = Math.floor(Math.random() * (canvas.height - PIPE_GAP - 100)) + 20;
  pipes.push({
    x: canvas.width,
    top: topHeight,
    bottom: canvas.height - topHeight - PIPE_GAP
  });
}

function updatePipes() {
  for (let i = 0; i < pipes.length; i++) {
    const pipe = pipes[i];
    pipe.x -= 2;

    // Colisión
    if (
      bird.x < pipe.x + PIPE_WIDTH &&
      bird.x + bird.width > pipe.x &&
      (
        bird.y < pipe.top ||
        bird.y + bird.height > pipe.top + PIPE_GAP
      )
    ) {
      triggerGameOver();
      return;
    }

    // Si salió de la pantalla
    if (pipe.x + PIPE_WIDTH < 0) {
      pipes.splice(i, 1);
      score++;
      scoreDisplay.textContent = score;
      i--;
    }
  }

  if (frames % 100 === 0) {
    spawnPipe();
  }
}

function drawPipes() {
  for (const pipe of pipes) {
    // Dibuja los tubos arriba y abajo
    ctx.drawImage(pipeImg, pipe.x, pipe.top - pipeImg.height, PIPE_WIDTH, pipeImg.height);
    ctx.drawImage(pipeImg, pipe.x, pipe.top + PIPE_GAP, PIPE_WIDTH, pipeImg.height);
  }
}

function triggerGameOver() {
  if (!isGameOver) {
    isGameOver = true;
    restartBtn.style.display = "inline-block";
  }
}

function resetGame() {
  isGameOver = false;
  frames = 0;
  score = 0;
  pipes = [];
  bird.reset();
  scoreDisplay.textContent = score;
  restartBtn.style.display = "none";
  loop();
}

function loop() {
  if (isGameOver) return;

  frames++;

  // Dibuja el fondo
  ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

  bird.update();
  bird.draw();

  updatePipes();
  drawPipes();

  requestAnimationFrame(loop);
}

// Eventos
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !isGameOver) {
    bird.flap();
  }
});

document.addEventListener("click", () => {
  if (!isGameOver) {
    bird.flap();
  }
});

restartBtn.addEventListener("click", resetGame);

// Inicia el juego
spawnPipe();
loop();