// ==========================================
// 1. 高音質 Web Audio API サウンドエンジン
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

  playTone(freq, type, duration, vol = 0.08, slideTo = null) {
    if (!this.ctx || freq <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise(duration, vol = 0.12) {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 900;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  playMenuMove() { this.playTone(440, "square", 0.05, 0.05); }
  playSelect() {
    this.playTone(660, "square", 0.06, 0.07);
    setTimeout(() => this.playTone(880, "square", 0.08, 0.07), 45);
  }
  playSansVoice() { this.playTone(92 + Math.random() * 14, "sawtooth", 0.055, 0.08); }
  playTextBlip() { this.playTone(320, "square", 0.03, 0.04); }
  playSlam() { this.playTone(150, "triangle", 0.25, 0.25, 28); }
  playHurt() { this.playTone(115, "sawtooth", 0.05, 0.1, 70); }
  playSlash() {
    this.playTone(1400, "sawtooth", 0.18, 0.16, 120);
    this.playNoise(0.15, 0.1);
  }

  playBlasterCharge() {
    this.playTone(220, "sawtooth", 0.45, 0.07, 880);
    this.playTone(330, "square", 0.45, 0.05, 1320);
  }

  playBlasterFire() {
    this.playTone(180, "sawtooth", 0.42, 0.22, 42);
    this.playTone(90, "square", 0.42, 0.18, 30);
    this.playNoise(0.38, 0.18);
  }

  playEncounter() {
    this.playTone(587.33, "square", 0.08, 0.1);
    setTimeout(() => this.playTone(880, "square", 0.15, 0.1), 80);
  }

  startMegalovania() {
    if (this.bgmInterval) return;

    const lead = [
      293.66, 293.66, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
      261.63, 261.63, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
      246.94, 246.94, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0,
      233.08, 233.08, 587.33, 0, 440.00, 0, 0, 415.30, 0, 392.00, 0, 349.23, 293.66, 349.23, 392.00, 0
    ];

    const subLead = [
      587.33, 0, 0, 587.33, 0, 587.33, 0, 523.25, 0, 587.33, 0, 698.46, 0, 587.33, 0, 0,
      523.25, 0, 0, 523.25, 0, 523.25, 0, 493.88, 0, 523.25, 0, 587.33, 0, 523.25, 0, 0,
      493.88, 0, 0, 493.88, 0, 493.88, 0, 466.16, 0, 493.88, 0, 587.33, 0, 493.88, 0, 0,
      466.16, 0, 0, 466.16, 0, 440.00, 0, 466.16, 0, 523.25, 0, 587.33, 0, 659.25, 0, 0
    ];

    const bass = [
      73.42, 0, 73.42, 73.42, 0, 73.42, 0, 73.42, 73.42, 0, 73.42, 0, 73.42, 0, 73.42, 73.42,
      65.41, 0, 65.41, 65.41, 0, 65.41, 0, 65.41, 65.41, 0, 65.41, 0, 65.41, 0, 65.41, 65.41,
      61.74, 0, 61.74, 61.74, 0, 61.74, 0, 61.74, 61.74, 0, 61.74, 0, 61.74, 0, 61.74, 61.74,
      58.27, 0, 58.27, 58.27, 0, 58.27, 0, 58.27, 58.27, 0, 58.27, 0, 58.27, 0, 58.27, 58.27
    ];

    this.bgmStep = 0;
    this.bgmInterval = setInterval(() => {
      if (!this.ctx || currentScene !== "BATTLE" || gameState === "GAMEOVER" || isSansSleeping) return;

      const idx = this.bgmStep % 64;
      const loopCount = Math.floor(this.bgmStep / 64);

      if (lead[idx] > 0) {
        this.playTone(lead[idx], "square", 0.11, 0.055);
      }
      if (loopCount >= 1 && subLead[idx] > 0) {
        this.playTone(subLead[idx], "triangle", 0.14, 0.06);
      }
      if (bass[idx] > 0) {
        this.playTone(bass[idx], "sawtooth", 0.12, 0.075);
      }
      if (idx % 4 === 0) {
        this.playTone(110, "sine", 0.08, 0.14, 32);
      }
      if (idx % 8 === 4) {
        this.playNoise(0.08, 0.06);
      }

      this.bgmStep++;
    }, 122);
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
// 2. シーン管理（タイトル → 最後の回廊 → バトル）
// ==========================================
let currentScene = "TITLE";
let playerName = "CHARA";

const sceneTitle = document.getElementById("scene-title");
const sceneOverworld = document.getElementById("scene-overworld");
const sceneBattle = document.getElementById("scene-battle");
const nameInput = document.getElementById("player-name-input");
const btnStartGame = document.getElementById("btn-start-game");

function switchScene(scene) {
  currentScene = scene;
  sceneTitle.classList.toggle("hidden", scene !== "TITLE");
  sceneOverworld.classList.toggle("hidden", scene !== "OVERWORLD");
  sceneBattle.classList.toggle("hidden", scene !== "BATTLE");
}

btnStartGame.addEventListener("click", () => {
  sound.init();
  sound.playSelect();
  playerName = nameInput.value.trim().toUpperCase() || "CHARA";
  document.getElementById("hud-name").textContent = playerName;
  switchScene("OVERWORLD");
});

// ==========================================
// 3. フィールド探索（最後の回廊・ステンドグラス）
// ==========================================
const owCanvas = document.getElementById("overworld-canvas");
const owCtx = owCanvas.getContext("2d");
const owDialogBox = document.getElementById("ow-dialog-box");
const owText = document.getElementById("ow-text");

const owPlayer = { x: 80, y: 260, w: 24, h: 36, speed: 3.5 };
const owSans = { x: 480, y: 255, w: 26, h: 38 };
let owTalking = false;
let owDialogIndex = 0;

const owLines = [
  "……やっと きたな。",
  "おまえは これまで たくさんの\nEXP を かせいできた。",
  "だが EXP とは なにか しってるか？\n「エクスキューション・ポイント（さつりくすう）」だ。",
  "……きょうは いい てんきだな。\nとりたちは うたい はなは さきほこる……",
  "こんな ひには おまえみたいな ヤツは……\nじごくで もえて しまえば いい。"
];

function updateOverworld() {
  if (currentScene !== "OVERWORLD" || owTalking) return;

  if (keys["ArrowLeft"] || keys["a"]) owPlayer.x = Math.max(20, owPlayer.x - owPlayer.speed);
  if (keys["ArrowRight"] || keys["d"]) owPlayer.x = Math.min(590, owPlayer.x + owPlayer.speed);
  if (keys["ArrowUp"] || keys["w"]) owPlayer.y = Math.max(210, owPlayer.y - owPlayer.speed);
  if (keys["ArrowDown"] || keys["s"]) owPlayer.y = Math.min(340, owPlayer.y + owPlayer.speed);

  if (Math.abs(owPlayer.x - owSans.x) < 65) {
    startOwConversation();
  }
}

function startOwConversation() {
  owTalking = true;
  owDialogIndex = 0;
  owDialogBox.classList.remove("hidden");
  showOwLine(owLines[0]);
}

function showOwLine(text) {
  owText.textContent = "";
  let i = 0;
  const timer = setInterval(() => {
    if (i < text.length) {
      owText.textContent += text[i];
      if (text[i] !== " " && text[i] !== "\n") sound.playSansVoice();
      i++;
    } else {
      clearInterval(timer);
    }
  }, 40);
}

function drawOverworld() {
  if (currentScene !== "OVERWORLD") return;
  owCtx.clearRect(0, 0, owCanvas.width, owCanvas.height);

  owCtx.fillStyle = "#332200";
  owCtx.fillRect(0, 0, 640, 210);
  owCtx.fillStyle = "#d49b27";
  owCtx.fillRect(0, 210, 640, 170);

  for (let x = 60; x < 600; x += 160) {
    owCtx.fillStyle = "#ffdd55";
    owCtx.fillRect(x, 30, 70, 140);
    owCtx.beginPath();
    owCtx.arc(x + 35, 30, 35, Math.PI, 0);
    owCtx.fill();

    owCtx.fillStyle = "rgba(255, 235, 130, 0.28)";
    owCtx.beginPath();
    owCtx.moveTo(x, 210);
    owCtx.lineTo(x + 70, 210);
    owCtx.lineTo(x + 110, 380);
    owCtx.lineTo(x - 40, 380);
    owCtx.closePath();
    owCtx.fill();

    owCtx.fillStyle = "#000000";
    owCtx.fillRect(x + 95, 0, 38, 420);
  }

  owCtx.fillStyle = "#ffcc99";
  owCtx.fillRect(owPlayer.x + 4, owPlayer.y, 16, 14);
  owCtx.fillStyle = "#442200";
  owCtx.fillRect(owPlayer.x + 2, owPlayer.y, 20, 6);
  owCtx.fillStyle = "#3366cc";
  owCtx.fillRect(owPlayer.x + 4, owPlayer.y + 14, 16, 14);
  owCtx.fillStyle = "#ff66aa";
  owCtx.fillRect(owPlayer.x + 4, owPlayer.y + 18, 16, 4);

  owCtx.fillStyle = "#ffffff";
  owCtx.fillRect(owSans.x + 4, owSans.y, 18, 15);
  owCtx.fillStyle = "#2b65ec";
  owCtx.fillRect(owSans.x + 2, owSans.y + 15, 22, 16);
  owCtx.fillStyle = "#111111";
  owCtx.fillRect(owSans.x + 5, owSans.y + 31, 16, 7);
}

// ==========================================
// 4. バトル画面（サンズドット絵・表情・居眠り）
// ==========================================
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

const colorPalette = { W: "#ffffff", B: "#111111", U: "#2b65ec", P: "#ff99cc" };

let sansFaceMode = "NORMAL";
let isSansSleeping = false;
let globalFrame = 0;

function drawSans() {
  sCtx.clearRect(0, 0, sansCanvas.width, sansCanvas.height);
  const pixelSize = 5;
  const offsetX = 40;
  const bobSpeed = isSansSleeping ? 0.03 : 0.08;
  const bobAmp = isSansSleeping ? 5 : 3;
  const bobY = gameState === "GAMEOVER" ? 0 : Math.sin(globalFrame * bobSpeed) * bobAmp;
  const offsetY = 50 + bobY;

  for (let r = 0; r < sansSpriteMap.length; r++) {
    for (let c = 0; c < sansSpriteMap[r].length; c++) {
      const ch = sansSpriteMap[r][c];
      if (ch === ".") continue;

      let fill = colorPalette[ch];

      if ((r === 5 || r === 6) && ((c >= 7 && c <= 10) || (c >= 13 && c <= 16))) {
        if (sansFaceMode === "DARK") {
          fill = "#111111";
        } else if (sansFaceMode === "SLEEP") {
          fill = r === 6 ? "#111111" : "#ffffff";
        } else if (sansFaceMode === "GLOW" && c >= 13 && c <= 16) {
          fill = Math.floor(globalFrame / 3) % 2 === 0 ? "#00ffff" : "#ffff00";
        }
      }

      sCtx.fillStyle = fill;
      sCtx.fillRect(offsetX + c * pixelSize, offsetY + r * pixelSize, pixelSize, pixelSize);
    }
  }

  if (isSansSleeping) {
    sCtx.fillStyle = "#ffffff";
    sCtx.font = "bold 18px Courier New";
    const zOffset = Math.sin(globalFrame * 0.05) * 5;
    sCtx.fillText("Zzz...", 145, 55 + zOffset);
  }
}
// ==========================================
// 5. 本家風ガスターブラスター（顎開閉＆極太レーザー）
// ==========================================
let blasters = [];

function spawnBlaster(startX, startY, targetX, targetY, angle, delay = 42, duration = 24, beamW = 36) {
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
    beamWidth: beamW,
    fired: false
  });
}

function updateBlasters() {
  for (let i = blasters.length - 1; i >= 0; i--) {
    let gb = blasters[i];
    gb.timer++;
    gb.x += (gb.targetX - gb.x) * 0.18;
    gb.y += (gb.targetY - gb.y) * 0.18;

    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      if (!gb.fired) {
        gb.fired = true;
        sound.playBlasterFire();
        gb.targetX -= Math.cos(gb.angle) * 14;
        gb.targetY -= Math.sin(gb.angle) * 14;
      }

      boxWrapper.style.transform = `translate(${(Math.random() - 0.5) * 8}px, ${(Math.random() - 0.5) * 8}px)`;

      const dx = player.x - gb.x;
      const dy = player.y - gb.y;
      const localX = dx * Math.cos(-gb.angle) - dy * Math.sin(-gb.angle);
      const localY = dx * Math.sin(-gb.angle) + dy * Math.cos(-gb.angle);

      if (localX > 0 && Math.abs(localY) < gb.beamWidth / 2 + player.size / 2 - 3) {
        takeDamage();
      }
    }

    if (gb.timer > gb.delay + gb.duration + 12) {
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

    let jawOpen = 0;
    if (gb.timer > gb.delay - 12 && gb.timer <= gb.delay + gb.duration) {
      jawOpen = 10;
    }

    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      const progress = (gb.timer - gb.delay) / gb.duration;
      const pulse = Math.sin(gb.timer * 1.5) * 4;
      const outerW = (gb.beamWidth + 10 + pulse) * (1 - progress * 0.35);
      const innerW = (gb.beamWidth - 6 + pulse) * (1 - progress * 0.35);

      ctx.fillStyle = "rgba(0, 255, 255, 0.45)";
      ctx.fillRect(16, -outerW / 2, 650, outerW);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(16, -innerW / 2, 650, innerW);
    } else if (gb.timer <= gb.delay) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(650, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-20, -18 - jawOpen * 0.4);
    ctx.lineTo(14, -15 - jawOpen * 0.5);
    ctx.lineTo(24, -6 - jawOpen * 0.6);
    ctx.lineTo(18, -1 - jawOpen * 0.6);
    ctx.lineTo(8, -4 - jawOpen * 0.5);
    ctx.lineTo(-16, -4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.lineTo(8, 4 + jawOpen * 0.5);
    ctx.lineTo(18, 1 + jawOpen * 0.6);
    ctx.lineTo(24, 6 + jawOpen * 0.6);
    ctx.lineTo(14, 15 + jawOpen * 0.5);
    ctx.lineTo(-20, 18 + jawOpen * 0.4);
    ctx.closePath();
    ctx.fill();

    ctx.fillRect(-26, -16, 8, 5);
    ctx.fillRect(-26, 11, 8, 5);

    ctx.fillStyle = gb.timer > gb.delay - 15 ? "#00ffff" : "#000000";
    ctx.fillRect(0, -11 - jawOpen * 0.4, 9, 5);
    ctx.fillRect(0, 6 + jawOpen * 0.4, 9, 5);

    ctx.restore();
  }
}

// ==========================================
// 6. バトル進行（緑の足場・必殺技・居眠りトドメ）
// ==========================================
let gameState = "INTRO";
let selectedBtnIndex = 0;
let turnCount = 0;
let turnTimer = 0;
let krTimer = 0;
let attackBarPos = 20;
let slashEffectTimer = 0;
let boxMovePhase = false;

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
let platforms = [];
let warningZones = [];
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
      if (char !== " " && char !== "\n") sound.playSansVoice();
      idx++;
    } else {
      clearInterval(typewriterTimer);
      if (callback) setTimeout(callback, 950);
    }
  }, 42);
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
      if (char !== " " && char !== "\n") sound.playTextBlip();
      idx++;
    } else {
      clearInterval(typewriterTimer);
    }
  }, 28);
}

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
  }, 300);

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
    slamSoul("DOWN");
    warningZones.push({ x: 0, y: 125, w: 220, h: 55, timer: 22 });
    setTimeout(() => {
      bones.push({ x: 0, y: 125, w: 220, h: 55, vx: 0, vy: 0, life: 35, color: "white" });
    }, 360);

    setTimeout(() => {
      player.mode = "RED";
      for (let i = 0; i < 7; i++) {
        setTimeout(() => {
          const gapY = 48 + Math.sin(i * 0.8) * 35;
          bones.push({ x: 220, y: 0, w: 14, h: gapY, vx: -4.5, vy: 0, life: 100, color: "white" });
          bones.push({ x: 220, y: gapY + 55, w: 14, h: 180, vx: -4.5, vy: 0, life: 100, color: "white" });
        }, i * 175);
      }
    }, 1050);

    setTimeout(() => {
      spawnBlaster(110, -40, 110, 22, Math.PI / 2, 38, 18);
      spawnBlaster(110, 220, 110, 158, -Math.PI / 2, 38, 18);
      spawnBlaster(-40, 90, 22, 90, 0, 38, 18);
      spawnBlaster(260, 90, 198, 90, Math.PI, 38, 18);
    }, 2900);

    setTimeout(() => {
      sansFaceMode = "DARK";
      showSpeech("……さて、はじめようか。", () => {
        sansFaceMode = "NORMAL";
        sound.startMegalovania();
        endEnemyTurn("* サンズが あらわれた！");
      });
    }, 4300);
  });
}

