const canvas = document.getElementById("battle-box");
const ctx = canvas.getContext("2d");
const sansCanvas = document.getElementById("sans-canvas");
const sCtx = sansCanvas.getContext("2d");
const boxWrapper = document.getElementById("box-wrapper");
const dialogText = document.getElementById("dialog-text");
const speechBubble = document.getElementById("speech-bubble");
const attackUi = document.getElementById("attack-ui");
const attackBar = document.getElementById("attack-bar");
const hpBarFill = document.getElementById("hp-bar-fill");
const krBarFill = document.getElementById("kr-bar-fill");
const hpText = document.getElementById("hp-text");
const buttons = document.querySelectorAll(".cmd-btn");
const startOverlay = document.getElementById("start-overlay");

// ==========================================
// 1. Web Audio API サウンドエンジン（全効果音＆BGM）
// ==========================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmInterval = null;
    this.bgmStep = 0;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // メニューカーソル音
  playMenuMove() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  // メニュー決定音
  playSelect() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(660, this.ctx.currentTime);
    osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.04);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  // サンズの低音ボイス（「へへへ」の低い声）
  playSansVoice() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(95 + Math.random() * 15, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.055);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.055);
  }

  // ナレーションテキスト音
  playTextBlip() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(320, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.03);
  }

  // 重力叩きつけ音（ドンッ！）
  playSlam() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  // ガスターブラスター チャージ音
  playBlasterCharge() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(720, this.ctx.currentTime + 0.45);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.45);
  }

  // ガスターブラスター ビーム発射音
  playBlasterFire() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(55, this.ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.35);
  }

  // ダメージ音（カルマのガリガリ音）
  playHurt() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(110, this.ctx.currentTime);
    osc.frequency.setValueAtTime(75, this.ctx.currentTime + 0.02);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  // 斬撃音（シュバッ！）
  playSlash() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.18);
  }

  // BGM: Megalovania風メインリフ（16分音符ループ）
  startMegalovania() {
    if (this.bgmInterval) return;
    // D4, D4, D5, A4, 0, Ab4, 0, G4, 0, F4, D4, F4, G4 (周波数リスト)
    const melody = [
      293.66, 293.66, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
      261.63, 261.63, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
      246.94, 246.94, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
      233.08, 233.08, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0
    ];

    this.bgmStep = 0;
    this.bgmInterval = setInterval(() => {
      if (!this.ctx || gameState === "GAMEOVER") return;
      const freq = melody[this.bgmStep % melody.length];
      if (freq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.055, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.11);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.11);
      }
      this.bgmStep++;
    }, 125); // BPM 120の16分音符相当
  }

  stopBgm() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

const sound = new SoundEngine();

// ==========================================
// 2. サンズのドット絵（表情差分付き）
// ==========================================
const sansSpriteMap = [
  "........BBBBBBBB........",
  "......BBWWWWWWWWBB......",
  ".....BWWWWWWWWWWWWB.....",
  "....BWWWWWWWWWWWWWWB....",
  "....BWWWWWWWWWWWWWWB....",
  "....BWWBBBBWWBBBBWWB....",
  "....BWWBWWBWWBWWBWWB....",
  "....BWWWWWWBBWWWWWWB....",
  ".....BWWWWWWWWWWWWB.....",
  "......BBWBBBBBBWBB......",
  ".......BBWWWWWWBB.......",
  ".....BBUUWWWWWWUUBB.....",
  "...BBUUUUUWWWWUUUUUBB...",
  "..BBUUUUUUWWWWUUUUUUBB..",
  ".BBUUUUUUUWWWWUUUUUUUBB.",
  ".BBUUUBUUUWWWWUUUBUUUBB.",
  ".BBWWUBUUUWWWWUUUBUWWBB.",
  "..BBB.BUUUWWWWUUUB.BBB..",
  "......BBBBBBBBBBBB......",
  "......BBBBBBBBBBBB......",
  "......BBBB..BBBB........",
  ".....BWWWWB.BWWWWB......",
  "....BPPPPPPBBPPPPPPB...."
];

