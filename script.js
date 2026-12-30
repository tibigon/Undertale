const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

// ==========================================
// 1. 高音質ミキサー搭載サウンドエンジン（音被り完全解消）
// ==========================================
const Assets = {
  audioCtx: null,
  bgmGain: null,
  seGain: null,
  delayNode: null,

  unlockAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();

      // BGM用チャンネル（少し奥に配置して効果音と分離）
      this.bgmGain = this.audioCtx.createGain();
      this.bgmGain.gain.value = 0.26;
      this.bgmGain.connect(this.audioCtx.destination);

      // 効果音用チャンネル（手前でクリアに鳴る）
      this.seGain = this.audioCtx.createGain();
      this.seGain.gain.value = 0.36;
      this.seGain.connect(this.audioCtx.destination);

      // BGMリード用の空間エコー（ディレイ）
      this.delayNode = this.audioCtx.createDelay();
      this.delayNode.delayTime.value = 0.18;
      const feedback = this.audioCtx.createGain();
      feedback.gain.value = 0.22;
      this.delayNode.connect(feedback);
      feedback.connect(this.delayNode);
      this.delayNode.connect(this.bgmGain);
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  },

  // 効果音（BGMと別チャンネル＆別音色で音被りゼロ）
  playSE(key, freq = 440, type = "square", duration = 0.05) {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    if (key === "move") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(540, now);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      duration = 0.032;
    } else if (key === "select") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.setValueAtTime(1080, now + 0.03);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      duration = 0.075;
    } else if (key === "sans_voice") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(96 + Math.random() * 10, now);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      duration = 0.042;
    } else if (key === "heal") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.06);
      osc.frequency.setValueAtTime(783.99, now + 0.12);
      osc.frequency.setValueAtTime(1046.50, now + 0.18);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      duration = 0.32;
    } else if (key === "blaster") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + duration);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    } else if (key === "hurt") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.linearRampToValueAtTime(65, now + 0.045);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      duration = 0.045;
    } else if (key === "slash") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      duration = 0.18;
    } else {
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    }

    osc.connect(gain);
    gain.connect(this.seGain);
    osc.start(now);
    osc.stop(now + duration);
  },

  playBgmLead(freq, duration, useEcho = true) {
    if (!this.audioCtx || freq <= 0) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const filter = this.audioCtx.createBiquadFilter();
    const gain = this.audioCtx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    if (useEcho) gain.connect(this.delayNode);

    osc.start(now);
    osc.stop(now + duration);
  },

  playBgmBass(freq, duration) {
    if (!this.audioCtx || freq <= 0) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const filter = this.audioCtx.createBiquadFilter();
    const gain = this.audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(450, now);

    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(now);
    osc.stop(now + duration);
  },

  playDrum(type) {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    if (type === "kick") {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.09);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === "snare") {
      const bufSize = this.audioCtx.sampleRate * 0.09;
      const buf = this.audioCtx.createBuffer(1, bufSize, this.audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = this.audioCtx.createBufferSource();
      noise.buffer = buf;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 800;

      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      noise.start(now);
    }
  },

  playBGM() { startFullMegalovania(); },
  stopBGM() { stopFullMegalovania(); }
};

// ==========================================
// 2. フル展開アレンジ版 Megalovania（イントロ→Aメロ→ハモリ→サビ）
// ==========================================
let bgmTimer = null;
let bgmStep = 0;

function startFullMegalovania() {
  if (bgmTimer) return;

  const partA = [
    293.66, 293.66, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
    261.63, 261.63, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
    246.94, 246.94, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
    233.08, 233.08, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0
  ];

  const partB = [
    698.46, 0, 698.46, 0, 698.46, 0, 698.46, 0, 659.25, 0, 659.25, 0, 587.33, 0, 0, 0,
    698.46, 0, 698.46, 0, 698.46, 0, 783.99, 0, 880.00, 0, 783.99, 0, 698.46, 0, 587.33, 0,
    698.46, 0, 698.46, 0, 698.46, 0, 783.99, 0, 880.00, 0, 1046.50, 0, 880.00, 0, 783.99, 0,
    659.25, 0, 659.25, 0, 659.25, 0, 587.33, 0, 523.25, 0, 587.33, 0, 659.25, 0, 0, 0
  ];

  const bassLine = [
    73.42, 0, 73.42, 73.42, 0, 73.42, 0, 73.42, 73.42, 0, 73.42, 0, 73.42, 0, 73.42, 73.42,
    65.41, 0, 65.41, 65.41, 0, 65.41, 0, 65.41, 65.41, 0, 65.41, 0, 65.41, 0, 65.41, 65.41,
    61.74, 0, 61.74, 61.74, 0, 61.74, 0, 61.74, 61.74, 0, 61.74, 0, 61.74, 0, 61.74, 61.74,
    58.27, 0, 58.27, 58.27, 0, 58.27, 0, 58.27, 58.27, 0, 58.27, 0, 58.27, 0, 58.27, 58.27
  ];

  bgmStep = 0;
  bgmTimer = setInterval(() => {
    if (gameState === "GAMEOVER" || isSansSleeping || !Assets.audioCtx) return;

    const section = Math.floor(bgmStep / 64) % 4;
    const step = bgmStep % 64;

    if (section === 0) {
      if (partA[step] > 0) Assets.playBgmLead(partA[step], 0.14, true);
    } else if (section === 1 || section === 2) {
      if (partA[step] > 0) Assets.playBgmLead(partA[step], 0.13, true);
      if (section === 2 && partA[step] > 0) Assets.playBgmLead(partA[step] * 2, 0.11, false);
      if (bassLine[step] > 0) Assets.playBgmBass(bassLine[step], 0.14);
      if (step % 4 === 0) Assets.playDrum("kick");
      if (step % 8 === 4) Assets.playDrum("snare");
    } else {
      if (partB[step] > 0) Assets.playBgmLead(partB[step], 0.22, true);
      if (bassLine[step] > 0) Assets.playBgmBass(bassLine[step], 0.14);
      if (step % 4 === 0) Assets.playDrum("kick");
      if (step % 8 === 4) Assets.playDrum("snare");
    }

    bgmStep++;
  }, 122);
}

