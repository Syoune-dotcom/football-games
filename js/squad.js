/* ==========================================================
   squad.js — Central Squad Manager
   Single source of truth used by Deal / Packat / Mazad
   ========================================================== */

const SquadManager = {
  gameMode: null,          // 'deal' | 'packat' | 'mazad'
  currentPlayer: 0,        // 0 = Player 1, 1 = Player 2
  currentPosition: 0,      // index into FORMATION_ORDER (0-10)
  squads: [[], []],        // squads[playerIdx] = array of 11 (player object or null) aligned to FORMATION_ORDER
  usedIds: [new Set(), new Set()],
  attempts: 0,             // attempts used on current position (deal-or-no-deal)
  auctionBudget: [4000, 4000],

  reset(mode) {
    this.gameMode = mode;
    this.currentPlayer = 0;
    this.currentPosition = 0;
    this.squads = [Array(11).fill(null), Array(11).fill(null)];
    this.usedIds = [new Set(), new Set()];
    this.attempts = 0;
    this.auctionBudget = [4000, 4000];
  },

  get position() {
    return FORMATION_ORDER[this.currentPosition];
  },

  get isLastPosition() {
    return this.currentPosition === FORMATION_ORDER.length - 1;
  },

  get isPlayerOneTurn() {
    return this.currentPlayer === 0;
  },

  // Assign the chosen player to the current player's current slot, then advance state.
  // Returns { turnComplete, gameComplete }
  assignPlayer(player) {
    this.squads[this.currentPlayer][this.currentPosition] = player;
    this.usedIds[this.currentPlayer].add(player.id);
    this.attempts = 0;

    const wasLastPosition = this.isLastPosition;
    if (!wasLastPosition) {
      this.currentPosition++;
      return { turnComplete: false, gameComplete: false };
    }
    // finished this player's XI
    if (this.currentPlayer === 0) {
      this.currentPlayer = 1;
      this.currentPosition = 0;
      return { turnComplete: true, gameComplete: false };
    }
    return { turnComplete: true, gameComplete: true };
  },

  // Mazad-only: a single shared round counter feeds BOTH squads at once.
  // The auction winner gets the contested player; the loser gets a different
  // random player at the same position for free, so both XIs fill together.
  assignMazadRound(winnerIdx, winnerPlayer, loserPlayer) {
    const loserIdx = winnerIdx === 0 ? 1 : 0;
    this.squads[winnerIdx][this.currentPosition] = winnerPlayer;
    this.usedIds[winnerIdx].add(winnerPlayer.id);
    if (loserPlayer) {
      this.squads[loserIdx][this.currentPosition] = loserPlayer;
      this.usedIds[loserIdx].add(loserPlayer.id);
    }
    const wasLastPosition = this.isLastPosition;
    if (!wasLastPosition) {
      this.currentPosition++;
      return { gameComplete: false };
    }
    return { gameComplete: true };
  },

  currentSquad() {
    return this.squads[this.currentPlayer];
  },

  squadRating(idx) {
    const squad = this.squads[idx].filter(Boolean);
    if (!squad.length) return 0;
    return Math.round(squad.reduce((s, p) => s + p.rating, 0) / squad.length);
  },

  progressLabel() {
    return `${this.currentPosition + 1} / ${FORMATION_ORDER.length}`;
  }
};
