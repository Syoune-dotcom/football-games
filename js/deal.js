/* ==========================================================
   deal.js — GAME 1: DEAL OR NO DEAL
   ========================================================== */

const DealGame = {
  boxPlayers: [],
  revealed: null,

  startPosition() {
    SquadManager.attempts = 0;
    this.rollBoxes();
    this.render();
  },

  rollBoxes() {
    const pos = SquadManager.position;
    // exclude players either squad already owns, so Player 1 and Player 2 never end up with the same footballer
    const used = new Set([...SquadManager.usedIds[0], ...SquadManager.usedIds[1]]);
    this.boxPlayers = drawPlayers(pos, 4, used);
    this.revealed = null;
  },

  render() {
    const wrap = document.getElementById('game-stage');
    const sm = SquadManager;
    const profileName = App.state.profiles[sm.currentPlayer].name;
    const attemptNum = sm.attempts + 1;
    const isFinalAttempt = attemptNum >= 2;

    let boxesHTML = '';
    if (!this.revealed) {
      boxesHTML = `
        <div class="box-grid">
          ${this.boxPlayers.map((p, i) => `
            <button class="box-btn" data-idx="${i}">
              <span class="box-icon">📦</span>
              <span class="box-label">BOX ${i + 1}</span>
            </button>`).join('')}
        </div>`;
    } else {
      boxesHTML = `
        <div class="reveal-wrap">
          <div class="card-reveal-anim">${cardHTML(this.revealed, { size: 'lg' })}</div>
          <div class="keep-reject-row">
            ${isFinalAttempt
              ? `<button class="btn btn-green btn-wide" id="btn-keep">KEEP PLAYER (FINAL)</button>`
              : `<button class="btn btn-green" id="btn-keep">KEEP PLAYER</button>
                 <button class="btn btn-red" id="btn-reject">REJECT PLAYER</button>`}
          </div>
        </div>`;
    }

    wrap.innerHTML = `
      <div class="game-head">
        <div class="game-head-title">🔨 DEAL OR NO DEAL</div>
        <div class="game-head-sub">${profileName} — attempt ${attemptNum}/2</div>
      </div>
      <div class="round-banner">
        <span>ROUND ${sm.currentPosition + 1} / ${FORMATION_ORDER.length}</span>
        <span class="pos-chip">${sm.position}</span>
      </div>
      ${UI.progressDots(sm.currentPosition, FORMATION_ORDER.length)}
      ${boxesHTML}
    `;

    if (!this.revealed) {
      wrap.querySelectorAll('.box-btn').forEach(btn => {
        btn.addEventListener('click', () => this.openBox(parseInt(btn.dataset.idx, 10)));
      });
    } else {
      document.getElementById('btn-keep').addEventListener('click', () => this.keep());
      const rej = document.getElementById('btn-reject');
      if (rej) rej.addEventListener('click', () => this.reject());
    }
  },

  openBox(idx) {
    const wrap = document.getElementById('game-stage');
    const boxEls = wrap.querySelectorAll('.box-btn');
    boxEls.forEach((b, i) => { if (i !== idx) b.classList.add('box-fade'); });
    boxEls[idx].classList.add('box-opening');
    this.revealed = this.boxPlayers[idx];
    setTimeout(() => this.render(), 550);
  },

  keep() {
    const result = SquadManager.assignPlayer(this.revealed);
    App.afterAssign(result);
  },

  reject() {
    SquadManager.attempts++;
    UI.toast('Rejected — one more try', 'warn');
    this.rollBoxes();
    this.render();
  }
};