function startEnemyTurn() {
  gameState = "ENEMY_TURN";
  dialogText.classList.add("hidden");
  bones = [];
  blasters = [];
  platforms = [];
  turnCount++;

  if (turnCount === 1) {
    turnTimer = 340;
    setBoxSize(260, 160);
    player.x = 130;
    player.y = 140;
    player.mode = "BLUE";
    showSpeech("みずいろの こうげきは\nうごかなければ あたらないぜ。");
  } else if (turnCount === 2) {
    turnTimer = 420;
    setBoxSize(340, 180);
    player.x = 90;
    player.y = 70;
    player.mode = "BLUE";
    player.vy = 0;
    showSpeech("したを みるなよ。\nあしばから おちたら おわりだ。");

    bones.push({ x: 0, y: 155, w: 340, h: 25, vx: 0, vy: 0, life: 450, color: "white" });
    platforms.push({ x: 50, y: 105, w: 80, h: 8, vx: 0 });
    platforms.push({ x: 200, y: 85, w: 80, h: 8, vx: -1.5 });
  } else if (turnCount === 3) {
    turnTimer = 360;
    setBoxSize(240, 180);
    player.x = 120;
    player.y = 90;
    player.mode = "RED";
    showSpeech("もう そろそろ\nあきてきたんじゃないか？");
  } else {
    startSpecialAttackAndSleep();
  }
}

