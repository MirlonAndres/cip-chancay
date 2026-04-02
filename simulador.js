// ======================================================
// SIMULADOR FISCAL — Plataforma Inteligente Chancay
// ======================================================

let currentStep = 1;
let chartInstance = null;

function nextStep(step) {
  // Basic validation
  if (step === 2) {
    const cap = parseFloat(document.getElementById('inp-capital').value);
    if (!cap || cap < 100000) {
      alert('Por favor ingrese un capital de al menos $100,000 USD.');
      return;
    }
  }
  if (step === 3) {
    const p = parseFloat(document.getElementById('inp-personal').value) || 0;
    const im = parseFloat(document.getElementById('inp-import').value) || 0;
    const ot = parseFloat(document.getElementById('inp-otros').value) || 0;
    if (p + im + ot === 0) {
      alert('Por favor ingrese al menos un costo operativo.');
      return;
    }
  }

  document.getElementById(`step-${currentStep}`).classList.remove('active');
  document.getElementById(`step-${step}`).classList.add('active');

  // Update indicators
  for (let i = 1; i <= 3; i++) {
    const dot = document.getElementById(`step-dot-${i}`);
    dot.classList.remove('active', 'done', 'pending');
    if (i < step) dot.classList.add('done');
    else if (i === step) dot.classList.add('active');
    else dot.classList.add('pending');
  }
  for (let i = 1; i <= 2; i++) {
    const line = document.getElementById(`step-line-${i}`);
    line.classList.toggle('done', i < step);
  }

  currentStep = step;
}

function calcular() {
  const capital  = parseFloat(document.getElementById('inp-capital').value)  || 0;
  const personal = parseFloat(document.getElementById('inp-personal').value) || 0;
  const imports  = parseFloat(document.getElementById('inp-import').value)   || 0;
  const otros    = parseFloat(document.getElementById('inp-otros').value)    || 0;
  const ventas   = parseFloat(document.getElementById('inp-ventas').value)   || 0;
  const exportaciones = parseFloat(document.getElementById('inp-export').value) || 0;

  // Normal regime taxes (Perú)
  const utilidadBruta = ventas - (personal + imports + otros);
  const ir_normal     = Math.max(utilidadBruta * 0.295, 0); // 29.5% Imp. Renta
  const ar_normal     = imports * 0.06;                      // 6% aranceles
  const igv_normal    = (ventas - exportaciones) * 0.18;    // 18% IGV (exportaciones exoneradas)
  const total_normal  = ir_normal + ar_normal + igv_normal;

  // ZEEP — 0% en todo
  const total_zeep = 0;

  const ahorro = total_normal;
  const roi_normal = capital > 0 ? ((utilidadBruta - total_normal) / capital * 100) : 0;
  const roi_zeep   = capital > 0 ? ((utilidadBruta - total_zeep)   / capital * 100) : 0;
  const roi_delta  = roi_zeep - roi_normal;

  // Populate results
  document.getElementById('res-ahorro').textContent = formatUSD(ahorro);
  document.getElementById('res-roi').textContent    = '+' + roi_delta.toFixed(1) + '%';
  document.getElementById('normal-ir').textContent  = formatUSD(ir_normal);
  document.getElementById('normal-ar').textContent  = formatUSD(ar_normal);
  document.getElementById('normal-igv').textContent = formatUSD(igv_normal);
  document.getElementById('normal-total').textContent = formatUSD(total_normal);

  // Show results
  document.getElementById('formPanel').style.display = 'none';
  document.getElementById('resultsPanel').classList.add('show');

  // Render chart
  renderChart(ir_normal, ar_normal, igv_normal);
}

function renderChart(ir, ar, igv) {
  const ctx = document.getElementById('myChart').getContext('2d');
  if (chartInstance) chartInstance.destroy();

  const textColor = 'rgba(255,255,255,0.65)';
  const gridColor = 'rgba(255,255,255,0.06)';

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Impuesto a la Renta', 'Aranceles Importación', 'IGV'],
      datasets: [
        {
          label: 'Régimen Normal (USD)',
          data: [ir, ar, igv],
          backgroundColor: 'rgba(232,68,68,0.7)',
          borderColor: 'rgba(232,68,68,1)',
          borderWidth: 1,
          borderRadius: 6,
        },
        {
          label: 'ZEEP Chancay (USD)',
          data: [0, 0, 0],
          backgroundColor: 'rgba(29,184,122,0.7)',
          borderColor: 'rgba(29,184,122,1)',
          borderWidth: 1,
          borderRadius: 6,
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: { color: textColor, font: { family: 'IBM Plex Sans', size: 12 } }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${formatUSD(ctx.parsed.y)}`
          }
        }
      },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { ticks: { color: textColor, callback: v => '$' + (v/1000).toFixed(0) + 'k' }, grid: { color: gridColor } }
      }
    }
  });
}

function resetSim() {
  document.getElementById('resultsPanel').classList.remove('show');
  document.getElementById('formPanel').style.display = 'block';
  nextStep(1);
  ['inp-capital','inp-personal','inp-import','inp-otros','inp-ventas','inp-export']
    .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
}