function stopFullMegalovania() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

// ==========================================
// 3. 完全ピクセル統一描画ヘルパー
// ==========================================
function drawPixelRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelBox(x, y, w, h) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  drawPixelRect(rx - 4, ry - 4, rw + 8, rh + 8, "#ffffff");
  drawPixelRect(rx, ry, rw, rh, "#000000");
}

function drawPixelSpeechBubble(x, y, w, h, text) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  drawPixelRect(rx + 4, ry, w - 8, h, "#ffffff");
  drawPixelRect(rx + 2, ry + 2, w - 4, h - 4, "#ffffff");
  drawPixelRect(rx, ry + 4, w, h - 8, "#ffffff");

  drawPixelRect(rx - 4, ry + 24, 4, 12, "#ffffff");
  drawPixelRect(rx - 8, ry + 26, 4, 8, "#ffffff");
  drawPixelRect(rx - 12, ry + 28, 4, 4, "#ffffff");

  ctx.fillStyle = "#000000";
  ctx.font = 'bold 16px "MS Gothic", monospace';
  ctx.textBaseline = "top";
  text.split("\n").forEach((line, i) => {
    ctx.fillText(line, rx + 14, ry + 12 + i * 21);
  });
}

function drawPixelCommandButtons(selectedIndex, showHeartCursor) {
  const labels = ["たたかう", "こうどう", "アイテム", "みのがす"];
  const btnW = 110;
  const btnH = 42;
  const startX = 32;
  const gap = 155;
  const y = 432;

  for (let i = 0; i < 4; i++) {
    const bx = startX + i * gap;
    const isSelected = i === selectedIndex;
    const color = isSelected ? "#ffff00" : "#ff7f27";

    drawPixelRect(bx, y, btnW, 2, color);
    drawPixelRect(bx, y + btnH - 2, btnW, 2, color);
    drawPixelRect(bx, y, 2, btnH, color);
    drawPixelRect(bx + btnW - 2, y, 2, btnH, color);

    if (isSelected && showHeartCursor) {
      drawHeart(bx + 14, y + 21, "#ff0000", 12);
    } else {
      drawCommandIcon(i, bx + 10, y + 13, color);
    }

    ctx.fillStyle = color;
    ctx.font = 'bold 19px "MS Gothic", monospace';
    ctx.textBaseline = "top";
    ctx.fillText(labels[i], bx + 28, y + 11);
  }
}

function drawCommandIcon(type, x, y, color) {
  if (type === 0) {
    for (let i = 0; i < 10; i++) drawPixelRect(x + 12 - i, y + 2 + i, 2, 2, color);
    drawPixelRect(x + 2, y + 10, 6, 2, color);
    drawPixelRect(x + 4, y + 8, 2, 6, color);
  } else if (type === 1) {
    drawPixelRect(x + 2, y + 5, 4, 6, color);
    drawPixelRect(x + 8, y + 3, 2, 10, color);
    drawPixelRect(x + 12, y + 1, 2, 14, color);
  } else if (type === 2) {
    drawPixelRect(x + 4, y + 2, 6, 2, color);
    drawPixelRect(x + 2, y + 5, 10, 9, color);
    drawPixelRect(x + 6, y + 8, 2, 4, "#000000");
  } else if (type === 3) {
    for (let i = 0; i < 10; i++) {
      drawPixelRect(x + 2 + i, y + 3 + i, 2, 2, color);
      drawPixelRect(x + 11 - i, y + 3 + i, 2, 2, color);
    }
  }
}

