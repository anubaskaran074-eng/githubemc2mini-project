const canvas = document.getElementById('mapCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 700;
canvas.height = 400;

let centers = [];
let demands = [];
let addingType = null;

document.getElementById('addCenterBtn').onclick = () => startAdding('center');
document.getElementById('addDemandBtn').onclick = () => startAdding('demand');
document.getElementById('runBtn').onclick = runOptimization;
document.getElementById('resetBtn').onclick = resetCanvas;
canvas.addEventListener('click', addPoint);

function startAdding(type) {
  addingType = type;
  alert(`Click on the canvas to add a ${type}`);
}

function addPoint(e) {
  if (!addingType) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const point = { x, y };
  if (addingType === 'center') centers.push(point);
  else demands.push(point);

  drawPoints();
  addingType = null;
}

function drawPoints() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  centers.forEach(c => drawCircle(c.x, c.y, 'red'));
  demands.forEach(d => drawCircle(d.x, d.y, 'blue'));
}

function drawCircle(x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();
}

function runOptimization() {
  const method = document.getElementById('methodSelect').value;
  if (centers.length === 0 || demands.length === 0) {
    alert('Please add both centers and demand points.');
    return;
  }

  let result = method === 'brute' ? bruteForce() : divideAndConquer();
  showResult(result);
  drawConnections(result.pairs);
}

function bruteForce() {
  let bestPairs = [];
  let minDist = Infinity;

  const permute = (arr) => {
    if (arr.length === demands.length) {
      const total = arr.reduce((sum, ci, i) => sum + dist(centers[ci], demands[i]), 0);
      if (total < minDist) {
        minDist = total;
        bestPairs = arr.map((ci, i) => ({ center: centers[ci], demand: demands[i] }));
      }
    } else {
      for (let i = 0; i < centers.length; i++) {
        if (!arr.includes(i)) permute([...arr, i]);
      }
    }
  };

  permute([]);
  return { total: minDist, pairs: bestPairs };
}

function divideAndConquer() {
  // Split the demands in half and optimize each half separately
  const mid = Math.floor(demands.length / 2);
  const leftDemands = demands.slice(0, mid);
  const rightDemands = demands.slice(mid);

  const leftCenters = centers.slice(0, Math.ceil(centers.length / 2));
  const rightCenters = centers.slice(Math.floor(centers.length / 2));

  const left = bruteSubset(leftCenters, leftDemands);
  const right = bruteSubset(rightCenters, rightDemands);

  return { total: left.total + right.total, pairs: [...left.pairs, ...right.pairs] };
}

function bruteSubset(subCenters, subDemands) {
  let bestPairs = [];
  let minDist = Infinity;
  const permute = (arr) => {
    if (arr.length === subDemands.length) {
      const total = arr.reduce((sum, ci, i) => sum + dist(subCenters[ci], subDemands[i]), 0);
      if (total < minDist) {
        minDist = total;
        bestPairs = arr.map((ci, i) => ({ center: subCenters[ci], demand: subDemands[i] }));
      }
    } else {
      for (let i = 0; i < subCenters.length; i++) {
        if (!arr.includes(i)) permute([...arr, i]);
      }
    }
  };
  permute([]);
  return { total: minDist, pairs: bestPairs };
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function drawConnections(pairs) {
  pairs.forEach(p => {
    ctx.beginPath();
    ctx.moveTo(p.center.x, p.center.y);
    ctx.lineTo(p.demand.x, p.demand.y);
    ctx.strokeStyle = 'green';
    ctx.stroke();
  });
}

function showResult(result) {
  document.getElementById('output').innerHTML = `
    <strong>Total Distance:</strong> ${result.total.toFixed(2)} <br>
    <strong>Connections:</strong> ${result.pairs.length}
  `;
}

function resetCanvas() {
  centers = [];
  demands = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  document.getElementById('output').innerHTML = '';
}
