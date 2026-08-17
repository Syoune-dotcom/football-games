/* ==========================================================
   ui.js — screen navigation & small UI utilities
   ========================================================== */

const UI = {
  showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('active');
      el.scrollTop = 0;
      window.scrollTo(0, 0);
    }
  },
  openOverlay(id) {
    document.getElementById(id).classList.add('open');
  },
  closeOverlay(id) {
    document.getElementById(id).classList.remove('open');
  },
  toast(msg, type = '') {
    const host = document.getElementById('toast-host');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    host.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 300);
    }, 2200);
  },
  progressDots(current, total) {
    let html = '<div class="progress-dots">';
    for (let i = 0; i < total; i++) {
      html += `<span class="dot ${i < current ? 'done' : ''} ${i === current ? 'now' : ''}"></span>`;
    }
    return html + '</div>';
  },
  fmtCoins(n) {
    return n.toLocaleString('en-US');
  }
};
