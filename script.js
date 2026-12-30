const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

// ==========================================
// 1. オーディオ＆BGM管理（AudioCleaner_Download_MEGALOVANIA.mp3）
// ==========================================
const Sound = {
  ctx: null,
  seGain: null,
  bgm: new Audio("AudioCleaner_Download_MEGALOVANIA.mp3"),

  init() {
    this.bgm.loop = true;
    this.bgm.volume = 0.65;

    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.seGain = this.ctx.createGain();
      this.seGain.gain.value = 0.35;
      this.seGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  },

  playBGM() {
    this.bgm.play().catch((e) => console.log("BGM再生待機:", e));
  },

  stopBGM() {
    this.bgm.pause();
    this.bgm.currentTime = 0;
  },

  playSE(type) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (type === "move") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.032);
    } else if (type === "select") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.setValueAtTime(1050, now + 0.03);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.075);
    } else if (type === "sans_voice") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(95 + Math.random() * 12, now);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.042);
    } else if (type === "slam") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.25);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.25);
    } else if (type === "charge") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.42);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.42);
    } else if (type === "fire") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.4);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.4);
    } else if (type === "hurt") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.linearRampToValueAtTime(65, now + 0.045);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.045);
    } else if (type === "slash") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.18);
    } else if (type === "heal") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.06);
      osc.frequency.setValueAtTime(784, now + 0.12);
      osc.frequency.setValueAtTime(1046, now + 0.18);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain); gain.connect(this.seGain);
      osc.start(now); osc.stop(now + 0.32);
    }
  }
};

// ==========================================
// 2. 本家準拠・高精細サンズドット絵（34x44高密度）
// ==========================================
const sansHeadArt = [
  "............BBBBBBBBBB............",
  ".........BBBWWWWWWWWWWBBB.........",
  ".......BBWWWWWWWWWWWWWWWWBB.......",
  "......BWWWWWWWWWWWWWWWWWWWWB......",
  ".....BWWWWWWWWWWWWWWWWWWWWWWB.....",
  "....BWWWWWWWWWWWWWWWWWWWWWWWWB....",
  "....BWWWWBBBBBBWWWWBBBBBBWWWWB....",
  "....BWWWBBBBBBBBWWBBBBBBBBWWWB....",
  "....BWWWBBBWWBBBWWBBBWWBBBWWWB....",
  "....BWWWBBBBBBBBWWBBBBBBBBWWWB....",
  "....BWWWWBBBBBBWWWWBBBBBBWWWWB....",
  "....BWWWWWWWWWWBBBBWWWWWWWWWWB....",
  "...BWWWWWWWWWWWBBBBWWWWWWWWWWWB...",
  "...BWWBBWWWWWWWWWWWWWWWWWWBBWWB...",
  "...BWWBBBWWWWWWWWWWWWWWWWBBBWWB...",
  "....BWWBBBBBBBBBBBBBBBBBBBBWWB....",
  ".....BBWWBWWBWWBWWBWWBWWBWWBB.....",
  "......BBWWBWWBWWBWWBWWBWWBB.......",
  "........BBBWWWWWWWWWWWWBBB........",
  "..........BBBBBBBBBBBBBB.........."
];

const sansBodyArt = [
  "........BBBBBBBBBBBBBBBBBB........",
  ".....BBBWWWWWWWWBBBBWWWWWWBBB.....",
  "....BWWWWBBBBWWWWWWWWWWWWBBBBW....",
  "...BWWWWB....BWWWWBBWWWWB....BW...",
  "..BWWWWB.....BWWWWWWWWWWB.....BW..",
  ".BWWWWB......BWWWWBBWWWWB......BW.",
  ".BWWWWB......BWWWWWWWWWWB......BW.",
  ".BWWWWB...BBBWWWWWWWWWWWWBBB...BW.",
  ".BWWWWB..BWWBWWWWWWWWWWWWBWWB..BW.",
  "..BWWWWBBWWWBWWWWWWWWWWWWBWWWBBW..",
  "...BWWWWWWWWBBBBBBBBBBBBBBWWWWB...",
  "....BBBBBBBBBBBBBBBBBBBBBBBBBB....",
  "......BWWWWWWWWWWBBBBWWWWWWB......",
  "......BWWWWWWWWWWBBBBWWWWWWB......",
  "......BWWWWWWWWWWB..BWWWWWWB......",
  ".......BBBBBBBBBB....BBBBBB.......",
  "......BWWWWWWWWB......BWWWWWB.....",
  ".....BWWWWWWWWWWB....BWWWWWWWB....",
  ".....BBBBBBBBBBBB....BBBBBBBBB...."
];

