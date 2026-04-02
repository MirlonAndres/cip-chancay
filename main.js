// ======================================================
// PLATAFORMA INTELIGENTE CHANCAY — Global JS
// ======================================================

document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initFadeAnimations();
  markActivePage();
});

// ── SIDEBAR TOGGLE (MOBILE) ──────────────────────────
function initSidebar() {
  const toggle = document.querySelector('.nav-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (!toggle || !sidebar) return;

  const overlay = document.createElement('div');
  overlay.classList.add('sidebar-overlay');
  overlay.style.cssText = `
    display:none; position:fixed; inset:0;
    background:rgba(0,0,0,0.6); z-index:999;
    backdrop-filter:blur(4px);
  `;
  document.body.appendChild(overlay);

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.style.display = sidebar.classList.contains('open') ? 'block' : 'none';
  });
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.style.display = 'none';
  });
}

// ── FADE IN ANIMATIONS ON SCROLL ─────────────────────
function initFadeAnimations() {
  const els = document.querySelectorAll('.fade-in-up');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.style.opacity = '1');
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.animationPlayState = 'running';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => {
    el.style.animationPlayState = 'paused';
    obs.observe(el);
  });
}

// ── MARK ACTIVE SIDEBAR LINK ──────────────────────────
function markActivePage() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.sidebar__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === page) link.classList.add('active');
  });
}

// ── SLIDE PANEL (TERRENOS / DETALLES) ────────────────
window.openSlidePanel = function(title, content) {
  let panel = document.querySelector('.slide-panel');
  let overlay = document.querySelector('.panel-overlay');
  if (!panel) return;
  panel.querySelector('.slide-panel__title').textContent = title;
  panel.querySelector('.slide-panel__body').innerHTML = content;
  panel.classList.add('open');
  overlay && overlay.classList.add('open');
};
window.closeSlidePanel = function() {
  document.querySelector('.slide-panel')?.classList.remove('open');
  document.querySelector('.panel-overlay')?.classList.remove('open');
};

// ── FORMAT CURRENCY ───────────────────────────────────
window.formatUSD = (n) => '$' + Number(n).toLocaleString('en-US');
window.formatPEN = (n) => 'S/ ' + Number(n).toLocaleString('es-PE');
