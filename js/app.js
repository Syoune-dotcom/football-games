/* ==========================================================
   app.js — application shell & flow orchestration
   ========================================================== */

const GAME_TITLES = { deal: '🔨 DEAL OR NO DEAL', packat: '📦 PACKAT', mazad: '🔨 MAZAD' };
const PITCH_SLOTS = ['GK', 'LB', 'CB', 'CB', 'RB', 'CM', 'CM', 'CAM', 'LW', 'ST', 'RW'];
const PITCH_AREA = ['gk', 'lb', 'cb1', 'cb2', 'rb', 'cm1', 'cm2', 'cam', 'lw', 'st', 'rw'];

const App = {
  state: null,
  activeGame: null,

  init() {
    this.state = Storage.load();
    this.bindMenu();
    this.bindOverlays();
    this.renderMenu();
    UI.showScreen('screen-home');
  },

  persist() {
    Storage.save(this.state);
  },

  /* ---------------- MENU ---------------- */

  bindMenu() {
    document.getElementById('p1-name').addEventListener('input', e => {
      this.state.profiles[0].name = e.target.value.trim() || 'Player 1';
      this.persist();
    });
    document.getElementById('p2-name').addEventListener('input', e => {
      this.state.profiles[1].name = e.target.value.trim() || 'Player 2';
      this.persist();
    });
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => this.startGameMode(btn.dataset.mode));
    });
    document.getElementById('btn-hub-start').addEventListener('click', () => this.beginPlay());
    document.getElementById('btn-pass-ready').addEventListener('click', () => this.onPassReady());
    document.getElementById('btn-to-match').addEventListener('click', () => this.runMatch());
    document.getElementById('btn-result-home').addEventListener('click', () => this.returnHome());
  },

  renderMenu() {
    const [p1, p2] = this.state.profiles;
    document.getElementById('p1-name').value = p1.name;
    document.getElementById('p2-name').value = p2.name;
    document.getElementById('p1-coins').textContent = UI.fmtCoins(p1.coins);
    document.getElementById('p2-coins').textContent = UI.fmtCoins(p2.coins);
    document.getElementById('p1-squad-rating').textContent = p1.squad ? p1.squad.rating : '—';
    document.getElementById('p2-squad-rating').textContent = p2.squad ? p2.squad.rating : '—';
    document.getElementById('p1-stats').textContent = `${p1.gamesPlayed} played · ${p1.wins}W`;
    document.getElementById('p2-stats').textContent = `${p2.gamesPlayed} played · ${p2.wins}W`;
  },

  /* ---------------- GAME FLOW ---------------- */

  startGameMode(mode) {
    SquadManager.reset(mode);
    this.activeGame = { deal: DealGame, packat: PackatGame, mazad: MazadGame }[mode];
    document.getElementById('hub-title').textContent = GAME_TITLES[mode];
    this.renderHub();
    UI.showScreen('screen-hub');
  },

  renderHub() {
    const [p1, p2] = this.state.profiles;
    document.getElementById('hub-summary').innerHTML = `
      <div class="hub-row"><span>${p1.name}</span><span>${p2.name}</span></div>
      <div class="hub-row hub-row--sub"><span>Squad building starts fresh</span><span>Squad building starts fresh</span></div>
      <div class="hub-progress">
        <span>POSITION</span>
        <strong>${SquadManager.progressLabel()} — ${SquadManager.position}</strong>
      </div>
      ${SquadManager.gameMode === 'mazad'
        ? `<p class="hint-text">Both players bid live for every position with a 💰4,000 auction budget.</p>`
        : `<p class="hint-text">${p1.name} builds their full XI first, then passes the phone to ${p2.name}.</p>`}
    `;
  },

  beginPlay() {
    UI.showScreen('screen-game');
    this.activeGame.startPosition();
  },

  afterAssign(result) {
    if (result.gameComplete) {
      this.showSquadsScreen();
    } else if (result.turnComplete) {
      this.showPassPhone();
    } else {
      this.activeGame.startPosition();
    }
  },

  afterMazadAssign(result) {
    if (result.gameComplete) {
      this.showSquadsScreen();
    } else {
      this.activeGame.startPosition();
    }
  },

  showPassPhone() {
    const nextName = this.state.profiles[SquadManager.currentPlayer].name;
    document.getElementById('pass-next-name').textContent = nextName;
    UI.showScreen('screen-pass');
  },

  onPassReady() {
    UI.showScreen('screen-game');
    this.activeGame.startPosition();
  },

  /* ---------------- SQUADS OVERVIEW ---------------- */

  showSquadsScreen() {
    const [p1, p2] = this.state.profiles;
    document.getElementById('squads-view').innerHTML = `
      <div class="squads-side">
        <h3>${p1.name}</h3>
        <div class="rating-pill">OVR ${SquadManager.squadRating(0)}</div>
        ${this.renderPitch(SquadManager.squads[0])}
      </div>
      <div class="squads-side">
        <h3>${p2.name}</h3>
        <div class="rating-pill">OVR ${SquadManager.squadRating(1)}</div>
        ${this.renderPitch(SquadManager.squads[1])}
      </div>
    `;
    UI.showScreen('screen-squads');
  },

  renderPitch(squad) {
    let html = '<div class="pitch">';
    PITCH_SLOTS.forEach((pos, i) => {
      html += `<div class="pitch-slot area-${PITCH_AREA[i]}">${miniCardHTML(squad[i])}</div>`;
    });
    html += '</div>';
    return html;
  },

  /* ---------------- FINAL MATCH ---------------- */

  runMatch() {
    UI.showScreen('screen-match');
    const [p1, p2] = this.state.profiles;
    const r1 = SquadManager.squadRating(0);
    const r2 = SquadManager.squadRating(1);
    const sim = MatchEngine.simulate(r1, r2);

    document.getElementById('match-setup').innerHTML = `
      <div class="vs-row">
        <div class="vs-side"><span class="vs-name">${p1.name}</span><span class="vs-rating">OVR ${r1}</span></div>
        <div class="vs-mid">VS</div>
        <div class="vs-side"><span class="vs-name">${p2.name}</span><span class="vs-rating">OVR ${r2}</span></div>
      </div>
      <div class="scoreboard" id="scoreboard">0 - 0</div>
      <div class="match-events" id="match-events"></div>
    `;

    let g1 = 0, g2 = 0;
    const feed = document.getElementById('match-events');
    sim.events.forEach((ev, i) => {
      setTimeout(() => {
        if (ev.type === 'goal') {
          if (ev.side === 0) g1++; else g2++;
          document.getElementById('scoreboard').textContent = `${g1} - ${g2}`;
          document.getElementById('scoreboard').classList.add('pulse');
          setTimeout(() => document.getElementById('scoreboard').classList.remove('pulse'), 400);
        }
        const row = document.createElement('div');
        row.className = 'event-row';
        const icon = ev.type === 'goal' ? '⚽' : '🟨';
        const side = ev.side === 0 ? p1.name : p2.name;
        row.innerHTML = `<span class="ev-min">${ev.minute}'</span><span class="ev-icon">${icon}</span><span class="ev-who">${side}</span>`;
        feed.appendChild(row);
        feed.scrollTop = feed.scrollHeight;
        if (i === sim.events.length - 1) {
          setTimeout(() => this.showResult(sim.score, r1, r2), 900);
        }
      }, i * 500);
    });
    if (!sim.events.length) {
      setTimeout(() => this.showResult(sim.score, r1, r2), 600);
    }
  },

  showResult(score, r1, r2) {
    const [p1, p2] = this.state.profiles;
    const [s1, s2] = score;
    let winnerText, reward;
    p1.gamesPlayed++; p2.gamesPlayed++;
    if (s1 === s2) {
      winnerText = "🤝 IT'S A DRAW";
      p1.coins += 400; p2.coins += 400;
      p1.draws++; p2.draws++;
      reward = 'Both players earn +400 coins';
    } else if (s1 > s2) {
      winnerText = `🏆 ${p1.name} WINS`;
      p1.coins += 1000; p1.wins++; p2.losses++;
      reward = `${p1.name} earns +1000 coins`;
    } else {
      winnerText = `🏆 ${p2.name} WINS`;
      p2.coins += 1000; p2.wins++; p1.losses++;
      reward = `${p2.name} earns +1000 coins`;
    }
    p1.squad = { rating: r1 };
    p2.squad = { rating: r2 };
    this.persist();

    document.getElementById('result-view').innerHTML = `
      <div class="final-score-anim">${s1} - ${s2}</div>
      <div class="winner-banner">${winnerText}</div>
      <p class="hint-text">${reward}</p>
      <div class="squads-view squads-view--small">
        <div class="squads-side"><h4>${p1.name}</h4><div class="rating-pill">OVR ${r1}</div></div>
        <div class="squads-side"><h4>${p2.name}</h4><div class="rating-pill">OVR ${r2}</div></div>
      </div>
    `;
    UI.showScreen('screen-result');
  },

  returnHome() {
    this.renderMenu();
    UI.showScreen('screen-home');
  },

  /* ---------------- OVERLAYS ---------------- */

  bindOverlays() {
    document.getElementById('btn-howto').addEventListener('click', () => UI.openOverlay('overlay-howto'));
    document.getElementById('btn-settings').addEventListener('click', () => UI.openOverlay('overlay-settings'));
    document.getElementById('btn-mysquad').addEventListener('click', () => { this.renderMySquad(); UI.openOverlay('overlay-mysquad'); });
    document.getElementById('btn-reset').addEventListener('click', () => UI.openOverlay('overlay-reset'));
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => UI.closeOverlay(btn.dataset.close));
    });
    document.getElementById('sound-toggle').addEventListener('change', e => {
      this.state.settings.sound = e.target.checked;
      this.persist();
    });
    document.getElementById('sound-toggle').checked = this.state.settings.sound;
    document.getElementById('btn-reset-confirm').addEventListener('click', () => {
      this.state = Storage.reset();
      this.renderMenu();
      UI.closeOverlay('overlay-reset');
      UI.toast('Game data reset', 'ok');
    });
  },

  renderMySquad() {
    const [p1, p2] = this.state.profiles;
    const box = document.getElementById('mysquad-content');
    if (!p1.squad && !p2.squad) {
      box.innerHTML = `<p class="hint-text">No completed squads yet — finish a match to see your last XI here.</p>`;
      return;
    }
    box.innerHTML = `
      <div class="hub-row"><span>${p1.name}: OVR ${p1.squad ? p1.squad.rating : '—'}</span>
      <span>${p2.name}: OVR ${p2.squad ? p2.squad.rating : '—'}</span></div>
      <p class="hint-text">Full card-by-card history isn't saved between sessions — play a new match to build a fresh XI.</p>
    `;
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