function startSpecialAttackAndSleep() {
  gameState = "FINAL_TURN";
  setBoxSize(220, 180);
  player.x = 110;
  player.y = 90;
  player.mode = "RED";

  sansFaceMode = "DARK";
  showSpeech("……オレの ひっさつわざを みせてやる。\nそれは……「なにも しない」ことだ！", () => {
    showSpeech("オレの ターンが おわらないかぎり\nおまえは こうげき できない……\nずっと ここで まってろ。", () => {
      setTimeout(() => {
        sansFaceMode = "SLEEP";
        isSansSleeping = true;
        sound.stopBgm();
        speechBubble.classList.add("hidden");
        boxMovePhase = true;
        player.x = 110;
        player.y = 90;
      }, 3000);
    });
  });
}

function endEnemyTurn(msg = "* サンズは ようすを うかがっている。") {
  gameState = "MENU";
  bones = [];
  blasters = [];
  platforms = [];
  warningZones = [];
  speechBubble.classList.add("hidden");
  setBoxSize(560, 160);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  showDialog(msg);
}

// ==========================================
// 7. コマンド＆トドメ演出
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
    player.hp = Math.min(player.maxHp, player.hp + 50);
    player.kr = 0;
    updateHpUI();
    showDialog("* バタースコッチパイを たべた！\n* HPが かいふくした！");
    setTimeout(startEnemyTurn, 1600);
  } else if (cmd === "MERCY") {
    showDialog("* にがす ことは できない。");
    setTimeout(startEnemyTurn, 1400);
  }
}