function drawHeart(cx, cy, color, size = 12) {
  const x = Math.round(cx - size / 2);
  const y = Math.round(cy - size / 2);
  drawPixelRect(x + 2, y, 3, 3, color);
  drawPixelRect(x + size - 5, y, 3, 3, color);
  drawPixelRect(x, y + 2, size, 5, color);
  drawPixelRect(x + 2, y + 7, size - 4, 3, color);
  drawPixelRect(x + 4, y + 10, size - 8, 2, color);
}
// ==========================================
// 4. 高精細モノクロサンズ描画（本家スプライト完全準拠）
// ==========================================
const sansHeadMap = [
  "..........BBBBBBBBBB..........",
  "........BBWWWWWWWWWWBB........",
  "......BBWWWWWWWWWWWWWWBB......",
  ".....BWWWWWWWWWWWWWWWWWWB.....",
  "....BWWWWWWWWWWWWWWWWWWWWB....",
  "....BWWWWWWWWWWWWWWWWWWWWB....",
  "....BWWBBBBBBWWWWBBBBBBWWB....",
  "....BWWBBWWBBWWWWBBWWBBWWB....",
  "....BWWBBBBBBWWWWBBBBBBWWB....",
  "....BWWWWWWWWBBBBWWWWWWWWB....",
  "...BWWWWWWWWWBBBBWWWWWWWWWB...",
  "...BWWBWWWWWWWWWWWWWWWWBWWB...",
  "....BWWBBBBBBBBBBBBBBBBWWB....",
  ".....BBWWBWWBWWBWWBWWBWBB.....",
  ".......BBWWWWWWWWWWWWBB.......",
  ".........BBBBBBBBBBBB........."
];

const sansBodyMap = [
  "......BBBBBBBBBBBBBBBBBB......",
  "....BBWWWWWWWWBBBBWWWWWWBB....",
  "...BWWBBBBWWWWWWWWWWWWBBBBW...",
  "..BWWB....BWWWBWWBWWWB....BW..",
  ".BWWB.....BWWWWWWWWWWB.....BW.",
  ".BWWB.....BWWWBWWBWWWB.....BW.",
  ".BWWB.....BWWWWWWWWWWB.....BW.",
  "..BWWB....BWWWBWWBWWWB....BW..",
  "...BWWBBBBWWWWWWWWWWWWBBBBW...",
  "....BBBBBBBBBBBBBBBBBBBBBB....",
  ".....BWWWWWWWWBBBBWWWWWWB.....",
  ".....BWWWWWWWWBBBBWWWWWWB.....",
  ".....BWWWWWWWWB..BWWWWWWB.....",
  "......BBBBBBBB....BBBBBB......",
  ".....BWWWWWWB......BWWWWWB....",
  "....BWWWWWWWWB....BWWWWWWWB...",
  "....BBBBBBBBBB....BBBBBBBBB..."
];

let sansXOffset = 0;
let sansYOffset = 0;
let sansFaceMode = "NORMAL"; // NORMAL, DARK, GLOW, SLEEP
let isSansSleeping = false;
let sansVisible = true;
let globalFrame = 0;

function drawSansMain(cx, cy) {
  if (!sansVisible) return;

  const p = 3; // 3pxドット単位（640x480等倍で本家と同じ緻密なサイズ）
  const baseX = Math.round(cx - 45 + sansXOffset);
  const baseY = Math.round(cy + sansYOffset);

  const speed = isSansSleeping ? 0.03 : 0.09;
  const bodyBobY = gameState === "GAMEOVER" ? 0 : Math.round(Math.sin(globalFrame * speed) * 2);
  const headBobY = gameState === "GAMEOVER" ? 0 : Math.round(Math.sin(globalFrame * speed - 0.5) * 3);
  const headBobX = gameState === "GAMEOVER" ? 0 : Math.round(Math.cos(globalFrame * (speed * 0.5)) * 1);

  // 1. 胴体
  for (let r = 0; r < sansBodyMap.length; r++) {
    for (let c = 0; c < sansBodyMap[r].length; c++) {
      const ch = sansBodyMap[r][c];
      if (ch === ".") continue;
      drawPixelRect(baseX + c * p, baseY + 45 + r * p + bodyBobY, p, p, ch === "W" ? "#ffffff" : "#000000");
    }
  }

  // 2. 頭部
  for (let r = 0; r < sansHeadMap.length; r++) {
    for (let c = 0; c < sansHeadMap[r].length; c++) {
      const ch = sansHeadMap[r][c];
      if (ch === ".") continue;

      let fill = ch === "W" ? "#ffffff" : "#000000";
      const isLeftPupil = r === 7 && (c === 9 || c === 10);
      const isRightPupil = r === 7 && (c === 19 || c === 20);

      if (isLeftPupil || isRightPupil) {
        if (sansFaceMode === "DARK" || sansFaceMode === "SLEEP") {
          fill = "#000000";
        } else if (sansFaceMode === "GLOW" && isRightPupil) {
          fill = Math.floor(globalFrame / 3) % 2 === 0 ? "#00ffff" : "#ffff00";
        }
      }

      if (sansFaceMode === "SLEEP" && r === 7 && ((c >= 7 && c <= 12) || (c >= 17 && c <= 22))) {
        fill = "#ffffff";
      }

      drawPixelRect(baseX + c * p + headBobX, baseY + r * p + headBobY, p, p, fill);
    }
  }

  if (isSansSleeping) {
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 18px "MS Gothic", monospace';
    const zY = Math.round(Math.sin(globalFrame * 0.05) * 4);
    ctx.fillText("Zzz...", baseX + 95, baseY + 10 + zY);
  }
}

// ==========================================
// 5. ガスターブラスター（完全ピクセル描画）
// ==========================================
let blasters = [];

