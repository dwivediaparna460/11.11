const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;


const stars = [];

for (let i = 0; i < 150; i++) {
  stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2,
        depth: 0.2 + Math.random() * 0.8
  });
}

let cameraX = 0;
let cameraY = 0;
let zoom = 1;
let shiftX = 0;
let shiftY = 0;
let targetZoom = 1;
let focus=null;
const ruler = document.getElementById('ruler');

function placeName() {
  if (zoom > 4) return 'Earth Horizon';
  if (zoom > 1.2) return 'Inner Solar System';
  if (zoom > 0.8) return 'Asteroid Belt';
  if (zoom > 0.4) return 'Outer Planets';
  if (zoom > 0.15) return 'Oort Cloud';
  return 'Milky Way Arms';
}
let filter = 'all';

function typeOf(obj) {
  if (obj.name === 'Sun') return 'stars';
  if (obj.name === 'Moon') return 'moons';
  return 'planets';
}
const objects = [
  { name: 'Sun',   x: 0,   y: 0, r: 30, color: '#ccab17' },
  { name: 'Mercury', x: 65,  y: 0, r: 5,  color: '#8d0a0a' },
  { name: 'Venus', x: 110, y: 0, r: 8,  color: '#685e3f' },
  { name: 'Earth', x: 160, y: 0, r: 10, color: '#1737d4' },
  { name: 'Moon',  x: 180, y: -22, r: 3,  color: '#bfbfbf' },
  { name: 'Mars',  x: 230, y: 0, r: 7,  color: '#a94a14' },
    { name: 'Jupiter', x: 350, y: 0, r: 20, color: '#d4b17a' },
     { name: 'Saturn',  x: 420, y: 0, r: 20, color: '#e3cd8f', ring: true },
  { name: 'Uranus',  x: 510, y: 0, r: 14, color: '#8fdde0' },
  { name: 'Neptune', x: 580, y: 0, r: 13, color: '#4b6fe0' }
    
];
const asteroids = [];

for (let i = 0; i < 400; i++) {
  const angle = Math.random() * Math.PI * 2;
  const distance = 240 + Math.random() * 30;

  asteroids.push({
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    r: 0.5 + Math.random()
  });
}
function drawRing(x, y, size, start, end) {
  ctx.strokeStyle = '#cbb67e';
  ctx.lineWidth = size * 0.25;
  ctx.beginPath();
  ctx.ellipse(x, y, size * 1.9, size * 0.6, -0.3, start, end);
  ctx.stroke();
}
const galaxy = [];
for (let i = 0; i < 3000; i++) {
  const arm = i % 4;
  const distance = 500 + Math.random() * 11500;
  const angle = arm * Math.PI / 2 + distance * 0.0004 + (Math.random() - 0.5) * 0.6;
  galaxy.push({
    x: -6000 + Math.cos(angle) * distance,
    y: Math.sin(angle) * distance
  });
}

const oort = [];
for (let i = 0; i < 700; i++) {
  const angle = Math.random() * Math.PI * 2;
  const distance = 900 + Math.random() * 700;
  oort.push({ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance });
}

