/* ==========================================================
   packat.js — GAME 2: PACKAT (3 separate mystery packs)
   3 sealed packs are shown for the position; each pack hides
   exactly one player. The player taps ONE pack to open it —
   the footballer inside joins the squad for that position.
   ========================================================== */

const PackatGame = {
  packPlayers: [],   // 3 candidates, index-aligned to the 3 packs on screen
  openedIndex: null,

  startPosition() {
    const pos = SquadManager.position;
    // exclude players either squad already owns, so no duplicates across the two XIs
    const excluded = new Set([...SquadManager.usedIds[0], ...SquadManager.usedIds[1]]);
    this.packPlayers = drawPlayers(pos, 3, excluded);
    this.openedIndex = null;
    this.render();
  },

  render() {
    const wrap = document.getElementById('game-stage');
    const sm = SquadManager;
    const profileName = App.state.profiles[sm.currentPlayer].name;
    const opened = this.openedIndex !== null;

    wrap.innerHTML = `
      <div class="game-head">
        <div class="game-head-title">📦 PACKAT</div>
        <div class="game-head-sub">${profileName} building squad</div>
      </div>
      <div class="round-banner">
        <span>POSITION ${sm.currentPosition + 1} / ${FORMATION_ORDER.length}</span>
        <span class="pos-chip">${sm.position}</span>
      </div>
      ${UI.progressDots(sm.currentPosition, FORMATION_ORDER.length)}

      ${!opened ? `
        <p class="hint-text">3 sealed packs — tap one to open it</p>
        <div class="pack-row">
          ${[0, 1, 2].map(i => `
            <button class="pack-mini" data-idx="${i}">
              <span class="pack-shine"></span>
              <span class="pack-mini-icon">📦</span>
              <span class="pack-mini-label">PACK ${i + 1}</span>
            </button>`).join('')}
        </div>
      ` : `
        <div class="reveal-wrap">
          <div class="card-reveal-anim">${cardHTML(this.packPlayers[this.openedIndex], { size: 'lg' })}</div>
          <button class="btn btn-green btn-wide" id="btn-add-squad">ADD TO SQUAD</button>
        </div>
      `}
    `;

    if (!opened) {
      wrap.querySelectorAll('.pack-mini').forEach(btn => {
        btn.addEventListener('click', () => this.openPack(parseInt(btn.dataset.idx, 10)));
      });
    } else {
      document.getElementById('btn-add-squad').addEventListener('click', () => this.confirmAdd());
    }
  },

  openPack(idx) {
    const wrap = document.getElementById('game-stage');
    const packEls = wrap.querySelectorAll('.pack-mini');
    packEls.forEach((el, i) => { if (i !== idx) el.classList.add('pack-fade'); });
    packEls[idx].classList.add('pack-burst');
    setTimeout(() => {
      this.openedIndex = idx;
      this.render();
    }, 500);
  },

  confirmAdd() {
    const chosen = this.packPlayers[this.openedIndex];
    const result = SquadManager.assignPlayer(chosen);
    UI.toast(`${chosen.name} joins the squad!`, 'ok');
    App.afterAssign(result);
  }
};
