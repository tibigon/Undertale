const canvas = document.getElementById("battle-box");
const ctx = canvas.getContext("2d");
const hpElement = document.getElementById("hp");

// プレイヤー（赤いハート）の設定
const player = {
  x: 150,
  y: 150,
  size: 12,
  speed: 3,
  hp: 20,
  invincible: 0 // 無敵時間フレーム
};

// キー入力の記録
const keys = {};
window.addEventListener("keydown", (e) => keys[e.key] = true);
window.addEventListener("keyup", (e) => keys[e.key] = false);

// 弾幕（白い攻撃）のリスト
let bullets = [];
let frameCount = 0;

function spawnBullet() {
  bullets.push({
    x: Math.random() * (canvas.width - 10),
    y: 0,
    width: 10,
    height: 10,
    speed: 2 + Math.random() * 2
  });
}

function update() {
  // ハートの移動（矢印キーまたはWASD）
  if ((keys["ArrowLeft"] || keys["a"]) && player.x > player.size) player.x -= player.speed;
  if ((keys["ArrowRight"] || keys["d"]) && player.x < canvas.width - player.size) player.x += player.speed;
  if ((keys["ArrowUp"] || keys["w"]) && player.y > player.size) player.y -= player.speed;
  if ((keys["ArrowDown"] || keys["s"]) && player.y < canvas.height - player.size) player.y += player.speed;

  // 無敵時間の減少
  if (player.invincible > 0) player.invincible--;

  // 一定間隔で弾を生成
  frameCount++;
  if (frameCount % 20 === 0) {
    spawnBullet();
  }

  // 弾の移動と当たり判定
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.y += b.speed;

    // 当たり判定（簡易的な四角形判定）
    if (
      player.invincible === 0 &&
      player.x - player.size / 2 < b.x + b.width &&
      player.x + player.size / 2 > b.x &&
      player.y - player.size / 2 < b.y + b.height &&
      player.y + player.size / 2 > b.y
    ) {
      player.hp = Math.max(0, player.hp - 4);
      hpElement.textContent = player.hp;
      player.invincible = 60; // 約1秒間の無敵時間
    }

    // 画面外に出た弾を削除
    if (b.y > canvas.height) {
      bullets.splice(i, 1);
    }
  }
}

function draw() {
  // 画面クリア
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // ハートの描画（無敵時間中は点滅）
  if (player.invincible % 6 < 3) {
    ctx.fillStyle = "red";
    ctx.fillRect(player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);
  }

  // 弾の描画
  ctx.fillStyle = "white";
  for (let b of bullets) {
    ctx.fillRect(b.x, b.y, b.width, b.height);
  }
}

function gameLoop() {
  if (player.hp > 0) {
    update();
    draw();
    requestAnimationFrame(gameLoop);
  } else {
    ctx.fillStyle = "white";
    ctx.font = "24px monospace";
    ctx.fillText("GAME OVER", 85, 150);
  }
}

gameLoop();