function drawDots(list, color) {
  ctx.fillStyle = color;
  for (const p of list) {
    const x = (p.x - cameraX) * zoom + canvas.width / 2;
    const y = (p.y - cameraY) * zoom + canvas.height / 2;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (zoom < 0.4 && zoom > 0.08) {
    drawDots(oort, '#8fa8c8');
  }
  if (zoom < 0.2) {
    ctx.globalAlpha = Math.min(1, (0.2 - zoom) / 0.1);
    drawDots(galaxy, '#c9a7ff');
    ctx.fillStyle = '#ffc2e0';
    ctx.fillText('You are here', canvas.width / 2 - cameraX * zoom + 8, canvas.height / 2 - cameraY * zoom);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#e8d9ff';

  for (const star of stars) {
    ctx.beginPath();
    const screenX = (star.x - cameraX - canvas.width / 2) * zoom + canvas.width / 2;
    const screenY = (star.y - cameraY - canvas.height / 2) * zoom + canvas.height / 2;
        ctx.arc(screenX - shiftX * star.depth, screenY - shiftY * star.depth, star.r, 0, Math.PI * 2);
ctx.fill();
}
    if (zoom > 0.5 && (filter === 'all' || filter === 'asteroids')) {
    ctx.fillStyle = '#9c9187';

    for (const rock of asteroids) {
      const screenX = (rock.x - cameraX) * zoom + canvas.width / 2;
      const screenY = (rock.y - cameraY) * zoom + canvas.height / 2;

      ctx.beginPath();
      ctx.arc(screenX, screenY, rock.r * zoom, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (const obj of objects) {
        if (zoom < 0.4) continue;
    if (filter !== 'all' && filter !== typeOf(obj)) continue;
    const screenX = (obj.x - cameraX) * zoom + canvas.width / 2;
    const screenY = (obj.y - cameraY) * zoom + canvas.height / 2;
    const size = obj.r * zoom;
    let lightX = screenX - size * 0.5;
    let edgeColor = '#14142a';

    if (obj.name === 'Sun') {
      lightX = screenX;
      edgeColor = '#ff8c2a';
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 40;
    }

    const shade = ctx.createRadialGradient(lightX, screenY, 0, screenX, screenY, size * 1.2);
    shade.addColorStop(0, 'white');
    shade.addColorStop(0.25, obj.color);
    shade.addColorStop(1, edgeColor);

    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
    ctx.fill();
        if (obj.ring) {
      drawRing(screenX, screenY, size, 0, Math.PI);
    }
    ctx.shadowBlur = 0;
        if (obj.ring) {
      drawRing(screenX, screenY, size, Math.PI, Math.PI * 2);
    }
    ctx.fillStyle = '#e8d9ff';
    ctx.fillText(obj.name, screenX + size + 5, screenY);
   
  }
}

draw();
let dragging = false;

canvas.addEventListener('mousedown', function () {
  dragging = true;
    focus = null;
});

window.addEventListener('mouseup', function () {
  dragging = false;
});

window.addEventListener('mousemove', function (event) {
  if (dragging) {
    cameraX -= event.movementX;
    cameraY -= event.movementY;
    draw();
  }
});
window.addEventListener('wheel', function (event) {
  targetZoom = targetZoom * Math.exp(-event.deltaY * 0.002);
  targetZoom = Math.min(8, Math.max(0.05, targetZoom));
});
const facts = {
  Sun: 'Holds about 99.8% of the solar system\'s mass.',
  Mercury: 'A year here lasts just 88 Earth days.',
  Venus: 'The hottest planet in our solar system.',
  Earth: 'About 71% of its surface is water.',
  Moon: 'Drifts about 3.8 cm farther from us each year.',
  Mars: 'Home to Olympus Mons, a giant volcano.',
  Jupiter: 'Heavier than twice all other planets combined.',
  Saturn: 'Its rings are mostly chunks of ice.',
  Uranus: 'It spins tipped on its side.',
  Neptune: 'One year here lasts about 165 Earth years.'
};
const lightTimes = {
  Sun: 'This light left about 8 minutes ago.',
  Mercury: 'This light left 4 to 12 minutes ago.',
  Venus: 'This light left 2 to 15 minutes ago.',
  Earth: 'You are here.',
  Moon: 'This light left about 1 second ago.',
  Mars: 'This light left 3 to 22 minutes ago.',
  Jupiter: 'This light left 33 to 54 minutes ago.',
  Saturn: 'This light left 67 to 92 minutes ago.',
  Uranus: 'This light left about 2.5 to 3 hours ago.',
  Neptune: 'This light left about 4 hours ago.'
};

const card = document.getElementById('card');
let downX = 0;
let downY = 0;

canvas.addEventListener('mousedown', function (event) {
  downX = event.clientX;
  downY = event.clientY;
});

canvas.addEventListener('click', function (event) {
  if (Math.hypot(event.clientX - downX, event.clientY - downY) > 5) return;

  card.hidden = true;

  for (const obj of objects) {
    if (filter !== 'all' && filter !== typeOf(obj)) continue;
    const screenX = (obj.x - cameraX) * zoom + canvas.width / 2;
    const screenY = (obj.y - cameraY) * zoom + canvas.height / 2;
    const distance = Math.hypot(event.clientX - screenX, event.clientY - screenY);

    if (distance <= Math.max(obj.r * zoom, 8)) {
      document.getElementById('card-name').textContent = obj.name;
      document.getElementById('card-fact').textContent = facts[obj.name];
            document.getElementById('card-light').textContent = lightTimes[obj.name];
      card.hidden = false;
            focus = obj;
      targetZoom = 3;
    }
  }
});
const intro = document.getElementById('intro');

document.getElementById('enter').addEventListener('click', function () {
  intro.classList.add('gone');
});
let meteors = [];
const wishes = JSON.parse(localStorage.getItem('wishes')) || [];

document.getElementById('wish').addEventListener('click', function () {
  for (let i = 0; i < 40; i++) {
    meteors.push({
      x: Math.random() * canvas.width * 1.5,
      y: -Math.random() * canvas.height
    });
  }
  setTimeout(askWish, 2500);
});

function askWish() {
  const text = prompt('Make a wish ✨');
  if (!text) return;
     const x = cameraX + (Math.random() - 0.5) * 500 / zoom;
  const y = cameraY - (60 + Math.random() * 200) / zoom;
  wishes.push({ text: text, x: x, y: y });
  
  localStorage.setItem('wishes', JSON.stringify(wishes));
}
function drawHover() {
  if (zoom < 0.4) return;

  for (const obj of objects) {
    if (filter !== 'all' && typeOf(obj) !== filter) continue;

    const x = (obj.x - cameraX) * zoom + canvas.width / 2;
    const y = (obj.y - cameraY) * zoom + canvas.height / 2;
    const size = obj.r * zoom;

    if (Math.hypot(mouseX - x, mouseY - y) <= Math.max(size, 8)) {
      ctx.strokeStyle = '#ff9ec4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, size + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
function animate() {
     zoom += (targetZoom - zoom) * 0.1;
  ruler.textContent = placeName(); 
   if (focus) {
    cameraX += (focus.x - cameraX) * 0.08;
    cameraY += (focus.y - cameraY) * 0.08;
  }
    drawHover();
      if (mouseX >= 0) {
    shiftX += ((mouseX - canvas.width / 2) * 0.05 - shiftX) * 0.05;
    shiftY += ((mouseY - canvas.height / 2) * 0.05 - shiftY) * 0.05;
  }
  draw();
    drawMagic();
  ctx.strokeStyle = '#ffd6ea';
  ctx.lineWidth = 2;
  for (const m of meteors) {
    ctx.beginPath();
    ctx.moveTo(m.x, m.y);
    ctx.lineTo(m.x + 30, m.y - 30);
    ctx.stroke();
    m.x -= 10;
    m.y += 10;
  }
  meteors = meteors.filter(function (m) { return m.y < canvas.height; });

  for (const w of wishes) {
    const screenX = (w.x - cameraX) * zoom + canvas.width / 2;
    const screenY = (w.y - cameraY) * zoom + canvas.height / 2;

    ctx.fillStyle = '#ff9ec4';
    ctx.beginPath();
    ctx.arc(screenX, screenY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(w.text, screenX + 8, screenY);
  }

  requestAnimationFrame(animate);
}

let mouseX = -999;
let mouseY = -999;
let dust = [];

window.addEventListener('mousemove', function (event) {
  mouseX = event.clientX;
  mouseY = event.clientY;
  dust.push({ x: mouseX, y: mouseY, life: 1 });
});

function drawMagic() {
  const near = [];

  for (const star of stars) {
    const x = (star.x - cameraX - canvas.width / 2) * zoom + canvas.width / 2;
    const y = (star.y - cameraY - canvas.height / 2) * zoom + canvas.height / 2;

        const px = x - shiftX * star.depth;
    const py = y - shiftY * star.depth;

    if (Math.hypot(px - mouseX, py - mouseY) < 120) {
      near.push({ x: px, y: py });
    }
  }

  ctx.strokeStyle = 'rgba(201, 167, 255, 0.4)';
  ctx.lineWidth = 1;
    for (let i = 0; i < near.length; i++) {
    for (let j = i + 1; j < near.length; j++) {
      const gap = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y);
      if (gap > 80) continue;

      ctx.beginPath();
      ctx.moveTo(near[i].x, near[i].y);
      ctx.lineTo(near[j].x, near[j].y);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#ffc2e0';
  for (const d of dust) {
    ctx.globalAlpha = d.life;
    ctx.beginPath();
        ctx.arc(d.x, d.y, 2, 0, Math.PI * 2);
    ctx.fill();
    d.life -= 0.03;
    d.y += 0.5;
  }
  ctx.globalAlpha = 1;
  dust = dust.filter(function (d) { return d.life > 0; });
}
animate();

