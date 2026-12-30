const canvas = document.getElementById("battle-box");
const ctx = canvas.getContext("2d");
const sansCanvas = document.getElementById("sans-canvas");
const sCtx = sansCanvas.getContext("2d");
const boxWrapper = document.getElementById("box-wrapper");
const dialogText = document.getElementById("dialog-text");
const speechBubble = document.getElementById("speech-bubble");
const hpBarFill = document.getElementById("hp-bar-fill");
const krBarFill = document.getElementById("kr-bar-fill");
const hpText = document.getElementById("hp-text");
const buttons = document.querySelectorAll(".cmd-btn");

// ==========================================
// 1. サンズのドット絵データ（コード内生成）
// ==========================================
// W:白(骨/パーカー), B:黒(輪郭/ズボン), U:青(上着), C:水色(発光目), Y:黄色(発光目), P:ピンク(スリッパ)
const sansSpriteMap = [
  "........BBBBBBBB........",
  "......BBWWWWWWWWBB......",
  ".....BWWWWWWWWWWWWB.....",
  "....BWWWWWWWWWWWWWWB....",
  "....BWWWWWWWWWWWWWWB....",
  "....BWWBBBBWWBBBBWWB....",
  "....BWWBBBBWWBBEWWWB....",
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

let eyeGlowMode = false; // 左目が光るかどうか
let globalFrame = 0;

function drawSans() {
  sCtx.clearRect(0, 0, sansCanvas.width, sansCanvas.height);
  const pixelSize = 5;
  const offsetX = 20;
  // 呼吸による上下揺れ
  const bobY = gameState === "GAMEOVER" ? 0 : Math.sin(globalFrame * 0.08) * 3;
  const offsetY = 40 + bobY;

  for (let r = 0; r < sansSpriteMap.length; r++) {
    for (let c = 0; c < sansSpriteMap[r].length; c++) {
      const ch = sansSpriteMap[r][c];
      if (ch === ".") continue;

      if (ch === "E") {
        // サンズの左目（通常は黒、スキル発動時は水色と黄色で高速点滅）
        if (eyeGlowMode) {
          sCtx.fillStyle = Math.floor(globalFrame / 3) % 2 === 0 ? "#00ffff" : "#ffff00";
        } else {
          sCtx.fillStyle = "#111111";
        }
      } else {
        sCtx.fillStyle = colorPalette[ch];
      }
      sCtx.fillRect(offsetX + c * pixelSize, offsetY + r * pixelSize, pixelSize, pixelSize);
    }
  }
}

// ==========================================
// 2. ゲーム状態とプレイヤー設定
// ==========================================
let gameState = "INTRO"; // INTRO -> ENEMY_TURN -> MENU -> GAMEOVER
let selectedBtnIndex = 0;
let turnCount = 0;
let turnTimer = 0;
let krTimer = 0;

const player = {
  x: 120,
  y: 80,
  size: 12,
  speed: 3.5,
  hp: 92,
  maxHp: 92,
  kr: 0,
  mode: "BLUE", // 'RED' または 'BLUE'
  gravityDir: "DOWN", // 'DOWN', 'UP', 'LEFT', 'RIGHT'
  vx: 0,
  vy: 0,
  gravity: 0.5,
  jumpPower: -8.5,
  isGrounded: false
};

let bones = [];
let blasters = [];
let warningZones = [];

// キー入力
const keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.key] = true;

  if (gameState === "MENU") {
    if (e.key === "ArrowLeft") {
      selectedBtnIndex = (selectedBtnIndex + 3) % 4;
      updateButtons();
    } else if (e.key === "ArrowRight") {
      selectedBtnIndex = (selectedBtnIndex + 1) % 4;
      updateButtons();
    } else if (e.key === "z" || e.key === "Z" || e.key === "Enter") {
      executeCommand(buttons[selectedBtnIndex].dataset.cmd);
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
  // ジャンプの微調整
  if (player.mode === "BLUE") {
    if (player.gravityDir === "DOWN" && (e.key === "ArrowUp" || e.key === "w") && player.vy < -2) {
      player.vy = -2;
    }
  }
});