const colorPalette = {
  W: "#ffffff",
  B: "#111111",
  U: "#2b65ec",
  P: "#ff99cc"
};

let sansFaceMode = "NORMAL"; // 'NORMAL', 'DARK'（黒目）, 'GLOW'（青黄発光）
let globalFrame = 0;

function drawSans() {
  sCtx.clearRect(0, 0, sansCanvas.width, sansCanvas.height);
  const pixelSize = 5;
  const offsetX = 30;
  const bobY = gameState === "GAMEOVER" ? 0 : Math.sin(globalFrame * 0.08) * 3;
  const offsetY = 45 + bobY;

  for (let r = 0; r < sansSpriteMap.length; r++) {
    for (let c = 0; c < sansSpriteMap[r].length; c++) {
      const ch = sansSpriteMap[r][c];
      if (ch === ".") continue;

      let fill = colorPalette[ch];

      // 目の領域の表情変化（行5〜6）
      if ((r === 5 || r === 6) && ((c >= 7 && c <= 10) || (c >= 13 && c <= 16))) {
        if (sansFaceMode === "DARK") {
          fill = "#111111"; // 本気モードの黒目
        } else if (sansFaceMode === "GLOW" && c >= 13 && c <= 16) {
          fill = Math.floor(globalFrame / 3) % 2 === 0 ? "#00ffff" : "#ffff00";
        }
      }

      sCtx.fillStyle = fill;
      sCtx.fillRect(offsetX + c * pixelSize, offsetY + r * pixelSize, pixelSize, pixelSize);
    }
  }
}

// ==========================================
// 3. タイプライター文字送り関数
// ==========================================
let typewriterTimer = null;

function showSpeech(text, callback) {
  if (typewriterTimer) clearInterval(typewriterTimer);
  speechBubble.classList.remove("hidden");
  speechBubble.textContent = "";
  let idx = 0;

  typewriterTimer = setInterval(() => {
    if (idx < text.length) {
      const char = text[idx];
      speechBubble.textContent += char;
      if (char !== " " && char !== "\n") {
        sound.playSansVoice();
      }
      idx++;
    } else {
      clearInterval(typewriterTimer);
      if (callback) setTimeout(callback, 900);
    }
  }, 45);
}

function showDialog(text) {
  if (typewriterTimer) clearInterval(typewriterTimer);
  dialogText.classList.remove("hidden");
  dialogText.textContent = "";
  let idx = 0;

  typewriterTimer = setInterval(() => {
    if (idx < text.length) {
      const char = text[idx];
      dialogText.textContent += char;
      if (char !== " " && char !== "\n") {
        sound.playTextBlip();
      }
      idx++;
    } else {
      clearInterval(typewriterTimer);
    }
  }, 30);
}

// ==========================================
// 4. ゲーム状態・バトルシステム
// ==========================================
let gameState = "WAIT_START"; // WAIT_START -> INTRO -> ENEMY_TURN -> MENU -> ATTACK_MINIGAME -> GAMEOVER
let selectedBtnIndex = 0;
let turnCount = 0;
let turnTimer = 0;
let krTimer = 0;
let attackBarPos = 20;
let slashEffectTimer = 0;

const player = {
  x: 120,
  y: 80,
  size: 12,
  speed: 3.5,
  hp: 92,
  maxHp: 92,
  kr: 0,
  mode: "BLUE",
  gravityDir: "DOWN",
  vy: 0,
  gravity: 0.5,
  jumpPower: -8.5,
  isGrounded: false
};

let bones = [];
let blasters = [];
let warningZones = [];

// スタート画面解除
function startGame() {
  if (gameState !== "WAIT_START") return;
  sound.init();
  startOverlay.classList.add("hidden");
  startIntroAttack();
}

startOverlay.addEventListener("click", startGame);

