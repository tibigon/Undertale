const canvas = document.getElementById("battle-box");
const ctx = canvas.getContext("2d");
const dialogText = document.getElementById("dialog-text");
const speechBubble = document.getElementById("speech-bubble");
const sansSprite = document.getElementById("sans-sprite");
const hpBarFill = document.getElementById("hp-bar-fill");
const krBarFill = document.getElementById("kr-bar-fill");
const hpText = document.getElementById("hp-text");
const buttons = document.querySelectorAll(".cmd-btn");

// ゲーム状態: 'MENU'（コマンド選択）, 'ENEMY_TURN'（弾幕回避）, 'GAMEOVER'
let gameState = "MENU";
let selectedBtnIndex = 0;
let turnCount = 0;

// プレイヤー（LV19 / HP92 / カルマシステム）
const player = {
  x: 280,
  y: 80,
  size: 14,
  speed: 3.5,
  hp: 92,
  maxHp: 92,
  kr: 0, // カルマ（スリップダメージ蓄積量）
  mode: "BLUE", // 'RED'（自由移動）または 'BLUE'（重力ジャンプ）
  vy: 0,
  gravity: 0.45,
  jumpPower: -9,
  isGrounded: false
};

let bones = [];
let turnTimer = 0;
let krTimer = 0;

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
  // ジャンプボタンを離したら上昇を弱める（原作の小ジャンプ再現）
  if ((e.key === "ArrowUp" || e.key === "w") && player.mode === "BLUE" && player.vy < -2) {
    player.vy = -2;
  }
});

function updateButtons() {
  buttons.forEach((btn, idx) => {
    btn.classList.toggle("active", idx === selectedBtnIndex);
  });
}

// コマンド実行
function executeCommand(cmd) {
  if (cmd === "FIGHT") {
    // サンズは必ず攻撃を避ける！
    dialogText.textContent = "* MISS";
    sansSprite.style.transform = "translateX(-40px)";
    setTimeout(() => {
      sansSprite.style.transform = "translateX(0)";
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

// 敵のターン開始
function startEnemyTurn() {
  gameState = "ENEMY_TURN";
  dialogText.classList.add("hidden");
  bones = [];
  turnTimer = 300; // 約5秒間の攻撃
  turnCount++;

  // ボックスをサンズ戦用の正方形にリサイズ
  canvas.width = 240;
  canvas.height = 160;
  document.getElementById("box-wrapper").style.width = "240px";

  player.x = 120;
  player.y = 140;
  player.vy = 0;
  player.mode = "BLUE";

  // サンズのセリフ表示
  speechBubble.classList.remove("hidden");
  speechBubble.textContent = turnCount === 1
    ? "きょうは いい てんきだな..."
    : "まだ あきらめないのか？";
}

// 敵のターン終了
function endEnemyTurn() {
  gameState = "MENU";
  speechBubble.classList.add("hidden");
  dialogText.classList.remove("hidden");
  dialogText.textContent = "* サンズは ようすを うかがっている。";

  // ボックスを元の横長に戻す
  canvas.width = 560;
  canvas.height = 160;
  document.getElementById("box-wrapper").style.width = "560px";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// 骨の生成（上下から生える骨）
function spawnBoneWave() {
  // 下からの骨（ジャンプで避ける）
  bones.push({
    x: canvas.width,
    y: canvas.height - 45,
    width: 14,
    height: 45,
    vx: -4,
    color: "white"
  });
}

function updateHpUI() {
  const effectiveHp = Math.max(0, player.hp - player.kr);
  hpBarFill.style.width = `${(effectiveHp / player.maxHp) * 100}%`;
  krBarFill.style.width = `${(player.kr / player.maxHp) * 100}%`;
  hpText.textContent = `${player.hp} / ${player.maxHp}`;
  hpText.style.color = player.kr > 0 ? "#ff00ff" : "#ffffff";
}

function update() {
  // カルマ（KR）のスリップダメージ処理（サンズ戦は無敵時間なし！）
  if (player.kr > 0) {
    krTimer++;
    if (krTimer % 15 === 0 && player.hp > 1) {
      player.hp--;
      player.kr--;
      updateHpUI();
    }
  }

  if (gameState !== "ENEMY_TURN") return;

  turnTimer--;
  if (turnTimer <= 0) {
    endEnemyTurn();
    return;
  }

  // 左右移動
  if ((keys["ArrowLeft"] || keys["a"]) && player.x > player.size / 2) {
    player.x -= player.speed;
  }
  if ((keys["ArrowRight"] || keys["d"]) && player.x < canvas.width - player.size / 2) {
    player.x += player.speed;
  }

  // 青ソウル（重力モード）の動き
  if (player.mode === "BLUE") {
    if ((keys["ArrowUp"] || keys["w"]) && player.isGrounded) {
      player.vy = player.jumpPower;
      player.isGrounded = false;
    }
    player.vy += player.gravity;
    player.y += player.vy;

    // 床の着地判定
    if (player.y >= canvas.height - player.size / 2) {
      player.y = canvas.height - player.size / 2;
      player.vy = 0;
      player.isGrounded = true;
    }
  }

  // 骨の生成タイミング
  if (turnTimer % 45 === 0) {
    spawnBoneWave();
  }

  // 骨の移動と当たり判定（無敵時間なしで毎フレーム削られるサンズ仕様）
  for (let i = bones.length - 1; i >= 0; i--) {
    let b = bones[i];
    b.x += b.vx;

    if (
      player.x - player.size / 2 < b.x + b.width &&
      player.x + player.size / 2 > b.x &&
      player.y - player.size / 2 < b.y + b.height &&
      player.y + player.size / 2 > b.y
    ) {
      if (player.hp > 1) {
        player.hp--;
        player.kr = Math.min(player.hp - 1, player.kr + 1);
      } else {
        player.hp = 0;
        gameState = "GAMEOVER";
      }
      updateHpUI();
    }

    if (b.x + b.width < 0) {
      bones.splice(i, 1);
    }
  }
}

function draw() {
  if (gameState === "GAMEOVER") {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.font = "28px monospace";
    ctx.fillText("GAME OVER", 45, 90);
    return;
  }

  if (gameState !== "ENEMY_TURN") return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 骨の描画（上下に丸みをつけた骨デザイン）
  ctx.fillStyle = "white";
  for (let b of bones) {
    ctx.fillRect(b.x + 3, b.y, b.width - 6, b.height);
    ctx.fillRect(b.x, b.y, b.width, 6);
    ctx.fillRect(b.x, b.y + b.height - 6, b.width, 6);
  }

  // ソウルの描画（青または赤）
  ctx.fillStyle = player.mode === "BLUE" ? "#0055ff" : "#ff0000";
  ctx.fillRect(player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

updateHpUI();
loop();