function updateButtons() {
  buttons.forEach((btn, idx) => {
    btn.classList.toggle("active", idx === selectedBtnIndex);
  });
}

// ==========================================
// 3. ガスターブラスター（出現・回転・ビーム発射）
// ==========================================
function spawnBlaster(startX, startY, targetX, targetY, angle, delay = 45, duration = 25) {
  blasters.push({
    x: startX,
    y: startY,
    targetX: targetX,
    targetY: targetY,
    angle: angle, // ラジアン（0=右, Math.PI/2=下, Math.PI=左, -Math.PI/2=上）
    timer: 0,
    delay: delay, // 発射までの溜めフレーム
    duration: duration, // ビーム照射フレーム
    beamWidth: 34
  });
}

function updateBlasters() {
  for (let i = blasters.length - 1; i >= 0; i--) {
    let gb = blasters[i];
    gb.timer++;

    // 定位置へ滑らかに移動
    gb.x += (gb.targetX - gb.x) * 0.15;
    gb.y += (gb.targetY - gb.y) * 0.15;

    // 発射中の当たり判定
    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      // 画面揺れ演出
      boxWrapper.style.transform = `translate(${(Math.random() - 0.5) * 6}px, ${(Math.random() - 0.5) * 6}px)`;

      // レーザーの直線判定（回転角度を考慮）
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

    // 発射中は極太レーザーを描画
    if (gb.timer > gb.delay && gb.timer <= gb.delay + gb.duration) {
      const progress = (gb.timer - gb.delay) / gb.duration;
      const currentW = gb.beamWidth * (1 - progress * 0.4);
      ctx.fillStyle = "white";
      ctx.fillRect(15, -currentW / 2, 600, currentW);
    } else if (gb.timer <= gb.delay) {
      // 発射前の予測線
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(600, 0);
      ctx.stroke();
    }

    // ガスターブラスター本体（頭蓋骨シルエット）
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

    // ブラスターの目（発射直前に光る）
    ctx.fillStyle = gb.timer > gb.delay - 15 ? "#00ffff" : "#000000";
    ctx.fillRect(0, -9, 8, 5);
    ctx.fillRect(0, 4, 8, 5);

    ctx.restore();
  }
}

// ==========================================
// 4. ターン別攻撃パターン（開幕攻撃〜）
// ==========================================
function setBoxSize(w, h) {
  canvas.width = w;
  canvas.height = h;
  boxWrapper.style.width = `${w}px`;
  boxWrapper.style.height = `${h}px`;
}

// 重力叩きつけ（青ソウルで壁や床に叩きつける）
function slamSoul(dir) {
  eyeGlowMode = true;
  sansCanvas.style.transform = dir === "DOWN" ? "translateY(12px)" : "translateY(-12px)";
  setTimeout(() => {
    sansCanvas.style.transform = "translateY(0)";
    eyeGlowMode = false;
  }, 300);

  player.mode = "BLUE";
  player.gravityDir = dir;
  if (dir === "DOWN") player.vy = 14;
  if (dir === "UP") player.vy = -14;
}

