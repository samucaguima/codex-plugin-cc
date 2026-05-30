/*
 * Família Dinossauro — Hora do Jantar
 * Um jogo básico de "pegar a comida" tematizado nos Sinclair.
 *
 * Objetivo: controlar o Baby Sinclair para pegar a comida que cai
 * (🍗 🥩 🍰) e desviar das frigideiras (🍳). Cada comida pega vale
 * pontos; cada frigideira pega ou comida perdida custa uma vida.
 */

(function () {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  // Elementos da interface
  const scoreEl = document.getElementById("score");
  const livesEl = document.getElementById("lives");
  const bestEl = document.getElementById("best");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const startBtn = document.getElementById("start-btn");

  // Tipos de itens que caem
  const FOODS = ["🍗", "🥩", "🍰", "🍔", "🍖", "🥚"];
  const HAZARD = "🍳"; // frigideira do Baby — "Não é a mamãe!"

  const BEST_KEY = "dino-family-best";

  // Estado do jogo
  let state = {
    running: false,
    score: 0,
    lives: 3,
    items: [],
    spawnTimer: 0,
    spawnInterval: 70, // frames entre spawns
    speed: 2.2,
    best: Number(localStorage.getItem(BEST_KEY) || 0),
  };

  // O Baby (jogador)
  const baby = {
    w: 64,
    h: 64,
    x: W / 2 - 32,
    y: H - 80,
    speed: 7,
  };

  const keys = { left: false, right: false };
  let pointerX = null;

  bestEl.textContent = state.best;

  // ---- Entrada do usuário ----
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") keys.left = true;
    if (e.key === "ArrowRight") keys.right = true;
  });
  document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") keys.left = false;
    if (e.key === "ArrowRight") keys.right = false;
  });

  function setPointerFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const scale = W / rect.width;
    pointerX = (clientX - rect.left) * scale;
  }
  canvas.addEventListener("mousemove", setPointerFromEvent);
  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    setPointerFromEvent(e);
  }, { passive: false });
  canvas.addEventListener("touchstart", setPointerFromEvent);
  canvas.addEventListener("mouseleave", () => { pointerX = null; });

  startBtn.addEventListener("click", startGame);

  // ---- Lógica do jogo ----
  function startGame() {
    state.running = true;
    state.score = 0;
    state.lives = 3;
    state.items = [];
    state.spawnTimer = 0;
    state.spawnInterval = 70;
    state.speed = 2.2;
    baby.x = W / 2 - baby.w / 2;
    pointerX = null;
    overlay.classList.add("hidden");
    updateHud();
    requestAnimationFrame(loop);
  }

  function endGame() {
    state.running = false;
    if (state.score > state.best) {
      state.best = state.score;
      localStorage.setItem(BEST_KEY, String(state.best));
      bestEl.textContent = state.best;
    }
    overlayTitle.textContent = "Fim de jogo! 🦴";
    overlayText.innerHTML =
      `O Baby comeu <strong>${state.score}</strong> ponto(s) de comida.<br />` +
      (state.score >= state.best && state.score > 0
        ? "🏆 Novo recorde! A Fran está orgulhosa!"
        : "Tente de novo — o jantar ainda não acabou!");
    startBtn.textContent = "🔁 Jogar de novo";
    overlay.classList.remove("hidden");
  }

  function spawnItem() {
    const isHazard = Math.random() < 0.22; // ~22% de chance de frigideira
    const emoji = isHazard
      ? HAZARD
      : FOODS[Math.floor(Math.random() * FOODS.length)];
    const size = 38;
    state.items.push({
      x: Math.random() * (W - size),
      y: -size,
      size,
      emoji,
      hazard: isHazard,
      vy: state.speed + Math.random() * 1.5,
    });
  }

  function updateBaby() {
    if (pointerX !== null) {
      // Segue o ponteiro/toque suavemente
      const target = pointerX - baby.w / 2;
      baby.x += (target - baby.x) * 0.35;
    }
    if (keys.left) baby.x -= baby.speed;
    if (keys.right) baby.x += baby.speed;
    baby.x = Math.max(0, Math.min(W - baby.w, baby.x));
  }

  function intersects(item) {
    return (
      item.x < baby.x + baby.w - 8 &&
      item.x + item.size > baby.x + 8 &&
      item.y + item.size > baby.y + 10 &&
      item.y < baby.y + baby.h
    );
  }

  function update() {
    updateBaby();

    state.spawnTimer++;
    if (state.spawnTimer >= state.spawnInterval) {
      state.spawnTimer = 0;
      spawnItem();
    }

    for (let i = state.items.length - 1; i >= 0; i--) {
      const item = state.items[i];
      item.y += item.vy;

      if (intersects(item)) {
        if (item.hazard) {
          state.lives--;
        } else {
          state.score++;
          // Aumenta a dificuldade conforme a pontuação sobe
          if (state.score % 5 === 0) {
            state.speed += 0.4;
            state.spawnInterval = Math.max(28, state.spawnInterval - 4);
          }
        }
        state.items.splice(i, 1);
        if (state.lives <= 0) return endGame();
        continue;
      }

      if (item.y > H) {
        // Comida perdida custa vida; frigideira perdida tudo bem
        if (!item.hazard) {
          state.lives--;
          if (state.lives <= 0) {
            state.items.splice(i, 1);
            return endGame();
          }
        }
        state.items.splice(i, 1);
      }
    }

    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = state.score;
    livesEl.textContent = state.lives;
  }

  // ---- Renderização ----
  function drawBackground() {
    ctx.clearRect(0, 0, W, H);
    // Chão / "tapete" da casa dos Sinclair
    ctx.fillStyle = "rgba(121, 85, 72, 0.35)";
    ctx.fillRect(0, H - 30, W, 30);
  }

  function drawBaby() {
    ctx.font = "56px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Baby Sinclair representado por um dinossauro bebê
    ctx.fillText("🦕", baby.x + baby.w / 2, baby.y + baby.h / 2);
  }

  function drawItems() {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const item of state.items) {
      ctx.font = item.size + "px serif";
      ctx.fillText(item.emoji, item.x + item.size / 2, item.y + item.size / 2);
    }
  }

  function loop() {
    if (!state.running) return;
    update();
    if (!state.running) return; // pode ter terminado dentro do update
    drawBackground();
    drawItems();
    drawBaby();
    requestAnimationFrame(loop);
  }

  // Desenha uma cena inicial estática atrás do overlay
  drawBackground();
  drawBaby();
})();