function spawnBlaster(sx, sy, tx, ty, angle, delay = 42, duration = 22, beamW = 34) {
  Assets.playSE("blaster", 320, "sawtooth", 0.35);
  blasters.push({
    x: sx, y: sy, tx: tx, ty: ty,
    angle: angle, timer: 0, delay: delay, duration: duration,
    beamWidth: beamW, fired: false
  });
}

function updateBlasters() {
  for (let i = blasters.length - 1; i >= 0; i--) {
    let gb = blasters[i];
    gb.timer++;
    gb.x += (gb.tx - gb.x) * 0.18;
    gb.y += (gb.ty - gb.y) * 0.18;

    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      if (!gb.fired) {
        gb.fired = true;
        Assets.playSE("blaster", 110, "sawtooth", 0.4);
        gb.tx -= Math.cos(gb.angle) * 14;
        gb.ty -= Math.sin(gb.angle) * 14;
      }

      boxShakeX = Math.round((Math.random() - 0.5) * 8);
      boxShakeY = Math.round((Math.random() - 0.5) * 8);

      const dx = player.x - gb.x;
      const dy = player.y - gb.y;
      const localX = dx * Math.cos(-gb.angle) - dy * Math.sin(-gb.angle);
      const localY = dx * Math.sin(-gb.angle) + dy * Math.cos(-gb.angle);

      if (localX > 0 && Math.abs(localY) < gb.beamWidth / 2 + 4) {
        takeDamage();
      }
    }

    if (gb.timer > gb.delay + gb.duration + 12) {
      boxShakeX = 0;
      boxShakeY = 0;
      blasters.splice(i, 1);
    }
  }
}

function drawBlasters() {
  for (let gb of blasters) {
    ctx.save();
    ctx.translate(Math.round(gb.x), Math.round(gb.y));
    ctx.rotate(gb.angle);

    let jawOpen = (gb.timer > gb.delay - 12 && gb.timer <= gb.delay + gb.duration) ? 10 : 0;

    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      const progress = (gb.timer - gb.delay) / gb.duration;
      const pulse = Math.round(Math.sin(gb.timer * 1.8) * 4);
      const outerW = Math.round((gb.beamWidth + 10 + pulse) * (1 - progress * 0.35));
      const innerW = Math.round((gb.beamWidth - 4 + pulse) * (1 - progress * 0.35));

      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.fillRect(16, -outerW / 2, 650, outerW);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(16, -innerW / 2, 650, innerW);
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-20, -16 - jawOpen * 0.4, 34, 12);
    ctx.fillRect(14, -12 - jawOpen * 0.5, 10, 8);
    ctx.fillRect(-20, 4 + jawOpen * 0.4, 34, 12);
    ctx.fillRect(14, 4 + jawOpen * 0.5, 10, 8);
    ctx.fillRect(-26, -15, 6, 5);
    ctx.fillRect(-26, 10, 6, 5);

    ctx.fillStyle = gb.timer > gb.delay - 15 ? "#00ffff" : "#000000";
    ctx.fillRect(2, -11 - jawOpen * 0.4, 8, 5);
    ctx.fillRect(2, 6 + jawOpen * 0.4, 8, 5);

    ctx.restore();
  }
}

// ==========================================
// 6. ゲーム全体の進行（タイトル → 回廊 → バトル）
// ==========================================
let gameState = "TITLE";
let playerName = "Chara";
let selectedBtn = 0;
let turnCount = 0;
let turnTimer = 0;
let krTimer = 0;

const box = { x: 36, y: 215, w: 568, h: 140 };
let boxShakeX = 0;
let boxShakeY = 0;

const player = {
  x: 320, y: 285, size: 12, speed: 3.5,
  hp: 92, maxHp: 92, kr: 0,
  mode: "BLUE", vy: 0, gravity: 0.5, jumpPower: -8.5, isGrounded: false
};

let bones = [];
let platforms = [];
let speechText = "";
let fullSpeech = "";
let speechIdx = 0;
let speechCallback = null;

let dialogText = "";
let fullDialog = "";
let dialogIdx = 0;

let popupText = "";
let popupColor = "#bbbbbb";
let popupTimer = 0;

let attackBarX = 50;
let slashTimer = 0;

const owPlayer = { x: 80, y: 260 };
const owSans = { x: 480, y: 255 };
let owTalking = false;
let owStep = 0;
const owScripts = [
  "……やっと きたな。",
  "……きょうは いい てんきだな。\nとりたちは うたい はなは さきほこる……",
  "こんな ひには おまえみたいな ヤツは……\nじごくで もえて しまえば いい。"
];

function startSpeech(text, cb = null) {
  fullSpeech = text;
  speechText = "";
  speechIdx = 0;
  speechCallback = cb;
}

function startDialog(text) {
  fullDialog = text;
  dialogText = "";
  dialogIdx = 0;
}

function showPopup(text, color = "#bbbbbb") {
  popupText = text;
  popupColor = color;
  popupTimer = 55;
}

function setBattleBox(w, h) {
  box.w = w;
  box.h = h;
  box.x = Math.round(320 - w / 2);
  box.y = Math.round(285 - h / 2);
}