function triggerSlash(isFinalHit = false) {
  gameState = "SLASH_ANIM";
  attackUi.classList.add("hidden");
  sound.playSlash();
  slashEffectTimer = 28;

  if (!isFinalHit) {
    setTimeout(() => {
      sansCanvas.style.transform = "translateX(-65px)";
      showDialog("* MISS");
    }, 150);

    setTimeout(() => {
      sansCanvas.style.transform = "translateX(0)";
      startEnemyTurn();
    }, 1100);
  } else {
    sansFaceMode = "NORMAL";
    isSansSleeping = false;
    setTimeout(() => {
      sansCanvas.style.transform = "translateX(-65px)";
      showDialog("* MISS");
      setTimeout(() => {
        sound.playSlash();
        slashEffectTimer = 30;
        sansCanvas.style.transform = "translateX(-65px) rotate(-8deg)";
        showDialog("* 9999999");

        setTimeout(() => {
          sansFaceMode = "DARK";
          showSpeech("……そ、そうか……\n……じゃあな、パピルス。\nグリルビーズに いってくるぜ……", () => {
            sansCanvas.style.opacity = "0";
            showDialog("* しょうりした！\n* 0 EXP と 0 ゴールドを かくとく！\n* LOVE が 20 に あがった！");
          });
        }, 1200);
      }, 750);
    }, 150);
  }
}

