const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let W, H;
let voltage = 0;
let spikes = 0;
let time = 0;
let paused = false;
let history = [];
let spikeMarkers = [];

let current = 40;
let leak = 10;
let threshold = 50;
let restingPotential = 0;
let refractoryPeriod = 0;

const MAX_HISTORY = 600;
const DT = 0.5;

function resize() {
  const rect = canvas.getBoundingClientRect();
  W = canvas.width = rect.width * window.devicePixelRatio;
  H = canvas.height = rect.height * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
}

function rw() { return canvas.getBoundingClientRect().width; }
function rh() { return canvas.getBoundingClientRect().height; }

function reset() {
  voltage = 0;
  spikes = 0;
  time = 0;
  history = [];
  spikeMarkers = [];
  refractoryPeriod = 0;
  updateStats();
}

function step() {
  if (refractoryPeriod > 0) {
    refractoryPeriod--;
    voltage = restingPotential;
  } else {
    const dv = (current - voltage / leak) * DT;
    voltage += dv;

    if (voltage >= threshold) {
      voltage = restingPotential;
      spikes++;
      refractoryPeriod = 20;
      spikeMarkers.push(history.length);
    }
  }

  history.push(voltage);
  if (history.length > MAX_HISTORY) {
    history.shift();
    spikeMarkers = spikeMarkers
      .map(s => s - 1)
      .filter(s => s >= 0);
  }

  time += DT;
  updateStats();
}

function updateStats() {
  document.getElementById('s-voltage').textContent = voltage.toFixed(2);
  document.getElementById('s-spikes').textContent = spikes;
  const rate = spikes / (time * DT / 1000 + 0.001);
  document.getElementById('s-rate').textContent = Math.min(rate, 999).toFixed(2);
}

function draw() {
  const w = rw(), h = rh();
  ctx.clearRect(0, 0, w, h);

  const padL = 48, padR = 16, padT = 20, padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  // background
  ctx.fillStyle = '#fff0f5';
  ctx.fillRect(padL, padT, plotW, plotH);

  // grid lines
  const levels = [0, 25, 50, 75, 100];
  levels.forEach(lv => {
    const y = padT + plotH - (lv / 100) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.strokeStyle = 'rgba(192, 96, 122, 0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = '10px sans-serif';
    ctx.fillStyle = 'rgba(160, 120, 136, 0.7)';
    ctx.textAlign = 'right';
    ctx.fillText(lv, padL - 6, y + 3);
  });

  // threshold line — pastel teal
  const threshY = padT + plotH - (threshold / 100) * plotH;
  ctx.beginPath();
  ctx.moveTo(padL, threshY);
  ctx.lineTo(padL + plotW, threshY);
  ctx.strokeStyle = 'rgba(100, 200, 190, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '10px sans-serif';
  ctx.fillStyle = 'rgba(100, 200, 190, 1)';
  ctx.textAlign = 'left';
  ctx.fillText('θ', padL + 4, threshY - 4);

  // spike markers — pastel lavender vertical lines
  spikeMarkers.forEach(si => {
    const x = padL + (si / MAX_HISTORY) * plotW;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
    ctx.strokeStyle = 'rgba(210, 200, 235, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // voltage trace — pink
  if (history.length > 1) {
    ctx.beginPath();
    history.forEach((v, i) => {
      const x = padL + (i / MAX_HISTORY) * plotW;
      const y = padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#e8788a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // spike peaks — soft pastel lavender dots
  spikeMarkers.forEach(si => {
    const x = padL + (si / MAX_HISTORY) * plotW;
    ctx.beginPath();
    ctx.arc(x, padT + 8, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(210, 200, 235, 0.95)';
    ctx.strokeStyle = 'rgba(180, 170, 215, 0.8)';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
  });

  // axes
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.strokeStyle = 'rgba(192, 96, 122, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // axis label
  ctx.font = '11px sans-serif';
  ctx.fillStyle = 'rgba(160, 120, 136, 0.7)';
  ctx.textAlign = 'center';
  ctx.fillText('time →', padL + plotW / 2, h - 6);
}

function loop() {
  if (!paused) {
    for (let i = 0; i < 3; i++) step();
  }
  draw();
  requestAnimationFrame(loop);
}

document.getElementById('btn-reset').addEventListener('click', reset);
document.getElementById('btn-pause').addEventListener('click', () => {
  paused = !paused;
  document.getElementById('btn-pause').textContent = paused ? 'Resume' : 'Pause';
});

document.getElementById('r-current').addEventListener('input', e => {
  current = +e.target.value;
  document.getElementById('o-current').textContent = current;
});
document.getElementById('r-leak').addEventListener('input', e => {
  leak = +e.target.value;
  document.getElementById('o-leak').textContent = leak;
});
document.getElementById('r-threshold').addEventListener('input', e => {
  threshold = +e.target.value;
  document.getElementById('o-threshold').textContent = threshold;
});

window.addEventListener('resize', () => { resize(); draw(); });
resize();
reset();
loop();