// ==========================================
// 7. 戦闘イベント進行
// ==========================================
function startIntroAttack() {
  gameState = "INTRO";
  fullDialog = "";
  dialogText = "";
  setBattleBox(220, 160);
  player.x = 320;
  player.y = 285;
  player.mode = "BLUE";

  startSpeech("いつも みんな こう言うんだ。\n「どうして いきなり\nひっさつわざを つかわないんだ？」\nってな。", () => {
    sansFaceMode = "GLOW";
    sansYOffset = 12;
    Assets.playSE("hurt", 120, "triangle", 0.25);
    player.vy = 14;
    setTimeout(() => { sansYOffset = 0; sansFaceMode = "NORMAL"; }, 280);

    setTimeout(() => {
      bones.push({ x: box.x, y: box.y + box.h - 48, w: box.w, h: 48, vx: 0, life: 35, color: "#ffffff" });
    }, 350);

    setTimeout(() => {
      player.mode = "RED";
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          const gapY = box.y + 30 + Math.sin(i * 0.8) * 25;
          bones.push({ x: box.x + box.w, y: box.y, w: 12, h: gapY - box.y, vx: -4.2, life: 90, color: "#ffffff" });
          bones.push({ x: box.x + box.w, y: gapY + 52, w: 12, h: (box.y + box.h) - (gapY + 52), vx: -4.2, life: 90, color: "#ffffff" });
        }, i * 180);
      }
    }, 1050);

    setTimeout(() => {
      spawnBlaster(320, box.y - 45, 320, box.y + 16, Math.PI / 2, 36, 18);
      spawnBlaster(320, box.y + box.h + 45, 320, box.y + box.h - 16, -Math.PI / 2, 36, 18);
      spawnBlaster(box.x - 45, 285, box.x + 16, 285, 0, 36, 18);
      spawnBlaster(box.x + box.w + 45, 285, box.x + box.w - 16, 285, Math.PI, 36, 18);
    }, 2600);

    setTimeout(() => {
      sansFaceMode = "DARK";
      startSpeech("……さて、\nはじめようか。", () => {
        sansFaceMode = "NORMAL";
        Assets.playBGM();
        enterPlayerMenu("* サンズが あらわれた！");
      });
    }, 3900);
  });
}

function enterPlayerMenu(msg = "* サンズは ようすを うかがっている。") {
  gameState = "MENU";
  bones = [];
  blasters = [];
  platforms = [];
  fullSpeech = "";
  speechText = "";
  setBattleBox(568, 140);
  startDialog(msg);
}

function startEnemyTurn() {
  gameState = "ENEMY_TURN";
  fullDialog = "";
  dialogText = "";
  bones = [];
  blasters = [];
  platforms = [];
  turnCount++;

  if (turnCount === 1) {
    turnTimer = 320;
    setBattleBox(250, 150);
    player.x = 320;
    player.y = box.y + box.h - 10;
    player.mode = "BLUE";
    startSpeech("みずいろの こうげきは\nうごかなければ\nあたらないぜ。");
  } else if (turnCount === 2) {
    turnTimer = 380;
    setBattleBox(320, 160);
    player.x = box.x + 70;
    player.y = box.y + 60;
    player.mode = "BLUE";
    player.vy = 0;
    startSpeech("したを みるなよ。\nあしばから おちたら\nおわりだ。");
    bones.push({ x: box.x, y: box.y + box.h - 22, w: box.w, h: 22, vx: 0, life: 400, color: "#ffffff" });
    platforms.push({ x: box.x + 40, y: box.y + 95, w: 75, h: 8, vx: 0 });
    platforms.push({ x: box.x + 190, y: box.y + 75, w: 75, h: 8, vx: -1.4 });
  } else if (turnCount === 3) {
    turnTimer = 340;
    setBattleBox(230, 160);
    player.x = 320;
    player.y = 285;
    player.mode = "RED";
    startSpeech("じくうに だいきぼな\nいじょうが\nおきている。");
  } else {
    gameState = "FINAL_SLEEP";
    setBattleBox(210, 160);
    player.x = 320;
    player.y = 285;
    player.mode = "RED";
    sansFaceMode = "DARK";
    startSpeech("……オレの ひっさつわざを\nみせてやる。\n「なにも しない」ことだ！", () => {
      startSpeech("ずっと ここで\nまってろ。", () => {
        setTimeout(() => {
          sansFaceMode = "SLEEP";
          isSansSleeping = true;
          Assets.stopBGM();
          fullSpeech = "";
          speechText = "";
        }, 2500);
      });
    });
  }
}

function executeCommand(idx) {
  if (idx === 0) {
    gameState = "ATTACK_BAR";
    fullDialog = "";
    dialogText = "";
    attackBarX = box.x + 16;
  } else if (idx === 1) {
    startDialog("* サンズ ATK 1 DEF 1\n* さいじゃくの てき。");
    setTimeout(startEnemyTurn, 1600);
  } else if (idx === 2) {
    Assets.playSE("heal");
    player.hp = Math.min(player.maxHp, player.hp + 50);
    player.kr = 0;
    startDialog("* バタースコッチパイを たべた！\n* HPが かいふくした！");
    setTimeout(startEnemyTurn, 1600);
  } else if (idx === 3) {
    startDialog("* にがす ことは できない。");
    setTimeout(startEnemyTurn, 1400);
  }
}