// キー入力
const keys = {};
window.addEventListener("keydown", (e) => {
  if (gameState === "WAIT_START" && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    startGame();
    return;
  }

  keys[e.key] = true;

  if (gameState === "MENU") {
    if (e.key === "ArrowLeft") {
      selectedBtnIndex = (selectedBtnIndex + 3) % 4;
      sound.playMenuMove();
      updateButtons();
    } else if (e.key === "ArrowRight") {
      selectedBtnIndex = (selectedBtnIndex + 1) % 4;
      sound.playMenuMove();
      updateButtons();
    } else if (e.key === "z" || e.key === "Z" || e.key === "Enter") {
      sound.playSelect();
      executeCommand(buttons[selectedBtnIndex].dataset.cmd);
    }
  } else if (gameState === "ATTACK_MINIGAME") {
    if (e.key === "z" || e.key === "Z" || e.key === "Enter") {
      triggerSlash();
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
  if (player.mode === "BLUE" && player.gravityDir === "DOWN" && (e.key === "ArrowUp" || e.key === "w") && player.vy < -2) {
    player.vy = -2;
  }
});

function updateButtons() {
  buttons.forEach((btn, idx) => {
    btn.classList.toggle("active", idx === selectedBtnIndex);
  });
}

// ==========================================
// 5. ガスターブラスター
// ==========================================
function spawnBlaster(startX, startY, targetX, targetY, angle, delay = 42, duration = 22) {
  sound.playBlasterCharge();
  blasters.push({
    x: startX,
    y: startY,
    targetX: targetX,
    targetY: targetY,
    angle: angle,
    timer: 0,
    delay: delay,
    duration: duration,
    beamWidth: 34,
    fired: false
  });
}

function updateBlasters() {
  for (let i = blasters.length - 1; i >= 0; i--) {
    let gb = blasters[i];
    gb.timer++;
    gb.x += (gb.targetX - gb.x) * 0.16;
    gb.y += (gb.targetY - gb.y) * 0.16;

    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      if (!gb.fired) {
        gb.fired = true;
        sound.playBlasterFire();
      }
      boxWrapper.style.transform = `translate(${(Math.random() - 0.5) * 7}px, ${(Math.random() - 0.5) * 7}px)`;

      const dx = player.x - gb.targetX;
      const dy = player.y - gb.targetY;
      const localX = dx * Math.cos(-gb.angle) - dy * Math.sin(-gb.angle);
      const localY = dx * Math.sin(-gb.angle) + dy * Math.cos(-gb.angle);

      if (localX > 0 && Math.abs(localY) < gb.beamWidth / 2 + player.size / 2 - 2) {
        takeDamage();
      }
    }

    if (gb.timer > gb.delay + gb.duration + 10) {
      boxWrapper.style.transform = "translate(0, 0)";
      blasters.splice(i, 1);
    }
  }
}

function drawBlasters() {
  for (let gb of blasters) {
    ctx.save();
    ctx.translate(gb.x, gb.y);
    ctx.rotate(gb.angle);

    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      const progress = (gb.timer - gb.delay) / gb.duration;
      const currentW = gb.beamWidth * (1 - progress * 0.4);
      ctx.fillStyle = "white";
      ctx.fillRect(15, -currentW / 2, 600, currentW);
    } else if (gb.timer <= gb.delay) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(600, 0);
      ctx.stroke();
    }

    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.moveTo(-18, -16);
    ctx.lineTo(18, -12);
    ctx.lineTo(24, -4);
    ctx.lineTo(10, 0);
    ctx.lineTo(24, 4);
    ctx.lineTo(18, 12);
    ctx.lineTo(-18, 16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = gb.timer > gb.delay - 15 ? "#00ffff" : "#000000";
    ctx.fillRect(0, -9, 8, 5);
    ctx.fillRect(0, 4, 8, 5);

    ctx.restore();
  }
}

// ==========================================
// 6. ターン進行・開幕初見殺し攻撃
// ==========================================
function setBoxSize(w, h) {
  canvas.width = w;
  canvas.height = h;
  boxWrapper.style.width = `${w}px`;
  boxWrapper.style.height = `${h}px`;
}