function takeDamage() {
  if (gameState === "GAMEOVER" || isSansSleeping) return;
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
// 8. キー入力＆メインループ
// ==========================================
const keys = {};
let boxOffsetX = 0;
let boxOffsetY = 0;

window.addEventListener("keydown", (e) => {
  keys[e.key] = true;

  if (currentScene === "TITLE" && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    if (document.activeElement !== nameInput) {
      btnStartGame.click();
    }
    return;
  }

  if (currentScene === "OVERWORLD" && owTalking && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
    owDialogIndex++;
    if (owDialogIndex < owLines.length) {
      showOwLine(owLines[owDialogIndex]);
    } else {
      owDialogBox.classList.add("hidden");
      sound.playEncounter();
      setTimeout(() => {
        switchScene("BATTLE");
        startIntroAttack();
      }, 300);
    }
    return;
  }

  if (currentScene === "BATTLE") {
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
        triggerSlash(false);
      }
    } else if (boxMovePhase && (e.key === "z" || e.key === "Z" || e.key === "Enter")) {
      if (boxOffsetX <= -140 && boxOffsetY >= 80) {
        boxMovePhase = false;
        boxWrapper.style.left = "0px";
        boxWrapper.style.top = "0px";
        setBoxSize(560, 160);
        sound.playSelect();
        triggerSlash(true);
      }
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

function updateBattle() {
  if (currentScene !== "BATTLE") return;
  globalFrame++;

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

  if (player.kr > 0 && gameState !== "GAMEOVER") {
    krTimer++;
    if (krTimer % 16 === 0 && player.hp > 1) {
      player.hp--;
      player.kr--;
      updateHpUI();
    }
  }

  if (gameState !== "ENEMY_TURN" && gameState !== "INTRO" && gameState !== "FINAL_TURN") return;

  if (boxMovePhase) {
    if (keys["ArrowLeft"] || keys["a"]) boxOffsetX = Math.max(-170, boxOffsetX - 3);
    if (keys["ArrowRight"] || keys["d"]) boxOffsetX = Math.min(170, boxOffsetX + 3);
    if (keys["ArrowUp"] || keys["w"]) boxOffsetY = Math.max(-40, boxOffsetY - 3);
    if (keys["ArrowDown"] || keys["s"]) boxOffsetY = Math.min(110, boxOffsetY + 3);
    boxWrapper.style.left = `${boxOffsetX}px`;
    boxWrapper.style.top = `${boxOffsetY}px`;
  }

  if (gameState === "ENEMY_TURN") {
    turnTimer--;
    if (turnTimer <= 0) {
      endEnemyTurn();
      return;
    }

    if (turnCount === 1) {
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
    } else if (turnCount === 2) {
      if (turnTimer % 75 === 0) {
        const py = 75 + Math.random() * 45;
        platforms.push({ x: canvas.width, y: py, w: 75, h: 8, vx: -2.5 });
        bones.push({ x: canvas.width + 25, y: 0, w: 14, h: py - 45, vx: -2.5, vy: 0, life: 180, color: "white" });
      }
    } else if (turnCount === 3) {
      if (turnTimer % 58 === 0) {
        const side = Math.floor(Math.random() * 4);
        let sx, sy, tx, ty;
        if (side === 0) { sx = player.x; sy = -40; tx = player.x; ty = 22; }
        else if (side === 1) { sx = player.x; sy = 220; tx = player.x; ty = 158; }
        else if (side === 2) { sx = -40; sy = player.y; tx = 22; ty = player.y; }
        else { sx = 280; sy = player.y; tx = 218; ty = player.y; }
        const angle = Math.atan2(player.y - ty, player.x - tx);
        spawnBlaster(sx, sy, tx, ty, angle, 38, 18);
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
        player.x + player.size / 2 > pf.x &&
        player.x - player.size / 2 < pf.x + pf.w &&
        prevY + player.size / 2 <= pf.y + 4 &&
        player.y + player.size / 2 >= pf.y
      ) {
        player.y = pf.y - player.size / 2;
        player.vy = 0;
        player.isGrounded = true;
        player.x += pf.vx;
      }
    }

    if (player.y >= canvas.height - player.size / 2) {
      player.y = canvas.height - player.size / 2;
      player.vy = 0;
      player.isGrounded = true;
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

    if (hit && (b.color === "white" || (b.color === "#00ffff" && isMoving))) {
      takeDamage();
    }

    if (b.life <= 0 || b.x + b.w < -40) bones.splice(i, 1);
  }

  for (let i = warningZones.length - 1; i >= 0; i--) {
    warningZones[i].timer--;
    if (warningZones[i].timer <= 0) warningZones.splice(i, 1);
  }

  updateBlasters();
}

function drawBattle() {
  if (currentScene !== "BATTLE") return;
  drawSans();

  if (slashEffectTimer > 0) {
    slashEffectTimer--;
    sCtx.strokeStyle = "#ff0000";
    sCtx.lineWidth = 5;
    sCtx.beginPath();
    sCtx.moveTo(45, 45);
    sCtx.lineTo(155, 165);
    sCtx.stroke();
  }

  if (gameState === "GAMEOVER") {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.font = "28px Courier New";
    ctx.fillText("GAME OVER", 40, 95);
    return;
  }

  if (gameState !== "ENEMY_TURN" && gameState !== "INTRO" && gameState !== "FINAL_TURN") return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let wz of warningZones) {
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;
    ctx.strokeRect(wz.x + 2, wz.y + 2, wz.w - 4, wz.h - 4);
  }

  for (let pf of platforms) {
    ctx.fillStyle = "#00ff00";
    ctx.fillRect(pf.x, pf.y, pf.w, pf.h);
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

function mainLoop() {
  updateOverworld();
  drawOverworld();
  updateBattle();
  drawBattle();
  requestAnimationFrame(mainLoop);
}

updateHpUI();
mainLoop();