function triggerSlash(isFinal = false) {
  gameState = "SLASH";
  Assets.playSE("slash");
  slashTimer = 24;

  if (!isFinal) {
    setTimeout(() => {
      sansXOffset = -65;
      showPopup("MISS", "#bbbbbb");
    }, 150);
    setTimeout(() => {
      sansXOffset = 0;
      startEnemyTurn();
    }, 1100);
  } else {
    sansFaceMode = "NORMAL";
    isSansSleeping = false;
    setTimeout(() => {
      sansXOffset = -65;
      showPopup("MISS", "#bbbbbb");
      setTimeout(() => {
        Assets.playSE("slash");
        slashTimer = 26;
        showPopup("9999999", "#ff0000");
        setTimeout(() => {
          sansFaceMode = "DARK";
          startSpeech("……そ、そうか……\n……じゃあな、パピルス。\nグリルビーズに いってくるぜ……", () => {
            sansVisible = false;
            enterPlayerMenu("* しょうりした！\n* LOVE が 20 に あがった！");
            gameState = "VICTORY";
          });
        }, 1200);
      }, 750);
    }, 150);
  }
}

function takeDamage() {
  if (gameState === "GAMEOVER" || isSansSleeping) return;
  Assets.playSE("hurt");
  if (player.hp > 1) {
    player.hp--;
    player.kr = Math.min(player.hp - 1, player.kr + 1);
  } else {
    player.hp = 0;
    gameState = "GAMEOVER";
    Assets.stopBGM();
  }
}

// ==========================================
// 8. キー入力＆メイン更新・描画ループ
// ==========================================
const keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.key] = true;

  if (gameState === "TITLE" && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    Assets.unlockAudio();
    Assets.playSE("select");
    gameState = "OVERWORLD";
    return;
  }

  if (gameState === "OVERWORLD" && owTalking && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    owStep++;
    if (owStep < owScripts.length) {
      startDialog(owScripts[owStep]);
    } else {
      owTalking = false;
      Assets.playSE("select");
      startIntroAttack();
    }
    return;
  }

  if (gameState === "MENU") {
    if (e.key === "ArrowLeft") {
      selectedBtn = (selectedBtn + 3) % 4;
      Assets.playSE("move");
    } else if (e.key === "ArrowRight") {
      selectedBtn = (selectedBtn + 1) % 4;
      Assets.playSE("move");
    } else if (e.key === "z" || e.key === "Z" || e.key === "Enter") {
      Assets.playSE("select");
      executeCommand(selectedBtn);
    }
  } else if (gameState === "ATTACK_BAR") {
    if (e.key === "z" || e.key === "Z" || e.key === "Enter") {
      triggerSlash(false);
    }
  } else if (gameState === "FINAL_SLEEP" && isSansSleeping && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    if (box.x <= 80 && box.y >= 290) {
      setBattleBox(568, 140);
      Assets.playSE("select");
      triggerSlash(true);
    }
  } else if (gameState === "GAMEOVER" && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    location.reload();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
  if (player.mode === "BLUE" && (e.key === "ArrowUp" || e.key === "w") && player.vy < -2) {
    player.vy = -2;
  }
});

