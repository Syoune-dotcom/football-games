/* ==========================================================
   storage.js — LocalStorage persistence layer
   ========================================================== */

const STORAGE_KEY = 'fg_save_v1';

const DEFAULT_SAVE = () => ({
  settings: { sound: true },
  profiles: [
    { name: 'Player 1', coins: 1500, squad: null, gamesPlayed: 0, wins: 0, losses: 0, draws: 0 },
    { name: 'Player 2', coins: 1500, squad: null, gamesPlayed: 0, wins: 0, losses: 0, draws: 0 }
  ]
});

const Storage = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_SAVE();
      const parsed = JSON.parse(raw);
      // shallow-merge in case of future new fields
      return { ...DEFAULT_SAVE(), ...parsed };
    } catch (e) {
      console.warn('Save data unreadable, resetting.', e);
      return DEFAULT_SAVE();
    }
  },
  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save game state.', e);
    }
  },
  reset() {
    localStorage.removeItem(STORAGE_KEY);
    return DEFAULT_SAVE();
  }
};
