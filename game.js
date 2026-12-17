const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const overlay = document.getElementById('overlay');
const startButton = document.getElementById('start');
const lanes = [110, 210, 310];
const carWidth = 54;
const carHeight = 100;
const playerY = 548;
const colors = ['#ff6b6b', '#f7b955', '#a88af4', '#64b5f6'];

let playing = false;
let lane = 1;
let playerX = lanes[lane];
let traffic = [];
let elapsed = 0;
let spawnTimer = 0;
let roadOffset = 0;
let lastTime = 0;

function drawCar(x, y, color) {
  ctx.fillStyle = '#182431';
  ctx.fillRect(x - 31, y + 15, 8, 24);
  ctx.fillRect(x + 23, y + 15, 8, 24);
  ctx.fillRect(x - 31, y + 63, 8, 24);
  ctx.fillRect(x + 23, y + 63, 8, 24);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - carWidth / 2, y, carWidth, carHeight, 12);
  ctx.fill();
  ctx.fillStyle = '#c9e8ed';
  ctx.beginPath();
  ctx.roundRect(x - 19, y + 21, 38, 21, 5);
  ctx.fill();
  ctx.fillStyle = '#23394a';
  ctx.fillRect(x - 18, y + 68, 36, 12);
}

function draw() {
  ctx.fillStyle = '#2c806c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#39495b';
  ctx.fillRect(55, 0, 310, canvas.height);
  ctx.fillStyle = '#f2e6bf';
  ctx.fillRect(60, 0, 4, canvas.height);
  ctx.fillRect(356, 0, 4, canvas.height);
  ctx.fillStyle = '#ffffff88';
  for (const x of [160, 260]) {
    for (let y = roadOffset - 80; y < canvas.height; y += 80) {
      ctx.fillRect(x - 2, y, 4, 42);
    }
  }
  for (const car of traffic) drawCar(car.x, car.y, car.color);
  drawCar(playerX, playerY, '#55e1c2');
}

function move(direction) {
  if (!playing) return;
  lane = Math.max(0, Math.min(lanes.length - 1, lane + direction));
}

function start() {
  lane = 1;
  playerX = lanes[lane];
  traffic = [];
  elapsed = 0;
  spawnTimer = 0;
  roadOffset = 0;
  lastTime = 0;
  scoreDisplay.textContent = '0';
  overlay.hidden = true;
  playing = true;
  requestAnimationFrame(frame);
}

function end() {
  playing = false;
  document.getElementById('overlay-label').textContent = 'KẾT THÚC ĐƯỜNG ĐUA';
  document.getElementById('overlay-title').textContent = 'Va chạm rồi!';
  document.getElementById('overlay-message').textContent = `Bạn đạt được ${Math.floor(elapsed * 10)} điểm. Thử lại nhé!`;
  startButton.textContent = 'Chơi lại';
  overlay.hidden = false;
  startButton.focus();
}

function frame(time) {
  if (!playing) return;
  const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
  lastTime = time;
  elapsed += dt;
  const speed = Math.min(430, 210 + elapsed * 4);
  roadOffset = (roadOffset + speed * dt) % 80;
  playerX += (lanes[lane] - playerX) * Math.min(1, dt * 12);
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    const trafficLane = Math.floor(Math.random() * lanes.length);
    traffic.push({ x: lanes[trafficLane], y: -carHeight, color: colors[Math.floor(Math.random() * colors.length)] });
    spawnTimer = Math.max(0.65, 1.25 - elapsed * 0.01);
  }
  for (const car of traffic) car.y += speed * dt;
  traffic = traffic.filter(car => car.y < canvas.height);
  scoreDisplay.textContent = Math.floor(elapsed * 10);
  draw();
  if (traffic.some(car => Math.abs(car.x - playerX) < 48 && car.y < playerY + 90 && car.y + 90 > playerY)) {
    end();
    return;
  }
  requestAnimationFrame(frame);
}

document.addEventListener('keydown', event => {
  if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(event.key)) {
    event.preventDefault();
    move(['ArrowLeft', 'a', 'A'].includes(event.key) ? -1 : 1);
  }
});
document.getElementById('left').addEventListener('click', () => move(-1));
document.getElementById('right').addEventListener('click', () => move(1));
startButton.addEventListener('click', start);
draw();