let sansXOffset = 0;
let sansYOffset = 0;
let sansFaceMode = "NORMAL"; // NORMAL, DARK, GLOW, SLEEP, TIRED
let isSansSleeping = false;
let sansVisible = true;
let globalFrame = 0;

function drawPixelRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawSansMain(cx, cy) {
  if (!sansVisible) return;

  const p = 3;
  const baseX = Math.round(cx - 51 + sansXOffset);
  const baseY = Math.round(cy + sansYOffset);

  const speed = isSansSleeping ? 0.03 : 0.09;
  const bodyBobY = gameState === "GAMEOVER" ? 0 : Math.round(Math.sin(globalFrame * speed) * 2);
  const headBobY = gameState === "GAMEOVER" ? 0 : Math.round(Math.sin(globalFrame * speed - 0.5) * 3);
  const headBobX = gameState === "GAMEOVER" ? 0 : Math.round(Math.cos(globalFrame * (speed * 0.5)) * 1);

  // 胴体（フードの丸み・ポケットに手を突っ込んだ立ち姿）
  for (let r = 0; r < sansBodyArt.length; r++) {
    for (let c = 0; c < sansBodyArt[r].length; c++) {
      const ch = sansBodyArt[r][c];
      if (ch === ".") continue;
      drawPixelRect(baseX + c * p, baseY + 54 + r * p + bodyBobY, p, p, ch === "W" ? "#ffffff" : "#000000");
    }
  }

  // 頭部
  for (let r = 0; r < sansHeadArt.length; r++) {
    for (let c = 0; c < sansHeadArt[r].length; c++) {
      const ch = sansHeadArt[r][c];
      if (ch === ".") continue;

      let fill = ch === "W" ? "#ffffff" : "#000000";

      // 瞳（左目 c=11..12, 右目 c=21..22, 行 r=8）
      const isLeftPupil = r === 8 && (c === 11 || c === 12);
      const isRightPupil = r === 8 && (c === 21 || c === 22);

      if (isLeftPupil || isRightPupil) {
        if (sansFaceMode === "DARK" || sansFaceMode === "SLEEP") {
          fill = "#000000";
        } else if (sansFaceMode === "GLOW" && isRightPupil) {
          fill = Math.floor(globalFrame / 3) % 2 === 0 ? "#00ffff" : "#ffff00";
        }
      }

      // 居眠り時の閉じた目
      if (sansFaceMode === "SLEEP" && r === 8 && ((c >= 8 && c <= 14) || (c >= 19 && c <= 25))) {
        fill = "#ffffff";
      }

      drawPixelRect(baseX + c * p + headBobX, baseY + r * p + headBobY, p, p, fill);
    }
  }

  // 後半〜最終ターンの汗エフェクト
  if (sansFaceMode === "TIRED" || isSansSleeping) {
    const sweatY = (globalFrame % 30) * 0.4;
    drawPixelRect(baseX + 18, baseY + 22 + sweatY, 3, 6, "#ffffff");
    drawPixelRect(baseX + 82, baseY + 26 + sweatY, 3, 6, "#ffffff");
  }

  if (isSansSleeping) {
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 18px "MS Gothic", monospace';
    const zY = Math.round(Math.sin(globalFrame * 0.05) * 4);
    ctx.fillText("Zzz...", baseX + 105, baseY + 8 + zY);
  }
}

