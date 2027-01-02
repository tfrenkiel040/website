(() => {
  const LOGICAL_W = 1200;
  const LOGICAL_H = 600;
  const CELL = 35;
  // Center the 23-column x 3-row FUNNEL wordmark cleanly in the 1200x600 board
  const LOGO_COLS = 23;
  const LOGO_ROWS = 3;
  const LOGO_X = (LOGICAL_W - LOGO_COLS * CELL) / 2 + CELL / 2;
  const LOGO_Y = (LOGICAL_H - LOGO_ROWS * CELL) / 2 + CELL / 2;
  const BLOCK_W = 7 * CELL;

  const gridPos = (col, row) => ({ x: LOGO_X + col * CELL, y: LOGO_Y + row * CELL });

  // Iconic FUNNEL geometric wordmark (sharp 3x3 squares + circles)
  const FUNNEL_LOGO = [
    // F (cols 0..2)
    { ...gridPos(0, 0), type: "square" },
    { ...gridPos(2, 0), type: "square" },
    { ...gridPos(0, 1), type: "square" },
    { ...gridPos(1, 1), type: "circle" },
    { ...gridPos(0, 2), type: "square" },
    // U (cols 4..6)
    { ...gridPos(4, 0), type: "square" },
    { ...gridPos(6, 0), type: "square" },
    { ...gridPos(4, 1), type: "square" },
    { ...gridPos(6, 1), type: "square" },
    { ...gridPos(5, 2), type: "circle" },
    { ...gridPos(6, 2), type: "square" },
    // N (cols 8..10)
    { ...gridPos(8, 0), type: "square" },
    { ...gridPos(9, 0), type: "circle" },
    { ...gridPos(8, 1), type: "square" },
    { ...gridPos(10, 1), type: "square" },
    { ...gridPos(8, 2), type: "square" },
    { ...gridPos(10, 2), type: "square" },
    // N (cols 12..14)
    { ...gridPos(12, 0), type: "square" },
    { ...gridPos(13, 0), type: "circle" },
    { ...gridPos(12, 1), type: "square" },
    { ...gridPos(14, 1), type: "square" },
    { ...gridPos(12, 2), type: "square" },
    { ...gridPos(14, 2), type: "square" },
    // E (cols 16..18)
    { ...gridPos(17, 0), type: "square" },
    { ...gridPos(18, 0), type: "square" },
    { ...gridPos(16, 1), type: "circle" },
    { ...gridPos(17, 2), type: "square" },
    { ...gridPos(18, 2), type: "square" },
    // L (cols 20..22)
    { ...gridPos(20, 0), type: "square" },
    { ...gridPos(20, 1), type: "square" },
    { ...gridPos(20, 2), type: "square" },
    { ...gridPos(21, 2), type: "square" },
    { ...gridPos(22, 2), type: "circle" },
  ];

  // Outer border walls
  const BORDER_WALLS = [
    { x: 14, y: LOGICAL_H / 2, width: 28, height: LOGICAL_H },
    { x: LOGICAL_W - 14, y: LOGICAL_H / 2, width: 28, height: LOGICAL_H },
    { x: LOGICAL_W / 2, y: 14, width: LOGICAL_W, height: 28 },
    { x: LOGICAL_W / 2, y: LOGICAL_H - 14, width: LOGICAL_W, height: 28 },
  ];

  // Symmetric interior bumper walls around the Funnel logo
  const INNER_WALLS = [
    { x: LOGICAL_W / 2, y: 145, width: BLOCK_W + 160, height: 20 },
    { x: LOGICAL_W / 2, y: LOGICAL_H - 145, width: BLOCK_W + 160, height: 20 },
    { x: 135, y: 145, width: 20, height: 105 },
    { x: LOGICAL_W - 135, y: 145, width: 20, height: 105 },
    { x: 135, y: LOGICAL_H - 145, width: 20, height: 105 },
    { x: LOGICAL_W - 135, y: LOGICAL_H - 145, width: 20, height: 105 },
  ];

  const ALL_WALLS = [
    ...FUNNEL_LOGO.map((w) => ({ x: w.x, y: w.y, width: CELL, height: CELL })),
    ...BORDER_WALLS,
    ...INNER_WALLS,
  ];

  const DIRS = {
    right: { dx: 1, dy: 0, angle: 0 },
    down: { dx: 0, dy: 1, angle: Math.PI / 2 },
    left: { dx: -1, dy: 0, angle: Math.PI },
    up: { dx: 0, dy: -1, angle: -Math.PI / 2 },
  };
  const DIR_LIST = [DIRS.right, DIRS.down, DIRS.left, DIRS.up];

  const HIGH_SCORE_KEY = "funnel_pacman_high_score_v1";

  function collidesWithWall(x, y, radius) {
    for (let i = 0; i < ALL_WALLS.length; i++) {
      const w = ALL_WALLS[i];
      if (
        x + radius > w.x - w.width / 2 &&
        x - radius < w.x + w.width / 2 &&
        y + radius > w.y - w.height / 2 &&
        y - radius < w.y + w.height / 2
      ) {
        return true;
      }
    }
    return false;
  }

  function circlesOverlap(x1, y1, r1, x2, y2, r2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const sum = r1 + r2;
    return dx * dx + dy * dy < sum * sum;
  }

  function createDots() {
    const dots = [];
    for (let x = 60; x <= LOGICAL_W - 60; x += 44) {
      for (let y = 60; y <= LOGICAL_H - 60; y += 44) {
        if (!collidesWithWall(x, y, 22)) {
          // Leave Pacman spawn spot clear
          if (circlesOverlap(x, y, 6, 85, LOGICAL_H / 2, 26)) continue;
          dots.push({ x, y, size: 5, isEaten: false });
        }
      }
    }
    return dots;
  }

  function createGhosts(level) {
    const baseSpeed = 122 + (level - 1) * 14;
    return [
      { x: LOGICAL_W - 75, y: 75, homeX: LOGICAL_W - 75, homeY: 75, size: 17, speed: baseSpeed + 10, dir: DIRS.left, respawnTimer: 0, color: "#f86c54", scatterBias: 0.15 },
      { x: 75, y: 75, homeX: 75, homeY: 75, size: 17, speed: baseSpeed, dir: DIRS.right, respawnTimer: 0, color: "#ff94e4", scatterBias: 0.25 },
      { x: LOGICAL_W - 75, y: LOGICAL_H - 75, homeX: LOGICAL_W - 75, homeY: LOGICAL_H - 75, size: 17, speed: baseSpeed - 6, dir: DIRS.up, respawnTimer: 0, color: "#1cb1f3", scatterBias: 0.3 },
      { x: 75, y: LOGICAL_H - 75, homeX: 75, homeY: LOGICAL_H - 75, size: 17, speed: baseSpeed - 10, dir: DIRS.up, respawnTimer: 0, color: "#ffb852", scatterBias: 0.35 },
    ];
  }

  // Lightweight Web Audio API sound effects (zero external asset weight)
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastChomp = 0;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freq, endFreq, duration, type = "sine", gainVal = 0.08) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    chomp() {
      const now = performance.now();
      if (now - this.lastChomp < 85) return;
      this.lastChomp = now;
      this.tone(320, 480, 0.06, "triangle", 0.05);
    }

    powerUp() {
      this.tone(440, 880, 0.22, "sine", 0.09);
      setTimeout(() => this.tone(660, 1100, 0.2, "sine", 0.08), 110);
    }

    eatGhost() {
      this.tone(520, 1200, 0.16, "square", 0.06);
    }

    loseLife() {
      this.tone(420, 110, 0.35, "sawtooth", 0.07);
    }

    win() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((f, idx) => {
        setTimeout(() => this.tone(f, f, 0.16, "triangle", 0.08), idx * 110);
      });
    }
  }

  function initFunnelPacman(container) {
    if (!container) return;

    const basePath = container.dataset.assetBase || "/assets/pacman";
    const canvas = container.querySelector("canvas");
    const ctx = canvas.getContext("2d");

    const scoreEl = container.querySelector("[data-score]");
    const highEl = container.querySelector("[data-high]");
    const dotsEl = container.querySelector("[data-dots]");
    const livesEl = container.querySelector("[data-lives]");
    const pauseBtn = container.querySelector("[data-pause]");
    const muteBtn = container.querySelector("[data-mute]");
    const powerBarWrap = container.querySelector("[data-power-wrap]");
    const powerBar = container.querySelector("[data-power-bar]");
    const overlay = container.querySelector("[data-overlay]");
    const overlayTitle = container.querySelector("[data-overlay-title]");
    const overlayText = container.querySelector("[data-overlay-text]");
    const overlayBtn = container.querySelector("[data-overlay-btn]");

    const sfx = new SoundFX();

    // Preload the 4 Funnel SVG power-up icons
    const powerIcons = [1, 2, 3, 4].map((num) => {
      const img = new Image();
      img.src = `${basePath}/svgs/${num}.svg`;
      return img;
    });

    // Resize canvas backing store cleanly for HiDPI displays
    function configureCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    configureCanvas();
    window.addEventListener("resize", configureCanvas);

    let highScore = 0;
    try {
      highScore = parseInt(localStorage.getItem(HIGH_SCORE_KEY) || "0", 10) || 0;
    } catch (_) {
      highScore = 0;
    }

    const state = {
      status: "ready", // ready | playing | paused | gameover | won
      score: 0,
      level: 1,
      lives: 3,
      dots: createDots(),
      dotsRemaining: 0,
      pacman: {
        x: 85,
        y: LOGICAL_H / 2,
        size: 18,
        speed: 225,
        dir: DIRS.right,
        nextDir: null,
        mouthPhase: 0,
        invulnTimer: 0,
      },
      ghosts: createGhosts(1),
      powerUp: {
        x: LOGICAL_W / 2,
        y: 80,
        size: 22,
        active: false,
        spawnTimer: 12,
        imageIndex: 0,
        pulse: 0,
      },
      poweredTimer: 0,
      poweredDuration: 10,
      ghostCombo: 0,
      popups: [],
    };
    state.dotsRemaining = state.dots.length;

    function updateHUD() {
      if (state.score > highScore) {
        highScore = state.score;
        try {
          localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
        } catch (_) {}
      }
      scoreEl.textContent = String(state.score);
      highEl.textContent = String(highScore);
      dotsEl.textContent = String(state.dotsRemaining);

      livesEl.innerHTML = "";
      for (let i = 0; i < state.lives; i++) {
        const span = document.createElement("span");
        span.className = "fp-life-icon";
        span.setAttribute("aria-hidden", "true");
        livesEl.appendChild(span);
      }
      livesEl.setAttribute("aria-label", `${state.lives} lives remaining`);

      if (state.poweredTimer > 0) {
        powerBarWrap.classList.add("active");
        const pct = Math.max(0, Math.min(100, (state.poweredTimer / state.poweredDuration) * 100));
        powerBar.style.width = `${pct}%`;
      } else {
        powerBarWrap.classList.remove("active");
        powerBar.style.width = "0%";
      }
    }

    function showOverlay(title, text, btnText, isCoral = false) {
      overlayTitle.textContent = title;
      overlayText.textContent = text;
      overlayBtn.textContent = btnText;
      overlayBtn.classList.toggle("coral", isCoral);
      overlay.classList.remove("hidden");
    }

    function hideOverlay() {
      overlay.classList.add("hidden");
    }

    function resetPositions() {
      state.pacman.x = 85;
      state.pacman.y = LOGICAL_H / 2;
      state.pacman.dir = DIRS.right;
      state.pacman.nextDir = null;
      state.pacman.invulnTimer = 2.0;
      state.ghosts = createGhosts(state.level);
      state.poweredTimer = 0;
      state.ghostCombo = 0;
    }

    function startNewGame(nextLevel = false) {
      if (nextLevel) {
        state.level += 1;
      } else {
        state.score = 0;
        state.level = 1;
        state.lives = 3;
      }
      state.dots = createDots();
      state.dotsRemaining = state.dots.length;
      state.powerUp.active = false;
      state.powerUp.spawnTimer = 12;
      state.popups = [];
      resetPositions();
      state.pacman.invulnTimer = 1.0;
      state.status = "playing";
      pauseBtn.textContent = "Pause";
      hideOverlay();
      updateHUD();
      canvas.focus({ preventScroll: true });
    }

    function togglePause() {
      if (state.status === "playing") {
        state.status = "paused";
        pauseBtn.textContent = "Resume";
        showOverlay("Paused", "Take a breather. Ready to keep cleaning up the data?", "Resume");
      } else if (state.status === "paused") {
        state.status = "playing";
        pauseBtn.textContent = "Pause";
        hideOverlay();
        canvas.focus({ preventScroll: true });
      }
    }

    function spawnPowerUp() {
      // Pick a guaranteed open spot away from walls and Pacman
      for (let attempt = 0; attempt < 60; attempt++) {
        const x = 80 + Math.random() * (LOGICAL_W - 160);
        const y = 75 + Math.random() * (LOGICAL_H - 150);
        if (
          !collidesWithWall(x, y, state.powerUp.size + 10) &&
          !circlesOverlap(x, y, 80, state.pacman.x, state.pacman.y, 40)
        ) {
          state.powerUp.x = x;
          state.powerUp.y = y;
          state.powerUp.active = true;
          state.powerUp.imageIndex = (state.powerUp.imageIndex + 1) % powerIcons.length;
          return;
        }
      }
      // Safe fallback spot at top-center corridor
      state.powerUp.x = LOGICAL_W / 2;
      state.powerUp.y = 75;
      state.powerUp.active = true;
    }

    function setDesiredDirection(dir) {
      if (state.status === "ready") {
        startNewGame(false);
      }
      if (state.status !== "playing") return;
      state.pacman.nextDir = dir;
    }

    function tryTurnPacman(pac, step) {
      if (!pac.nextDir) return;
      const nd = pac.nextDir;
      const testDist = Math.max(step, 4);

      // Direct turn check
      if (!collidesWithWall(pac.x + nd.dx * testDist, pac.y + nd.dy * testDist, pac.size)) {
        pac.dir = nd;
        pac.nextDir = null;
        return;
      }

      // Gentle corner-assist: nudge up to 14px perpendicular if an opening is right beside us
      const maxNudge = 14;
      for (let offset = 2; offset <= maxNudge; offset += 2) {
        if (nd.dx !== 0) {
          if (!collidesWithWall(pac.x + nd.dx * testDist, pac.y - offset, pac.size) && !collidesWithWall(pac.x, pac.y - offset, pac.size)) {
            pac.y -= Math.min(offset, step * 1.4);
            if (!collidesWithWall(pac.x + nd.dx * testDist, pac.y, pac.size)) {
              pac.dir = nd;
              pac.nextDir = null;
            }
            return;
          }
          if (!collidesWithWall(pac.x + nd.dx * testDist, pac.y + offset, pac.size) && !collidesWithWall(pac.x, pac.y + offset, pac.size)) {
            pac.y += Math.min(offset, step * 1.4);
            if (!collidesWithWall(pac.x + nd.dx * testDist, pac.y, pac.size)) {
              pac.dir = nd;
              pac.nextDir = null;
            }
            return;
          }
        } else {
          if (!collidesWithWall(pac.x - offset, pac.y + nd.dy * testDist, pac.size) && !collidesWithWall(pac.x - offset, pac.y, pac.size)) {
            pac.x -= Math.min(offset, step * 1.4);
            if (!collidesWithWall(pac.x, pac.y + nd.dy * testDist, pac.size)) {
              pac.dir = nd;
              pac.nextDir = null;
            }
            return;
          }
          if (!collidesWithWall(pac.x + offset, pac.y + nd.dy * testDist, pac.size) && !collidesWithWall(pac.x + offset, pac.y, pac.size)) {
            pac.x += Math.min(offset, step * 1.4);
            if (!collidesWithWall(pac.x, pac.y + nd.dy * testDist, pac.size)) {
              pac.dir = nd;
              pac.nextDir = null;
            }
            return;
          }
        }
      }
    }

    function chooseGhostDirection(ghost, fleeing) {
      const lookAhead = 22;
      const valid = DIR_LIST.filter((d) => !collidesWithWall(ghost.x + d.dx * lookAhead, ghost.y + d.dy * lookAhead, ghost.size));
      if (valid.length === 0) {
        // Fallback: smaller step check
        const near = DIR_LIST.filter((d) => !collidesWithWall(ghost.x + d.dx * 6, ghost.y + d.dy * 6, ghost.size));
        return near.length ? near[Math.floor(Math.random() * near.length)] : ghost.dir;
      }

      // Avoid reversing direction unless it's the only way out
      const nonReverse = valid.filter((d) => !(d.dx === -ghost.dir.dx && d.dy === -ghost.dir.dy));
      const choices = nonReverse.length ? nonReverse : valid;

      if (Math.random() < ghost.scatterBias) {
        return choices[Math.floor(Math.random() * choices.length)];
      }

      let best = choices[0];
      let bestScore = fleeing ? -Infinity : Infinity;
      for (const d of choices) {
        const nx = ghost.x + d.dx * 40;
        const ny = ghost.y + d.dy * 40;
        const distSq = (nx - state.pacman.x) ** 2 + (ny - state.pacman.y) ** 2;
        if (fleeing ? distSq > bestScore : distSq < bestScore) {
          bestScore = distSq;
          best = d;
        }
      }
      return best;
    }

    function updateGhost(ghost, dt) {
      if (ghost.respawnTimer > 0) {
        ghost.respawnTimer = Math.max(0, ghost.respawnTimer - dt);
        return;
      }

      const fleeing = state.poweredTimer > 0;
      const speed = fleeing ? ghost.speed * 0.72 : ghost.speed;
      const step = speed * dt;
      const nx = ghost.x + ghost.dir.dx * step;
      const ny = ghost.y + ghost.dir.dy * step;

      if (collidesWithWall(nx, ny, ghost.size)) {
        ghost.dir = chooseGhostDirection(ghost, fleeing);
      } else {
        ghost.x = nx;
        ghost.y = ny;
        // Periodically reconsider direction at open corridors
        if (Math.random() < dt * 1.4) {
          ghost.dir = chooseGhostDirection(ghost, fleeing);
        }
      }
    }

    function addPopup(x, y, text, color = "#013f33") {
      state.popups.push({ x, y, text, color, life: 0.9 });
    }

    function update(dt) {
      if (state.status !== "playing") return;

      const pac = state.pacman;
      if (pac.invulnTimer > 0) {
        pac.invulnTimer = Math.max(0, pac.invulnTimer - dt);
      }

      const step = pac.speed * dt;
      tryTurnPacman(pac, step);

      const nx = pac.x + pac.dir.dx * step;
      const ny = pac.y + pac.dir.dy * step;
      if (!collidesWithWall(nx, ny, pac.size)) {
        pac.x = nx;
        pac.y = ny;
        pac.mouthPhase += dt * 14;
      }

      // Power-up spawn & countdown
      if (state.poweredTimer > 0) {
        state.poweredTimer = Math.max(0, state.poweredTimer - dt);
        if (state.poweredTimer === 0) {
          state.ghostCombo = 0;
        }
      }

      if (!state.powerUp.active) {
        state.powerUp.spawnTimer -= dt;
        if (state.powerUp.spawnTimer <= 0) {
          spawnPowerUp();
        }
      } else {
        state.powerUp.pulse += dt * 4;
        if (circlesOverlap(pac.x, pac.y, pac.size, state.powerUp.x, state.powerUp.y, state.powerUp.size)) {
          state.powerUp.active = false;
          state.powerUp.spawnTimer = 18;
          state.poweredTimer = state.poweredDuration;
          state.ghostCombo = 0;
          state.score += 50;
          addPopup(state.powerUp.x, state.powerUp.y, "+50", "#1e40af");
          sfx.powerUp();
        }
      }

      // Eat dots
      let ateDot = false;
      for (let i = 0; i < state.dots.length; i++) {
        const dot = state.dots[i];
        if (!dot.isEaten && circlesOverlap(pac.x, pac.y, pac.size, dot.x, dot.y, dot.size)) {
          dot.isEaten = true;
          state.dotsRemaining -= 1;
          state.score += 10;
          ateDot = true;
        }
      }
      if (ateDot) sfx.chomp();

      // Check win
      if (state.dotsRemaining <= 0) {
        state.status = "won";
        sfx.win();
        updateHUD();
        showOverlay(
          "You cleaned up the messy data!",
          `Level ${state.level} complete — Score: ${state.score}`,
          `Play Level ${state.level + 1}`,
          true
        );
        return;
      }

      // Update ghosts & collisions
      for (let i = 0; i < state.ghosts.length; i++) {
        const g = state.ghosts[i];
        updateGhost(g, dt);

        if (g.respawnTimer === 0 && circlesOverlap(pac.x, pac.y, pac.size - 3, g.x, g.y, g.size - 3)) {
          if (state.poweredTimer > 0) {
            state.ghostCombo += 1;
            const bonus = 200 * Math.pow(2, Math.min(state.ghostCombo - 1, 3));
            state.score += bonus;
            addPopup(g.x, g.y, `+${bonus}`, "#f86c54");
            g.x = g.homeX;
            g.y = g.homeY;
            g.respawnTimer = 4.0;
            sfx.eatGhost();
          } else if (pac.invulnTimer <= 0) {
            state.lives -= 1;
            sfx.loseLife();
            if (state.lives <= 0) {
              state.status = "gameover";
              updateHUD();
              showOverlay("Game Over", `Final Score: ${state.score} • High Score: ${highScore}`, "Play Again");
              return;
            }
            resetPositions();
            break;
          }
        }
      }

      // Floating score popups
      for (let i = state.popups.length - 1; i >= 0; i--) {
        state.popups[i].y -= dt * 36;
        state.popups[i].life -= dt;
        if (state.popups[i].life <= 0) {
          state.popups.splice(i, 1);
        }
      }

      updateHUD();
    }

    function drawWalls() {
      // Funnel logo blocks: crisp sharp-cornered squares (flush with no seams) + circles
      ctx.fillStyle = "#013f33";
      for (const b of FUNNEL_LOGO) {
        if (b.type === "square") {
          ctx.fillRect(Math.floor(b.x - CELL / 2), Math.floor(b.y - CELL / 2), CELL + 0.5, CELL + 0.5);
        } else {
          ctx.beginPath();
          ctx.arc(b.x, b.y, CELL / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Border & interior bumper walls (distinct dark charcoal so the Funnel green logo stands out)
      ctx.fillStyle = "#0e131f";
      for (const w of BORDER_WALLS) {
        ctx.fillRect(w.x - w.width / 2, w.y - w.height / 2, w.width, w.height);
      }
      for (const w of INNER_WALLS) {
        ctx.fillRect(w.x - w.width / 2, w.y - w.height / 2, w.width, w.height);
      }
    }

    function drawDots() {
      ctx.fillStyle = "#738b85";
      for (const d of state.dots) {
        if (!d.isEaten) {
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawPowerUp() {
      const p = state.powerUp;
      if (!p.active) return;
      const scale = 1 + Math.sin(p.pulse) * 0.1;
      const r = p.size * scale;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = "rgba(185, 217, 185, 0.55)";
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.fill();

      const img = powerIcons[p.imageIndex];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -r, -r, r * 2, r * 2);
      } else {
        ctx.fillStyle = "#f86c54";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawPacman() {
      const pac = state.pacman;
      // Blink gently while briefly invulnerable after respawn
      if (pac.invulnTimer > 0 && Math.floor(pac.invulnTimer * 10) % 2 === 0) {
        return;
      }
      const mouth = 0.08 + Math.abs(Math.sin(pac.mouthPhase)) * 0.58;

      ctx.save();
      ctx.translate(pac.x, pac.y);
      ctx.rotate(pac.dir.angle);

      ctx.beginPath();
      ctx.arc(0, 0, pac.size, mouth, Math.PI * 2 - mouth);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = state.poweredTimer > 0 ? "#ffb703" : "#ffd700";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#0e131f";
      ctx.stroke();

      // Eye (positioned cleanly regardless of facing direction)
      ctx.fillStyle = "#0e131f";
      ctx.beginPath();
      ctx.arc(pac.size * 0.25, -pac.size * 0.45, pac.size * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawGhosts() {
      const frightened = state.poweredTimer > 0;
      const flashing = frightened && state.poweredTimer < 3 && Math.floor(state.poweredTimer * 7) % 2 === 0;

      for (const g of state.ghosts) {
        ctx.save();
        ctx.translate(g.x, g.y);

        if (g.respawnTimer > 0) {
          ctx.globalAlpha = 0.25;
        }

        // Classic ghost body
        ctx.fillStyle = frightened ? (flashing ? "#ffffff" : "#1e40af") : g.color;
        ctx.beginPath();
        ctx.arc(0, -2, g.size, Math.PI, 0, false);
        ctx.lineTo(g.size, g.size * 0.75);
        const wave = g.size / 3;
        ctx.quadraticCurveTo(g.size * 0.66, g.size * 1.05, g.size * 0.33, g.size * 0.75);
        ctx.quadraticCurveTo(0, g.size * 1.05, -g.size * 0.33, g.size * 0.75);
        ctx.quadraticCurveTo(-g.size * 0.66, g.size * 1.05, -g.size, g.size * 0.75);
        ctx.closePath();
        ctx.fill();

        if (flashing) {
          ctx.strokeStyle = "#1e40af";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Eyes
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-g.size * 0.32, -g.size * 0.22, g.size * 0.26, 0, Math.PI * 2);
        ctx.arc(g.size * 0.32, -g.size * 0.22, g.size * 0.26, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = frightened ? "#f86c54" : "#0e131f";
        const px = g.dir.dx * (g.size * 0.1);
        const py = g.dir.dy * (g.size * 0.1);
        ctx.beginPath();
        ctx.arc(-g.size * 0.32 + px, -g.size * 0.22 + py, g.size * 0.13, 0, Math.PI * 2);
        ctx.arc(g.size * 0.32 + px, -g.size * 0.22 + py, g.size * 0.13, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    function drawPopups() {
      ctx.save();
      ctx.font = 'bold 20px "Funnel Display", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const p of state.popups) {
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }

    function render() {
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      drawWalls();
      drawDots();
      drawPowerUp();
      drawPacman();
      drawGhosts();
      drawPopups();
    }

    // Main animation loop (delta-time normalized for 60Hz / 120Hz / 144Hz)
    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      update(dt);
      render();
      requestAnimationFrame(loop);
    }

    // Keyboard controls (Arrow keys + WASD + Space/P to pause)
    window.addEventListener("keydown", (e) => {
      const keyMap = {
        ArrowRight: DIRS.right,
        d: DIRS.right,
        D: DIRS.right,
        ArrowDown: DIRS.down,
        s: DIRS.down,
        S: DIRS.down,
        ArrowLeft: DIRS.left,
        a: DIRS.left,
        A: DIRS.left,
        ArrowUp: DIRS.up,
        w: DIRS.up,
        W: DIRS.up,
      };

      if (keyMap[e.key]) {
        e.preventDefault();
        setDesiredDirection(keyMap[e.key]);
      } else if (e.key === " " || e.key === "p" || e.key === "P") {
        if (state.status === "playing" || state.status === "paused") {
          e.preventDefault();
          togglePause();
        }
      }
    });

    // Touch swipe controls directly on the canvas stage
    const stage = container.querySelector(".fp-stage");
    let touchStartX = 0;
    let touchStartY = 0;

    stage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    stage.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - touchStartX;
        const dy = e.touches[0].clientY - touchStartY;
        const threshold = 18;
        if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

        if (Math.abs(dx) > Math.abs(dy)) {
          setDesiredDirection(dx > 0 ? DIRS.right : DIRS.left);
        } else {
          setDesiredDirection(dy > 0 ? DIRS.down : DIRS.up);
        }
        // Reset anchor so continuous swiping without lifting works smoothly
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    // On-screen D-pad controls
    container.querySelectorAll("[data-dir]").forEach((btn) => {
      const dir = DIRS[btn.dataset.dir];
      if (!dir) return;
      const trigger = (e) => {
        e.preventDefault();
        btn.classList.add("pressed");
        setDesiredDirection(dir);
      };
      const release = () => btn.classList.remove("pressed");

      btn.addEventListener("pointerdown", trigger);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointerleave", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        setDesiredDirection(dir);
      });
    });

    // HUD & overlay buttons
    overlayBtn.addEventListener("click", () => {
      if (state.status === "paused") {
        togglePause();
      } else if (state.status === "won") {
        startNewGame(true);
      } else {
        startNewGame(false);
      }
    });

    pauseBtn.addEventListener("click", togglePause);

    muteBtn.addEventListener("click", () => {
      sfx.muted = !sfx.muted;
      muteBtn.textContent = sfx.muted ? "Sound: Off" : "Sound: On";
      muteBtn.setAttribute("aria-pressed", String(sfx.muted));
    });

    updateHUD();
    showOverlay("Funnel Pacman", "Collect all the dots and dodge the ghosts. Grab Funnel power-ups to turn the tables!", "Start Game");
    requestAnimationFrame(loop);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-funnel-pacman]").forEach(initFunnelPacman);
  });
})();