// 開幕の初見殺し攻撃（ターン0）
function startIntroAttack() {
  gameState = "INTRO";
  dialogText.classList.add("hidden");
  setBoxSize(220, 180);
  player.x = 110;
  player.y = 90;
  player.mode = "BLUE";

  speechBubble.classList.remove("hidden");
  speechBubble.textContent = "いつも みんな こう言うんだ。\n「どうして いきなり ひっさつわざを つかわないんだ？」ってな。";

  // 1. 下へ重力叩きつけ＆下から骨突き上げ
  setTimeout(() => {
    slamSoul("DOWN");
    warningZones.push({ x: 0, y: 125, w: 220, h: 55, timer: 25 });
    setTimeout(() => {
      bones.push({ x: 0, y: 125, w: 220, h: 55, vx: 0, vy: 0, life: 35, color: "white" });
    }, 400);
  }, 1500);

  // 2. 骨のトンネル（左右から迫る上下の骨）
  setTimeout(() => {
    player.mode = "RED"; // 赤ソウルに戻す
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        const gapY = 50 + Math.sin(i * 0.8) * 35;
        // 上の骨
        bones.push({ x: 220, y: 0, w: 14, h: gapY, vx: -4.5, vy: 0, life: 100, color: "white" });
        // 下の骨
        bones.push({ x: 220, y: gapY + 55, w: 14, h: 180, vx: -4.5, vy: 0, life: 100, color: "white" });
      }, i * 180);
    }
  }, 2600);

  // 3. ガスターブラスター4連射（上下左右→斜め）
  setTimeout(() => {
    // 1射目：上下から挟み撃ち
    spawnBlaster(110, -40, 110, 20, Math.PI / 2, 40, 20);
    spawnBlaster(110, 220, 110, 160, -Math.PI / 2, 40, 20);
    spawnBlaster(-40, 90, 20, 90, 0, 40, 20);
    spawnBlaster(260, 90, 200, 90, Math.PI, 40, 20);
  }, 4700);

  setTimeout(() => {
    // 2射目：斜めクロスレーザー
    spawnBlaster(-30, -30, 25, 25, Math.PI / 4, 40, 20);
    spawnBlaster(250, -30, 195, 25, (Math.PI * 3) / 4, 40, 20);
    spawnBlaster(-30, 210, 25, 155, -Math.PI / 4, 40, 20);
    spawnBlaster(250, 210, 195, 155, (-Math.PI * 3) / 4, 40, 20);
  }, 5700);

  // 4. 開幕攻撃終了 -> コマンド選択へ
  setTimeout(() => {
    speechBubble.textContent = "……さて、はじめようか。";
    setTimeout(() => {
      endEnemyTurn("* サンズが あらわれた！");
    }, 1500);
  }, 7000);
}

// 通常ターンの敵攻撃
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

  speechBubble.classList.remove("hidden");

  if (turnCount % 2 === 1) {
    // 奇数ターン：青ソウルジャンプ＋水色骨（動かなければ当たらない）
    player.mode = "BLUE";
    player.gravityDir = "DOWN";
    speechBubble.textContent = "みずいろの こうげきは\nうごかなければ あたらないぜ。";
  } else {
    // 偶数ターン：赤ソウル自由移動＋ガスターブラスター狙撃
    player.mode = "RED";
    speechBubble.textContent = "じごくの ような ひに なるぜ。";
  }
}