// ==========================================
// 3. UI・吹き出し・骨罠付きコマンドボタン描画
// ==========================================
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
  ctx.font = 'bold 15px "MS Gothic", monospace';
  ctx.textBaseline = "top";
  text.split("\n").forEach((line, i) => {
    ctx.fillText(line, rx + 12, ry + 12 + i * 20);
  });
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

let menuBoneTrapActive = false; // 後半戦：メニューボタンに骨が生える罠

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

    // 後半戦のメニュー骨罠（『アイテム』と『みのがす』ボタンの上に骨が生える）
    if (menuBoneTrapActive && (i === 2 || i === 3)) {
      for (let k = 0; k < 5; k++) {
        const boneX = bx + 10 + k * 20;
        drawPixelRect(boneX, y - 10, 6, 30, "#ffffff");
        drawPixelRect(boneX - 2, y - 10, 10, 4, "#ffffff");
        drawPixelRect(boneX - 2, y + 16, 10, 4, "#ffffff");
      }
    }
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
// ==========================================
// 4. 送られた画像準拠・ガスターブラスター描画＆レーザー
// ==========================================
const blasterImg = new Image();
blasterImg.src = "blaster.png"; // もし同フォルダにblaster.pngを置けば画像優先で表示

let blasters = [];

function spawnBlaster(sx, sy, tx, ty, angle, delay = 42, duration = 22, beamW = 36) {
  Sound.playSE("charge");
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
        Sound.playSE("fire");
        gb.tx -= Math.cos(gb.angle) * 16;
        gb.ty -= Math.sin(gb.angle) * 16;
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

// 送られた画像のブラスター形状（額の中央スリット・鼻腔・吊り上がった眼窩・反り上がった頬角・ギザギザの牙）を描画
function drawBlasterSkull(jawOpen, isCharging) {
  ctx.save();
  // 発射方向(右向き=0rad)に合わせるため -90度回転して正面頭蓋骨を描画
  ctx.rotate(-Math.PI / 2);

  // 1. 下顎（発射時に大きく下に開く）
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(-14, 10 + jawOpen);
  ctx.lineTo(-9, 24 + jawOpen);
  ctx.lineTo(9, 24 + jawOpen);
  ctx.lineTo(14, 10 + jawOpen);
  ctx.lineTo(8, 14 + jawOpen);
  ctx.lineTo(4, 10 + jawOpen);
  ctx.lineTo(0, 14 + jawOpen);
  ctx.lineTo(-4, 10 + jawOpen);
  ctx.lineTo(-8, 14 + jawOpen);
  ctx.closePath();
  ctx.fill();

  // 2. 上顎・頭蓋骨本体（画像の輪郭を忠実に再現）
  ctx.beginPath();
  ctx.moveTo(0, -28); // 頭頂部の尖り
  ctx.lineTo(9, -18);
  ctx.lineTo(17, -23); // 右上の角
  ctx.lineTo(15, -14);
  ctx.lineTo(22, -4); // 右側頭部の膨らみ
  ctx.lineTo(18, 6);
  ctx.lineTo(27, 8); // 右頬の外反り角
  ctx.lineTo(16, 15);
  ctx.lineTo(12, 11); // ギザギザの牙
  ctx.lineTo(8, 17);
  ctx.lineTo(4, 11);
  ctx.lineTo(0, 15);
  ctx.lineTo(-4, 11);
  ctx.lineTo(-8, 17);
  ctx.lineTo(-12, 11);
  ctx.lineTo(-16, 15);
  ctx.lineTo(-27, 8); // 左頬の外反り角
  ctx.lineTo(-18, 6);
  ctx.lineTo(-22, -4); // 左側頭部の膨らみ
  ctx.lineTo(-15, -14);
  ctx.lineTo(-17, -23); // 左上の角
  ctx.lineTo(-9, -18);
  ctx.closePath();
  ctx.fill();

  // 3. 額の中央の縦スリット＆スペード型の鼻腔（画像の黒い特徴パーツ）
  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(2, -13);
  ctx.lineTo(1.5, 0);
  ctx.lineTo(5, 5);
  ctx.lineTo(0, 8);
  ctx.lineTo(-5, 5);
  ctx.lineTo(-1.5, 0);
  ctx.lineTo(-2, -13);
  ctx.closePath();
  ctx.fill();

  // 4. 左右の大きな黒い眼窩
  ctx.beginPath();
  ctx.ellipse(-10, -2, 4.5, 7.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, -2, 4.5, 7.5, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // 5. 眼窩の中の白い瞳＆黒目（チャージ中は水色に光る）
  ctx.fillStyle = isCharging ? "#00ffff" : "#ffffff";
  ctx.beginPath();
  ctx.ellipse(-9.5, -1, 2.3, 3.8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(9.5, -1, 2.3, 3.8, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#000000";
  ctx.fillRect(-10, -2, 1.5, 1.5);
  ctx.fillRect(9, -2, 1.5, 1.5);

  ctx.restore();
}

function drawBlasters() {
  for (let gb of blasters) {
    ctx.save();
    ctx.translate(Math.round(gb.x), Math.round(gb.y));
    ctx.rotate(gb.angle);

    let jawOpen = (gb.timer > gb.delay - 12 && gb.timer <= gb.delay + gb.duration) ? 9 : 0;

    // 極太レーザー照射
    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      const progress = (gb.timer - gb.delay) / gb.duration;
      const pulse = Math.round(Math.sin(gb.timer * 1.8) * 5);
      const outerW = Math.round((gb.beamWidth + 14 + pulse) * (1 - progress * 0.35));
      const innerW = Math.round((gb.beamWidth - 2 + pulse) * (1 - progress * 0.35));

      ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
      ctx.fillRect(14, -outerW / 2, 650, outerW);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(14, -innerW / 2, 650, innerW);
    } else if (gb.timer <= gb.delay) {
      // 発射前の薄いガイドライン
      ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(650, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (blasterImg.complete && blasterImg.naturalWidth > 0) {
      ctx.drawImage(blasterImg, -28, -28, 56, 56);
    } else {
      drawBlasterSkull(jawOpen, gb.timer > gb.delay - 15);
    }

    ctx.restore();
  }
}

// ==========================================
// 5. バトル進行・本家セリフ・テレポート攻撃・みのがす罠
// ==========================================
let gameState = "TITLE";
let playerName = "Chara";
let selectedBtn = 0;
let turnCount = 0;
let turnTimer = 0;
let krTimer = 0;
let blackoutTimer = 0; // 後半戦の暗転テレポート演出用
let mercyTrapTriggered = false;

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

// 最後の回廊探索用
const owPlayer = { x: 80, y: 260 };
const owSans = { x: 480, y: 255 };
let owTalking = false;
let owStep = 0;
const owScripts = [
  "……やっと きたな。",
  "おまえは これまで たくさんの\nEXP を かせいできた。",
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

// 開幕初見殺しコンボ
function startIntroAttack() {
  gameState = "INTRO";
  fullDialog = "";
  dialogText = "";
  setBattleBox(220, 160);
  player.x = 320;
  player.y = 285;
  player.mode = "BLUE";

  startSpeech("いつも みんな こう言うんだ。\n「どうして いきなり\nひっさつわざを つかわないんだ？」\nってな。", () => {
    // 1. 重力叩きつけ＆下から骨
    sansFaceMode = "GLOW";
    sansYOffset = 12;
    Sound.playSE("slam");
    player.vy = 15;
    setTimeout(() => { sansYOffset = 0; sansFaceMode = "NORMAL"; }, 280);

    setTimeout(() => {
      bones.push({ x: box.x, y: box.y + box.h - 48, w: box.w, h: 48, vx: 0, life: 35, color: "#ffffff" });
    }, 350);

    // 2. 骨トンネル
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

    // 3. ガスターブラスター十字4連射
    setTimeout(() => {
      spawnBlaster(320, box.y - 45, 320, box.y + 16, Math.PI / 2, 36, 18);
      spawnBlaster(320, box.y + box.h + 45, 320, box.y + box.h - 16, -Math.PI / 2, 36, 18);
      spawnBlaster(box.x - 45, 285, box.x + 16, 285, 0, 36, 18);
      spawnBlaster(box.x + box.w + 45, 285, box.x + box.w - 16, 285, Math.PI, 36, 18);
    }, 2600);

    // 4. 開幕終了 → Megalovania再生開始！
    setTimeout(() => {
      sansFaceMode = "DARK";
      startSpeech("……さて、\nはじめようか。", () => {
        sansFaceMode = "NORMAL";
        Sound.playBGM();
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

// ターン別攻撃（前半 → 中間みのがす罠 → 後半テレポート＆ボタン骨罠 → 最終居眠り）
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
    startSpeech("じくうに だいきぼな\nいじょうが おきている。\nタイムラインが\nあっちへ いったり……");
    bones.push({ x: box.x, y: box.y + box.h - 22, w: box.w, h: 22, vx: 0, life: 400, color: "#ffffff" });
    platforms.push({ x: box.x + 40, y: box.y + 95, w: 75, h: 8, vx: 0 });
    platforms.push({ x: box.x + 190, y: box.y + 75, w: 75, h: 8, vx: -1.4 });
  } else if (turnCount === 3) {
    // 中間休憩（みのがす罠の誘い）
    sansFaceMode = "TIRED";
    startSpeech("ふぅ…… ちょっと\nきゅうけい しようぜ。\nもう 戦うのは やめよう。\nおまえが ぶきを おろせば\nオレも こうげき しない。", () => {
      enterPlayerMenu("* サンズは あなたを みのがそうとしている。");
    });
  } else if (turnCount === 4) {
    // 後半戦：画面暗転テレポート攻撃＆メニュー骨罠解禁
    menuBoneTrapActive = true;
    sansFaceMode = "DARK";
    turnTimer = 360;
    setBattleBox(240, 160);
    player.x = 320;
    player.y = 285;
    player.mode = "RED";
    startSpeech("さて…… ほんきを\nだすとするか。\nここからが ほんばんだ。");
  } else {
    // 最終ターン：必殺技「なにもしない」＆居眠り
    gameState = "FINAL_SLEEP";
    sansFaceMode = "TIRED";
    setBattleBox(210, 160);
    player.x = 320;
    player.y = 285;
    player.mode = "RED";
    startSpeech("……ふぅ…… ふぅ……\nオレの ひっさつわざを\nみせてやる。\n「なにも しない」ことだ！", () => {
      startSpeech("ずっと ここで\nまってろ。", () => {
        setTimeout(() => {
          sansFaceMode = "SLEEP";
          isSansSleeping = true;
          Sound.stopBGM();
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
    Sound.playSE("heal");
    player.hp = Math.min(player.maxHp, player.hp + 50);
    player.kr = 0;
    startDialog("* バタースコッチパイを たべた！\n* HPが かいふくした！");
    setTimeout(startEnemyTurn, 1600);
  } else if (idx === 3) {
    if (turnCount === 3 && !mercyTrapTriggered) {
      // 中間休憩で「みのがす」を選んだ時の本家即死トラップ！
      mercyTrapTriggered = true;
      gameState = "MERCY_TRAP";
      fullDialog = "";
      dialogText = "";
      setBattleBox(200, 160);
      player.x = 320;
      player.y = 285;
      sansFaceMode = "DARK";
      startSpeech("……へへへ。\nホントに しんじちまったのか？\nざんねんだったな！！！", () => {
        // 逃げ場ゼロの骨で埋め尽くす
        bones.push({ x: box.x, y: box.y, w: box.w, h: box.h, vx: 0, life: 120, color: "#ffffff" });
      });
    } else {
      startDialog("* にがす ことは できない。");
      setTimeout(startEnemyTurn, 1400);
    }
  }
}

function triggerSlash(isFinal = false) {
  gameState = "SLASH";
  Sound.playSE("slash");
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
    menuBoneTrapActive = false;
    setTimeout(() => {
      sansXOffset = -65;
      showPopup("MISS", "#bbbbbb");
      setTimeout(() => {
        Sound.playSE("slash");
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
  Sound.playSE("hurt");
  if (player.hp > 1) {
    player.hp--;
    player.kr = Math.min(player.hp - 1, player.kr + 1);
  } else {
    player.hp = 0;
    gameState = "GAMEOVER";
    Sound.stopBGM();
  }
}

// ==========================================
// 6. キー入力＆メイン更新・描画ループ
// ==========================================
const keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.key] = true;

  if (gameState === "TITLE" && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    Sound.init();
    Sound.playSE("select");
    gameState = "OVERWORLD";
    return;
  }

  if (gameState === "OVERWORLD" && owTalking && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    owStep++;
    if (owStep < owScripts.length) {
      startDialog(owScripts[owStep]);
    } else {
      owTalking = false;
      Sound.playSE("select");
      startIntroAttack();
    }
    return;
  }

  if (gameState === "MENU") {
    if (e.key === "ArrowLeft") {
      selectedBtn = (selectedBtn + 3) % 4;
      Sound.playSE("move");
      if (menuBoneTrapActive && (selectedBtn === 2 || selectedBtn === 3)) takeDamage();
    } else if (e.key === "ArrowRight") {
      selectedBtn = (selectedBtn + 1) % 4;
      Sound.playSE("move");
      if (menuBoneTrapActive && (selectedBtn === 2 || selectedBtn === 3)) takeDamage();
    } else if (e.key === "z" || e.key === "Z" || e.key === "Enter") {
      Sound.playSE("select");
      executeCommand(selectedBtn);
    }
  } else if (gameState === "ATTACK_BAR") {
    if (e.key === "z" || e.key === "Z" || e.key === "Enter") {
      triggerSlash(false);
    }
  } else if (gameState === "FINAL_SLEEP" && isSansSleeping && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    if (box.x <= 80 && box.y >= 290) {
      setBattleBox(568, 140);
      Sound.playSE("select");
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
    if (ch !== " " && ch !== "\n") Sound.playSE("sans_voice");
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
      if (gameState === "OVERWORLD") Sound.playSE("sans_voice");
      else Sound.playSE("move");
    }
    dialogIdx++;
  }

  if (popupTimer > 0) popupTimer--;
  if (slashTimer > 0) slashTimer--;
  if (blackoutTimer > 0) blackoutTimer--;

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

  if (gameState !== "ENEMY_TURN" && gameState !== "INTRO" && gameState !== "FINAL_SLEEP" && gameState !== "MERCY_TRAP") return;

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
    } else if (turnCount === 4) {
      // 後半戦：暗転テレポート攻撃（90フレームごとに一瞬真っ暗になり攻撃が切り替わる）
      if (turnTimer % 90 === 0) {
        blackoutTimer = 8;
        bones = [];
        blasters = [];
        const pattern = Math.floor(Math.random() * 2);
        if (pattern === 0) {
          spawnBlaster(box.x - 45, player.y, box.x + 16, player.y, 0, 32, 16);
          spawnBlaster(box.x + box.w + 45, player.y, box.x + box.w - 16, player.y, Math.PI, 32, 16);
        } else {
          spawnBlaster(player.x, box.y - 45, player.x, box.y + 16, Math.PI / 2, 32, 16);
          spawnBlaster(player.x, box.y + box.h + 45, player.x, box.y + box.h - 16, -Math.PI / 2, 32, 16);
        }
      }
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

  drawSansMain(320, 44);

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
    ctx.fillText(popupText, 320 - popupText.length * 9, 10);
  }

  if (speechText) {
    drawPixelSpeechBubble(385, 52, 225, 118, speechText);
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

  // 後半戦の暗転テレポート演出（画面が一瞬真っ暗になる）
  if (blackoutTimer > 0) {
    drawPixelRect(0, 0, 640, 480, "#000000");
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