function update() {
  globalFrame++;

  if (speechIdx < fullSpeech.length && globalFrame % 3 === 0) {
    const ch = fullSpeech[speechIdx];
    speechText += ch;
    if (ch !== " " && ch !== "\n") Assets.playSE("sans_voice");
    speechIdx++;
    if (speechIdx === fullSpeech.length && speechCallback) {
      const cb = speechCallback;
      speechCallback = null;
      setTimeout(cb, 950);
    }
  }

  if (dialogIdx < fullDialog.length && globalFrame % 2 === 0) {
    const ch = fullDialog[dialogIdx];
    dialogText += ch;
    if (ch !== " " && ch !== "\n") {
      if (gameState === "OVERWORLD") Assets.playSE("sans_voice");
      else Assets.playSE("move");
    }
    dialogIdx++;
  }

  if (popupTimer > 0) popupTimer--;
  if (slashTimer > 0) slashTimer--;

  if (gameState === "OVERWORLD" && !owTalking) {
    if (keys["ArrowLeft"] || keys["a"]) owPlayer.x = Math.max(20, owPlayer.x - 3.5);
    if (keys["ArrowRight"] || keys["d"]) owPlayer.x = Math.min(590, owPlayer.x + 3.5);
    if (keys["ArrowUp"] || keys["w"]) owPlayer.y = Math.max(210, owPlayer.y - 3.5);
    if (keys["ArrowDown"] || keys["s"]) owPlayer.y = Math.min(340, owPlayer.y + 3.5);

    if (Math.abs(owPlayer.x - owSans.x) < 60) {
      owTalking = true;
      owStep = 0;
      startDialog(owScripts[0]);
    }
    return;
  }

  if (gameState === "ATTACK_BAR") {
    attackBarX += 8;
    if (attackBarX > box.x + box.w - 20) {
      showPopup("MISS", "#bbbbbb");
      setTimeout(startEnemyTurn, 1000);
      gameState = "SLASH";
    }
    return;
  }

  if (player.kr > 0 && gameState !== "GAMEOVER") {
    krTimer++;
    if (krTimer % 16 === 0 && player.hp > 1) {
      player.hp--;
      player.kr--;
    }
  }

  if (gameState !== "ENEMY_TURN" && gameState !== "INTRO" && gameState !== "FINAL_SLEEP") return;

  if (gameState === "FINAL_SLEEP" && isSansSleeping) {
    if (keys["ArrowLeft"] || keys["a"]) box.x = Math.max(36, box.x - 3);
    if (keys["ArrowRight"] || keys["d"]) box.x = Math.min(390, box.x + 3);
    if (keys["ArrowUp"] || keys["w"]) box.y = Math.max(180, box.y - 3);
    if (keys["ArrowDown"] || keys["s"]) box.y = Math.min(315, box.y + 3);
  }

  if (gameState === "ENEMY_TURN") {
    turnTimer--;
    if (turnTimer <= 0) {
      enterPlayerMenu();
      return;
    }

    if (turnCount === 1 && turnTimer % 55 === 0) {
      const isBlue = (turnTimer / 55) % 2 === 0;
      bones.push({
        x: box.x + box.w, y: isBlue ? box.y : box.y + box.h - 40,
        w: 12, h: isBlue ? box.h : 40, vx: -3.8, life: 120,
        color: isBlue ? "#00ffff" : "#ffffff"
      });
    } else if (turnCount === 2 && turnTimer % 75 === 0) {
      const py = box.y + 65 + Math.random() * 40;
      platforms.push({ x: box.x + box.w, y: py, w: 75, h: 8, vx: -2.4 });
      bones.push({ x: box.x + box.w + 25, y: box.y, w: 12, h: py - box.y - 42, vx: -2.4, life: 180, color: "#ffffff" });
    } else if (turnCount === 3 && turnTimer % 58 === 0) {
      const side = Math.floor(Math.random() * 4);
      let sx, sy, tx, ty;
      if (side === 0) { sx = player.x; sy = box.y - 45; tx = player.x; ty = box.y + 16; }
      else if (side === 1) { sx = player.x; sy = box.y + box.h + 45; tx = player.x; ty = box.y + box.h - 16; }
      else if (side === 2) { sx = box.x - 45; sy = player.y; tx = box.x + 16; ty = player.y; }
      else { sx = box.x + box.w + 45; sy = player.y; tx = box.x + box.w - 16; ty = player.y; }
      spawnBlaster(sx, sy, tx, ty, Math.atan2(player.y - ty, player.x - tx), 38, 18);
    }
  }

  const prevX = player.x;
  const prevY = player.y;

  if ((keys["ArrowLeft"] || keys["a"]) && player.x > box.x + 8) player.x -= player.speed;
  if ((keys["ArrowRight"] || keys["d"]) && player.x < box.x + box.w - 8) player.x += player.speed;

  if (player.mode === "RED") {
    if ((keys["ArrowUp"] || keys["w"]) && player.y > box.y + 8) player.y -= player.speed;
    if ((keys["ArrowDown"] || keys["s"]) && player.y < box.y + box.h - 8) player.y += player.speed;
  } else {
    if ((keys["ArrowUp"] || keys["w"]) && player.isGrounded) {
      player.vy = player.jumpPower;
      player.isGrounded = false;
    }
    player.vy += player.gravity;
    player.y += player.vy;
    player.isGrounded = false;

    for (let pf of platforms) {
      pf.x += pf.vx;
      if (
        player.vy >= 0 &&
        player.x + 6 > pf.x && player.x - 6 < pf.x + pf.w &&
        prevY + 6 <= pf.y + 4 && player.y + 6 >= pf.y
      ) {
        player.y = pf.y - 6;
        player.vy = 0;
        player.isGrounded = true;
        player.x += pf.vx;
      }
    }

    if (player.y >= box.y + box.h - 8) {
      player.y = box.y + box.h - 8;
      player.vy = 0;
      player.isGrounded = true;
    }
  }

  player.x = Math.max(box.x + 8, Math.min(box.x + box.w - 8, player.x));
  player.y = Math.max(box.y + 8, Math.min(box.y + box.h - 8, player.y));

  const isMoving = Math.abs(player.x - prevX) > 0.1 || Math.abs(player.y - prevY) > 0.1;

  for (let i = bones.length - 1; i >= 0; i--) {
    let b = bones[i];
    b.x += b.vx;
    b.life--;
    if (
      player.x - 5 < b.x + b.w && player.x + 5 > b.x &&
      player.y - 5 < b.y + b.h && player.y + 5 > b.y
    ) {
      if (b.color === "#ffffff" || (b.color === "#00ffff" && isMoving)) takeDamage();
    }
    if (b.life <= 0 || b.x + b.w < box.x - 20) bones.splice(i, 1);
  }

  updateBlasters();
}

