/* ==========================================================
   mazad.js — GAME 3: MAZAD (auction)
   Auction is resolved once, then the SAME winning player is
   assigned to whichever squad slot is currently due — the
   auction alternates whose squad receives the win, but both
   players bid with their own coins every round.
   ========================================================== */

const MazadGame = {
  candidate: null,
  currentBid: 100,
  leader: null,          // 0 | 1 | null
  timer: null,
  timeLeft: 0,
  history: [],
  BID_STEP: 100,
  START_BID: 100,
  ROUND_TIME: 10,

  startPosition() {
    const pos = SquadManager.position;
    // exclude ids either player already owns, so nobody bids on a duplicate
    const excluded = new Set([...SquadManager.usedIds[0], ...SquadManager.usedIds[1]]);
    this.candidate = drawPlayers(pos, 1, excluded)[0];
    this.currentBid = this.START_BID;
    this.leader = null;
    this.history = [];
    this.stopTimer();
    this.timeLeft = 0;
    this.render();
  },

  stopTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  },

  restartTimer() {
    this.stopTimer();
    this.timeLeft = this.ROUND_TIME;
    this.timer = setInterval(() => {
      this.timeLeft--;
      const el = document.getElementById('mazad-timer');
      if (el) el.textContent = this.timeLeft + 's';
      if (this.timeLeft <= 0) {
        this.stopTimer();
        this.finish();
      }
    }, 1000);
  },

  render() {
    const wrap = document.getElementById('game-stage');
    const sm = SquadManager;
    const budgets = sm.auctionBudget;
    const names = App.state.profiles.map(p => p.name);

    const canBid = i => budgets[i] >= this.currentBid + this.BID_STEP || (this.leader === null && budgets[i] >= this.START_BID);

    wrap.innerHTML = `
      <div class="game-head">
        <div class="game-head-title">🔨 MAZAD</div>
        <div class="game-head-sub">Live auction — both players bid</div>
      </div>
      <div class="round-banner">
        <span>ROUND ${sm.currentPosition + 1} / ${FORMATION_ORDER.length}</span>
        <span class="pos-chip">${sm.position}</span>
      </div>
      ${UI.progressDots(sm.currentPosition, FORMATION_ORDER.length)}

      <div class="auction-card">${cardHTML(this.candidate, { size: 'lg' })}</div>

      <div class="auction-status">
        <div class="bid-now">
          <span class="label">${this.leader === null ? 'STARTING BID' : 'CURRENT BID'}</span>
          <span class="amount">💰 ${UI.fmtCoins(this.currentBid)}</span>
        </div>
        <div class="bid-leader">
          <span class="label">LEADER</span>
          <span class="amount">${this.leader === null ? '—' : names[this.leader]}</span>
        </div>
        <div class="bid-timer ${this.leader !== null ? 'ticking' : ''}">
          <span class="label">TIME</span>
          <span class="amount" id="mazad-timer">${this.leader !== null ? this.timeLeft + 's' : '—'}</span>
        </div>
      </div>

      <div class="bidder-panels">
        ${[0, 1].map(i => `
          <div class="bidder-panel ${this.leader === i ? 'is-leader' : ''}">
            <div class="bidder-name">${names[i]}</div>
            <div class="bidder-coins">💰 ${UI.fmtCoins(budgets[i])}</div>
            <button class="btn btn-green btn-bid" data-p="${i}" ${canBid(i) ? '' : 'disabled'}>
              +${this.BID_STEP}
            </button>
            <button class="btn btn-ghost btn-pass" data-p="${i}">PASS</button>
          </div>
        `).join('')}
      </div>

      ${this.history.length ? `
        <div class="bid-history">
          ${this.history.slice(-4).reverse().map(h => `<div class="hist-row">${h}</div>`).join('')}
        </div>` : ''}
    `;

    wrap.querySelectorAll('.btn-bid').forEach(b => b.addEventListener('click', () => this.placeBid(parseInt(b.dataset.p, 10))));
    wrap.querySelectorAll('.btn-pass').forEach(b => b.addEventListener('click', () => this.pass(parseInt(b.dataset.p, 10))));
  },

  placeBid(playerIdx) {
    const sm = SquadManager;
    const nextBid = this.leader === null ? this.START_BID : this.currentBid + this.BID_STEP;
    if (sm.auctionBudget[playerIdx] < nextBid) {
      UI.toast('Not enough coins to bid!', 'warn');
      return;
    }
    if (this.leader === playerIdx) {
      UI.toast("You're already the leader", 'warn');
      return;
    }
    this.currentBid = nextBid;
    this.leader = playerIdx;
    this.history.push(`${App.state.profiles[playerIdx].name} bids 💰${UI.fmtCoins(nextBid)}`);
    this.restartTimer();
    this.render();
  },

  pass(playerIdx) {
    this.stopTimer();
    if (this.leader === null) {
      // nobody has bid — the other player claims it at the starting bid
      this.leader = playerIdx === 0 ? 1 : 0;
      this.currentBid = this.START_BID;
    } else if (this.leader === playerIdx) {
      // leader can't pass on themselves; ignore
      this.restartTimer();
      return;
    }
    this.finish();
  },

  finish() {
    this.stopTimer();
    const sm = SquadManager;
    const pos = sm.position;
    let winner = this.leader;
    let bid = this.currentBid;
    if (winner === null) {
      // safety net — nobody ever bid, position goes to Player 1 unopposed
      winner = 0;
      bid = this.START_BID;
    }
    const loserIdx = winner === 0 ? 1 : 0;
    sm.auctionBudget[winner] = Math.max(0, sm.auctionBudget[winner] - bid);

    // the losing bidder still needs this position filled — hand them a
    // different random player for the same role, free of charge
    const excluded = new Set([...sm.usedIds[0], ...sm.usedIds[1], this.candidate.id]);
    const loserPlayer = drawPlayers(pos, 1, excluded)[0];

    const result = sm.assignMazadRound(winner, this.candidate, loserPlayer);
    UI.toast(`${App.state.profiles[winner].name} wins ${this.candidate.name} for 💰${UI.fmtCoins(bid)}!`, 'ok');
    if (loserPlayer) {
      UI.toast(`${App.state.profiles[loserIdx].name} gets ${loserPlayer.name} (${pos}) free`, '');
    }
    App.afterMazadAssign(result);
  }
};