function slamSoul(dir) {
  sansFaceMode = "GLOW";
  sound.playSlam();
  sansCanvas.style.transform = dir === "DOWN" ? "translateY(14px)" : "translateY(-14px)";
  setTimeout(() => {
    sansCanvas.style.transform = "translateY(0)";
    sansFaceMode = "NORMAL";
  }, 320);

  player.mode = "BLUE";
  player.gravityDir = dir;
  if (dir === "DOWN") player.vy = 15;
  if (dir === "UP") player.vy = -15;
}

function startIntroAttack() {
  gameState = "INTRO";
  dialogText.classList.add("hidden");
  setBoxSize(220, 180);
  player.x = 110;
  player.y = 90;
  player.mode = "BLUE";

  showSpeech("いつも みんな こう言うんだ。\n「どうして いきなり ひっさつわざを つかわないんだ？」ってな。", () => {
    // 1. 重力叩きつけ＆下から骨突き上げ
    slamSoul("DOWN");
    warningZones.push({ x: 0, y: 125, w: 220, h: 55, timer: 22 });
    setTimeout(() => {
      bones.push({ x: 0, y: 125, w: 220, h: 55, vx: 0, vy: 0, life: 35, color: "white" });
    }, 360);

    // 2. 骨のトンネル
    setTimeout(() => {
      player.mode = "RED";
      for (let i = 0; i < 8; i++) {
        setTimeout(() => {
          const gapY = 48 + Math.sin(i * 0.8) * 35;
          bones.push({ x: 220, y: 0, w: 14, h: gapY, vx: -4.5, vy: 0, life: 100, color: "white" });
          bones.push({ x: 220, y: gapY + 55, w: 14, h: 180, vx: -4.5, vy: 0, life: 100, color: "white" });
        }, i * 175);
      }
    }, 1100);

    // 3. ブラスター4連射（十字）
    setTimeout(() => {
      spawnBlaster(110, -40, 110, 20, Math.PI / 2, 38, 18);
      spawnBlaster(110, 220, 110, 160, -Math.PI / 2, 38, 18);
      spawnBlaster(-40, 90, 20, 90, 0, 38, 18);
      spawnBlaster(260, 90, 200, 90, Math.PI, 38, 18);
    }, 3100);

    // 4. ブラスター4連射（斜めクロス）
    setTimeout(() => {
      spawnBlaster(-30, -30, 25, 25, Math.PI / 4, 38, 18);
      spawnBlaster(250, -30, 195, 25, (Math.PI * 3) / 4, 38, 18);
      spawnBlaster(-30, 210, 25, 155, -Math.PI / 4, 38, 18);
      spawnBlaster(250, 210, 195, 155, (-Math.PI * 3) / 4, 38, 18);
    }, 4100);

    // 5. 開幕終了 → Megalovania開始！
    setTimeout(() => {
      sansFaceMode = "DARK";
      showSpeech("……さて、はじめようか。", () => {
        sansFaceMode = "NORMAL";
        sound.startMegalovania();
        endEnemyTurn("* サンズが あらわれた！");
      });
    }, 5300);
  });
}

function startEnemyTurn() {
  gameState = "ENEMY_TURN";
  dialogText.classList.add("hidden");
  bones = [];
  blasters = [];
  turnCount++;
  turnTimer = 360;

  setBoxSize(260, 160);
  player.x = 130;
  player.y = 140;
  player.vy = 0;

  if (turnCount % 2 === 1) {
    player.mode = "BLUE";
    player.gravityDir = "DOWN";
    showSpeech("みずいろの こうげきは\nうごかなければ あたらないぜ。");
  } else {
    player.mode = "RED";
    showSpeech("じごくの ような ひに なるぜ。");
  }
}

function endEnemyTurn(msg = "* サンズは ようすを うかがっている。") {
  gameState = "MENU";
  bones = [];
  blasters = [];
  warningZones = [];
  speechBubble.classList.add("hidden");
  setBoxSize(560, 160);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  showDialog(msg);
}

