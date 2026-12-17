---
layout: default
title: "Funnel Pacman"
description: "Play Funnel Pacman right in your browser on desktop or mobile. Collect all the dots, dodge ghosts, and grab Funnel power-ups."
permalink: /pacman/
---

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{{ '/assets/pacman/styles.css' | relative_url }}">

<div class="pacman-container">
  <h1 class="f2 lh-title mt0 mb3">Funnel Pacman</h1>

  <div class="fp-game" data-funnel-pacman data-asset-base="{{ '/assets/pacman' | relative_url }}">
    <div class="fp-hud">
      <div class="fp-stats">
        <div class="fp-stat">Score <strong data-score>0</strong></div>
        <div class="fp-stat">Best <strong data-high>0</strong></div>
        <div class="fp-stat">Dots <strong data-dots>0</strong></div>
        <div class="fp-stat">Lives <span class="fp-lives" data-lives></span></div>
      </div>
      <div class="fp-actions">
        <button type="button" class="fp-icon-btn" data-pause>Pause</button>
        <button type="button" class="fp-icon-btn" data-mute aria-pressed="false">Sound: On</button>
      </div>
    </div>

    <div class="fp-power-bar-wrap" data-power-wrap aria-hidden="true">
      <div class="fp-power-bar" data-power-bar></div>
    </div>

    <div class="fp-stage">
      <canvas tabindex="0" aria-label="Funnel Pacman game board"></canvas>
      <div class="fp-overlay" data-overlay>
        <h2 data-overlay-title>Funnel Pacman</h2>
        <p data-overlay-text>Collect all the dots and dodge the ghosts. Grab Funnel power-ups to turn the tables!</p>
        <button type="button" class="fp-primary-btn" data-overlay-btn>Start Game</button>
      </div>
    </div>

    <div class="fp-controls" aria-label="Touch direction controls">
      <div class="fp-dpad">
        <button type="button" class="fp-dpad-btn fp-dpad-up" data-dir="up" aria-label="Move up">▲</button>
        <button type="button" class="fp-dpad-btn fp-dpad-left" data-dir="left" aria-label="Move left">◀</button>
        <button type="button" class="fp-dpad-btn fp-dpad-right" data-dir="right" aria-label="Move right">▶</button>
        <button type="button" class="fp-dpad-btn fp-dpad-down" data-dir="down" aria-label="Move down">▼</button>
      </div>
      <p class="fp-touch-hint">Use the D-pad or swipe directly on the board</p>
    </div>
  </div>

  <div class="game-instructions">
    <h2>How to Play</h2>
    <p><strong>Desktop:</strong> Use the arrow keys (← ↑ ↓ →) or WASD to move, and Space or P to pause.</p>
    <p><strong>Mobile:</strong> Swipe directly on the board or use the on-screen D-pad.</p>
    <p>Collect all the dots to clear the level. You have 3 lives—grab Funnel power-ups as they appear to turn ghosts blue and eat them for bonus points!</p>
  </div>
</div>

<script src="{{ '/assets/pacman/game.js' | relative_url }}" defer></script>

<style>
.pacman-container {
  max-width: 960px;
  margin: 0 auto 2rem;
  padding: 0 0.5rem;
  text-align: center;
}

.game-instructions {
  margin-top: 1.5rem;
  padding: 1.25rem 1.5rem;
  background: #f5f9f6;
  border: 1px solid #d7e2dc;
  border-radius: 10px;
  text-align: left;
}

.game-instructions h2 {
  color: #013f33;
  margin: 0 0 0.75rem;
  font-size: 1.25rem;
}

.game-instructions p {
  margin: 0 0 0.6rem;
  line-height: 1.55;
  font-size: 0.98rem;
  color: #0e131f;
}

.game-instructions p:last-child {
  margin-bottom: 0;
}
</style>