function draw() {
  drawPixelRect(0, 0, 640, 480, "#000000");
  ctx.font = 'bold 20px "MS Gothic", monospace';
  ctx.textBaseline = "top";

  if (gameState === "TITLE") {
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 48px "MS Gothic", monospace';
    ctx.fillText("UNDERTALE", 195, 110);

    drawPixelBox(140, 210, 360, 140);
    ctx.font = 'bold 20px "MS Gothic", monospace';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Chara      LV 19      99:59", 170, 235);
    ctx.fillText("さいごの かいろう", 170, 270);
    ctx.fillStyle = "#ffff00";
    ctx.fillText("▶ [Z] または [Enter] で はじめる", 165, 315);
    return;
  }

  if (gameState === "OVERWORLD") {
    drawPixelRect(0, 0, 640, 210, "#332200");
    drawPixelRect(0, 210, 640, 170, "#d49b27");

    for (let x = 60; x < 600; x += 160) {
      drawPixelRect(x, 30, 70, 140, "#ffdd55");
      ctx.fillStyle = "rgba(255, 235, 130, 0.25)";
      ctx.beginPath();
      ctx.moveTo(x, 210);
      ctx.lineTo(x + 70, 210);
      ctx.lineTo(x + 110, 380);
      ctx.lineTo(x - 40, 380);
      ctx.closePath();
      ctx.fill();
      drawPixelRect(x + 95, 0, 38, 420, "#000000");
    }

    drawPixelRect(owPlayer.x, owPlayer.y, 20, 34, "#3366cc");
    drawPixelRect(owPlayer.x + 2, owPlayer.y, 16, 12, "#ffcc99");
    drawPixelRect(owSans.x, owSans.y, 22, 36, "#2b65ec");
    drawPixelRect(owSans.x + 3, owSans.y, 16, 13, "#ffffff");

    if (owTalking) {
      drawPixelBox(32, 320, 576, 130);
      ctx.fillStyle = "#ffffff";
      dialogText.split("\n").forEach((line, i) => {
        ctx.fillText(line, 56, 340 + i * 28);
      });
    } else {
      ctx.fillStyle = "#888888";
      ctx.font = 'bold 16px "MS Gothic", monospace';
      ctx.fillText("矢印キーで みぎへ すすむ", 215, 420);
    }
    return;
  }

  if (gameState === "GAMEOVER") {
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 48px "MS Gothic", monospace';
    ctx.fillText("GAME OVER", 200, 140);
    ctx.font = 'bold 20px "MS Gothic", monospace';
    ctx.fillText(`${playerName}！　あきらめては　いけない！`, 150, 250);
    ctx.fillText("ケツイを　ちからに　かえるんだ！", 160, 285);
    ctx.fillStyle = "#ffff00";
    ctx.fillText("[Z] キーで やりなおす", 215, 360);
    return;
  }

  drawSansMain(320, 48);

  if (slashTimer > 0) {
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(275, 50);
    ctx.lineTo(365, 165);
    ctx.stroke();
  }

  if (popupTimer > 0) {
    ctx.fillStyle = popupColor;
    ctx.font = 'bold 32px "MS Gothic", monospace';
    ctx.fillText(popupText, 320 - popupText.length * 9, 12);
  }

  if (speechText) {
    drawPixelSpeechBubble(385, 58, 215, 105, speechText);
  }

  const bx = box.x + boxShakeX;
  const by = box.y + boxShakeY;
  drawPixelBox(bx, by, box.w, box.h);

  if (gameState === "MENU" || gameState === "VICTORY") {
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 21px "MS Gothic", monospace';
    dialogText.split("\n").forEach((line, i) => {
      ctx.fillText(line, bx + 18, by + 18 + i * 30);
    });
  } else if (gameState === "ATTACK_BAR") {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 20, by + 20, box.w - 40, box.h - 40);
    drawPixelRect(bx + box.w / 2 - 4, by + 20, 8, box.h - 40, "#00ff00");
    drawPixelRect(attackBarX, by + 10, 10, box.h - 20, "#ffffff");
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.rect(bx, by, box.w, box.h);
    ctx.clip();

    for (let pf of platforms) drawPixelRect(pf.x, pf.y, pf.w, pf.h, "#00ff00");
    for (let b of bones) {
      drawPixelRect(b.x + 2, b.y, b.w - 4, b.h, b.color);
      drawPixelRect(b.x, b.y, b.w, 4, b.color);
      drawPixelRect(b.x, b.y + b.h - 4, b.w, 4, b.color);
    }
    drawBlasters();
    drawHeart(player.x, player.y, player.mode === "BLUE" ? "#0055ff" : "#ff0000", 12);
    ctx.restore();
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = 'bold 20px "MS Gothic", monospace';
  ctx.fillText(`${playerName}   LV 19`, 32, 398);
  ctx.fillText("HP", 240, 398);

  const effHp = Math.max(0, player.hp - player.kr);
  drawPixelRect(275, 396, 110, 22, "#ff0000");
  drawPixelRect(275, 396, Math.round((effHp / player.maxHp) * 110), 22, "#ffff00");
  drawPixelRect(275 + Math.round((effHp / player.maxHp) * 110), 396, Math.round((player.kr / player.maxHp) * 110), 22, "#ff00ff");

  ctx.fillStyle = "#ff00ff";
  ctx.fillText("KR", 395, 398);
  ctx.fillStyle = player.kr > 0 ? "#ff00ff" : "#ffffff";
  ctx.fillText(`${player.hp} / ${player.maxHp}`, 430, 398);

  drawPixelCommandButtons(selectedBtn, gameState === "MENU");
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