// ==========================================
// 7. コマンド＆目押し斬撃ミニゲーム
// ==========================================
function executeCommand(cmd) {
  if (cmd === "FIGHT") {
    gameState = "ATTACK_MINIGAME";
    dialogText.classList.add("hidden");
    attackUi.classList.remove("hidden");
    attackBarPos = 20;
  } else if (cmd === "ACT") {
    showDialog("* サンズ ATK 1 DEF 1\n* さいじゃくの てき。");
    setTimeout(startEnemyTurn, 1600);
  } else if (cmd === "ITEM") {
    player.hp = Math.min(player.maxHp, player.hp + 40);
    player.kr = 0;
    updateHpUI();
    showDialog("* バタースコッチパイを たべた！\n* HPが かいふくした！");
    setTimeout(startEnemyTurn, 1600);
  } else if (cmd === "MERCY") {
    showDialog("* にがす ことは できない。");
    setTimeout(startEnemyTurn, 1400);
  }
}

function triggerSlash() {
  gameState = "SLASH_ANIM";
  attackUi.classList.add("hidden");
  sound.playSlash();
  slashEffectTimer = 25;

  // サンズが華麗に横へ回避！
  setTimeout(() => {
    sansCanvas.style.transform = "translateX(-65px)";
    showDialog("* MISS");
  }, 150);

  setTimeout(() => {
    sansCanvas.style.transform = "translateX(0)";
    startEnemyTurn();
  }, 1100);
}

function takeDamage() {
  if (gameState === "GAMEOVER") return;
  sound.playHurt();
  if (player.hp > 1) {
    player.hp--;
    player.kr = Math.min(player.hp - 1, player.kr + 1);
  } else {
    player.hp = 0;
    gameState = "GAMEOVER";
    sound.stopBgm();
  }
  updateHpUI();
}

function updateHpUI() {
  const effectiveHp = Math.max(0, player.hp - player.kr);
  hpBarFill.style.width = `${(effectiveHp / player.maxHp) * 100}%`;
  krBarFill.style.width = `${(player.kr / player.maxHp) * 100}%`;
  hpText.textContent = `${player.hp} / ${player.maxHp}`;
  hpText.style.color = player.kr > 0 ? "#ff00ff" : "#ffffff";
}

