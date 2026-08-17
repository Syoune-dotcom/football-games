/* ==========================================================
   players.js — Card & jersey rendering helpers
   ========================================================== */

const RARITY_LABEL = { bronze: 'BRONZE', silver: 'SILVER', gold: 'GOLD', icon: 'ICON' };

function initials(name) {
  const parts = name.replace('.', '').split(' ');
  return parts.map(p => p[0]).join('').slice(0, 2).toUpperCase();
}

// Self-contained SVG jersey badge — no external image dependency
function jerseySVG(player) {
  const num = 1 + (parseInt(player.id.replace('p', ''), 10) % 99);
  return `
  <svg viewBox="0 0 100 100" class="jersey-svg" aria-hidden="true">
    <path d="M28 8 L10 22 L20 38 L28 32 L28 90 L72 90 L72 32 L80 38 L90 22 L72 8 
             C68 16 58 20 50 20 C42 20 32 16 28 8 Z" fill="var(--jersey-fill)"/>
    <path d="M28 8 L10 22 L20 38 L28 32 Z" fill="var(--jersey-shade)"/>
    <path d="M72 8 L90 22 L80 38 L72 32 Z" fill="var(--jersey-shade)"/>
    <text x="50" y="62" text-anchor="middle" class="jersey-num">${num}</text>
    <text x="50" y="80" text-anchor="middle" class="jersey-init">${initials(player.name)}</text>
  </svg>`;
}

function statBar(label, value) {
  return `<div class="stat-row">
    <span class="stat-k">${label}</span>
    <span class="stat-bar"><span style="width:${value}%"></span></span>
    <span class="stat-v">${value}</span>
  </div>`;
}

// Full card markup. size: 'sm' | 'md' | 'lg'
function cardHTML(player, { size = 'md', faceDown = false, acquiredVia = null } = {}) {
  if (faceDown) {
    return `<div class="fcard fcard--back fcard--${size}"><div class="fcard-back-inner">⚽</div></div>`;
  }
  const stats = [
    ['PAC', player.pace], ['SHO', player.shooting], ['PAS', player.passing],
    ['DRI', player.dribbling], ['DEF', player.defending], ['PHY', player.physical]
  ];
  return `
  <div class="fcard fcard--${size} rarity-${player.rarity}" data-id="${player.id}">
    <div class="fcard-glow"></div>
    <div class="fcard-top">
      <span class="fcard-rating">${player.rating}</span>
      <span class="fcard-pos">${player.position}</span>
    </div>
    <div class="fcard-art">${jerseySVG(player)}</div>
    <div class="fcard-name">${player.name}</div>
    <div class="fcard-rarity">${RARITY_LABEL[player.rarity]}</div>
    <div class="fcard-stats">
      ${stats.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}
    </div>
    ${acquiredVia ? `<div class="fcard-source">${acquiredVia}</div>` : ''}
  </div>`;
}

function miniCardHTML(player) {
  if (!player) {
    return `<div class="mini-card mini-card--empty"><span>+</span></div>`;
  }
  return `
  <div class="mini-card rarity-${player.rarity}" data-id="${player.id}">
    <span class="mini-rating">${player.rating}</span>
    <span class="mini-pos">${player.position}</span>
    <span class="mini-name">${player.name}</span>
  </div>`;
}