function endEnemyTurn(msg = "* サンズは ようすを うかがっている。") {
  gameState = "MENU";
  bones = [];
  blasters = [];
  warningZones = [];
  speechBubble.classList.add("hidden");
  dialogText.classList.remove("hidden");
  dialogText.textContent = msg;
  setBoxSize(560, 160);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ==========================================
// 5. コマンド実行＆ダメージ処理
// ==========================================
function executeCommand(cmd) {
  if (cmd === "FIGHT") {
    dialogText.textContent = "* MISS";
    sansCanvas.style.transform = "translateX(-55px)";
    setTimeout(() => {
      sansCanvas.style.transform = "translateX(0)";
      startEnemyTurn();
    }, 800);
  } else if (cmd === "ACT") {
    dialogText.textContent = "* サンズ ATK 1 DEF 1\n* さいじゃくの てき。";
    setTimeout(startEnemyTurn, 1200);
  } else if (cmd === "ITEM") {
    player.hp = Math.min(player.maxHp, player.hp + 40);
    player.kr = 0;
    updateHpUI();
    dialogText.textContent = "* バタースコッチパイを たべた！\n* HPが かいふくした！";
    setTimeout(startEnemyTurn, 1200);
  } else if (cmd === "MERCY") {
    dialogText.textContent = "* にがす ことは できない。";
    setTimeout(startEnemyTurn, 1000);
  }
}

function takeDamage() {
  if (gameState === "GAMEOVER") return;
  if (player.hp > 1) {
    player.hp--;
    player.kr = Math.min(player.hp - 1, player.kr + 1);
  } else {
    player.hp = 0;
    gameState = "GAMEOVER";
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
// 6. メイン更新＆描画ループ
// ==========================================
function update() {
  globalFrame++;

  // カルマ（KR）スリップダメージ
  if (player.kr > 0 && gameState !== "GAMEOVER") {
    krTimer++;
    if (krTimer % 16 === 0 && player.hp > 1) {
      player.hp--;
      player.kr--;
      updateHpUI();
    }
  }

  if (gameState !== "ENEMY_TURN" && gameState !== "INTRO") return;

  // 通常ターンの進行と弾幕生成
  if (gameState === "ENEMY_TURN") {
    turnTimer--;
    if (turnTimer <= 0) {
      endEnemyTurn();
      return;
    }

    if (turnCount % 2 === 1) {
      // 白骨（ジャンプ）と水色骨（静止で回避）を交互に生成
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
      // プレイヤーを狙うガスターブラスター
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

  // プレイヤー移動の記録（水色骨判定用）
  const prevX = player.x;
  const prevY = player.y;

  if ((keys["ArrowLeft"] || keys["a"]) && player.x > player.size / 2) player.x -= player.speed;
  if ((keys["ArrowRight"] || keys["d"]) && player.x < canvas.width - player.size / 2) player.x += player.speed;

  if (player.mode === "RED") {
    if ((keys["ArrowUp"] || keys["w"]) && player.y > player.size / 2) player.y -= player.speed;
    if ((keys["ArrowDown"] || keys["s"]) && player.y < canvas.height - player.size / 2) player.y += player.speed;
  } else {
    // 青ソウル（重力）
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
    } else if (player.gravityDir === "UP") {
      player.vy -= player.gravity;
      player.y += player.vy;
      if (player.y <= player.size / 2) {
        player.y = player.size / 2;
        player.vy = 0;
        player.isGrounded = true;
      }
    }
  }

  const isMoving = Math.abs(player.x - prevX) > 0.1 || Math.abs(player.y - prevY) > 0.1;

  // 骨の更新と当たり判定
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
      // 水色骨は「動いている時だけ」ダメージ
      if (b.color === "white" || (b.color === "#00ffff" && isMoving)) {
        takeDamage();
      }
    }

    if (b.life <= 0 || b.x + b.w < -20) {
      bones.splice(i, 1);
    }
  }

  // 警告枠の更新
  for (let i = warningZones.length - 1; i >= 0; i--) {
    warningZones[i].timer--;
    if (warningZones[i].timer <= 0) warningZones.splice(i, 1);
  }

  updateBlasters();
}

function draw() {
  drawSans();

  if (gameState === "GAMEOVER") {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.font = "28px monospace";
    ctx.fillText("GAME OVER", 35, 95);
    return;
  }

  if (gameState !== "ENEMY_TURN" && gameState !== "INTRO") return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 赤い警告枠
  for (let wz of warningZones) {
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;
    ctx.strokeRect(wz.x + 2, wz.y + 2, wz.w - 4, wz.h - 4);
  }

  // 骨の描画
  for (let b of bones) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x + 2, b.y, b.w - 4, b.h);
    ctx.fillRect(b.x, b.y, b.w, 5);
    ctx.fillRect(b.x, b.y + b.h - 5, b.w, 5);
  }

  // ガスターブラスターの描画
  drawBlasters();

  // ソウル（ハート形）の描画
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

// 起動と同時にサンズの開幕初見殺し攻撃を開始！
updateHpUI();
startIntroAttack();
loop();