// ==========================================
// 8. メインループ
// ==========================================
function update() {
  globalFrame++;

  // 目押しバーの移動
  if (gameState === "ATTACK_MINIGAME") {
    attackBarPos += 8;
    attackBar.style.left = `${attackBarPos}px`;
    if (attackBarPos > 530) {
      attackUi.classList.add("hidden");
      showDialog("* MISS");
      setTimeout(startEnemyTurn, 1000);
      gameState = "SLASH_ANIM";
    }
    return;
  }

  // カルマスリップダメージ
  if (player.kr > 0 && gameState !== "GAMEOVER") {
    krTimer++;
    if (krTimer % 16 === 0 && player.hp > 1) {
      player.hp--;
      player.kr--;
      updateHpUI();
    }
  }

  if (gameState !== "ENEMY_TURN" && gameState !== "INTRO") return;

  if (gameState === "ENEMY_TURN") {
    turnTimer--;
    if (turnTimer <= 0) {
      endEnemyTurn();
      return;
    }

    if (turnCount % 2 === 1) {
      if (turnTimer % 55 === 0) {
        const isBlueBone = (turnTimer / 55) % 2 === 0;
        bones.push({
          x: canvas.width,
          y: isBlueBone ? 0 : canvas.height - 42,
          w: 14,
          h: isBlueBone ? canvas.height : 42,
          vx: -4,
          vy: 0,
          life: 120,
          color: isBlueBone ? "#00ffff" : "white"
        });
      }
    } else {
      if (turnTimer % 65 === 0) {
        const side = Math.floor(Math.random() * 4);
        let sx, sy, tx, ty;
        if (side === 0) { sx = player.x; sy = -40; tx = player.x; ty = 20; }
        else if (side === 1) { sx = player.x; sy = 200; tx = player.x; ty = 140; }
        else if (side === 2) { sx = -40; sy = player.y; tx = 20; ty = player.y; }
        else { sx = 300; sy = player.y; tx = 240; ty = player.y; }
        const angle = Math.atan2(player.y - ty, player.x - tx);
        spawnBlaster(sx, sy, tx, ty, angle, 42, 18);
      }
    }
  }

  const prevX = player.x;
  const prevY = player.y;

  if ((keys["ArrowLeft"] || keys["a"]) && player.x > player.size / 2) player.x -= player.speed;
  if ((keys["ArrowRight"] || keys["d"]) && player.x < canvas.width - player.size / 2) player.x += player.speed;

  if (player.mode === "RED") {
    if ((keys["ArrowUp"] || keys["w"]) && player.y > player.size / 2) player.y -= player.speed;
    if ((keys["ArrowDown"] || keys["s"]) && player.y < canvas.height - player.size / 2) player.y += player.speed;
  } else {
    if (player.gravityDir === "DOWN") {
      if ((keys["ArrowUp"] || keys["w"]) && player.isGrounded) {
        player.vy = player.jumpPower;
        player.isGrounded = false;
      }
      player.vy += player.gravity;
      player.y += player.vy;
      if (player.y >= canvas.height - player.size / 2) {
        player.y = canvas.height - player.size / 2;
        player.vy = 0;
        player.isGrounded = true;
      }
    }
  }

  const isMoving = Math.abs(player.x - prevX) > 0.1 || Math.abs(player.y - prevY) > 0.1;

  for (let i = bones.length - 1; i >= 0; i--) {
    let b = bones[i];
    b.x += b.vx;
    b.y += b.vy;
    b.life--;

    const hit =
      player.x - player.size / 2 < b.x + b.w &&
      player.x + player.size / 2 > b.x &&
      player.y - player.size / 2 < b.y + b.h &&
      player.y + player.size / 2 > b.y;

    if (hit) {
      if (b.color === "white" || (b.color === "#00ffff" && isMoving)) {
        takeDamage();
      }
    }

    if (b.life <= 0 || b.x + b.w < -20) {
      bones.splice(i, 1);
    }
  }

  for (let i = warningZones.length - 1; i >= 0; i--) {
    warningZones[i].timer--;
    if (warningZones[i].timer <= 0) warningZones.splice(i, 1);
  }

  updateBlasters();
}

function draw() {
  drawSans();

  // 斬撃エフェクト（サンズの前に赤い斜線）
  if (slashEffectTimer > 0) {
    slashEffectTimer--;
    sCtx.strokeStyle = "#ff0000";
    sCtx.lineWidth = 4;
    sCtx.beginPath();
    sCtx.moveTo(40, 40);
    sCtx.lineTo(140, 150);
    sCtx.stroke();
  }

  if (gameState === "GAMEOVER") {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.font = "28px monospace";
    ctx.fillText("GAME OVER", 45, 90);
    return;
  }

  if (gameState !== "ENEMY_TURN" && gameState !== "INTRO") return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let wz of warningZones) {
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;
    ctx.strokeRect(wz.x + 2, wz.y + 2, wz.w - 4, wz.h - 4);
  }

  for (let b of bones) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x + 2, b.y, b.w - 4, b.h);
    ctx.fillRect(b.x, b.y, b.w, 5);
    ctx.fillRect(b.x, b.y + b.h - 5, b.w, 5);
  }

  drawBlasters();

  ctx.fillStyle = player.mode === "BLUE" ? "#0055ff" : "#ff0000";
  const s = player.size;
  const px = player.x - s / 2;
  const py = player.y - s / 2;
  ctx.fillRect(px + 2, py, 3, 3);
  ctx.fillRect(px + s - 5, py, 3, 3);
  ctx.fillRect(px, py + 2, s, 5);
  ctx.fillRect(px + 2, py + 7, s - 4, 3);
  ctx.fillRect(px + 4, py + 10, s - 8, 2);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

updateHpUI();
loop();
