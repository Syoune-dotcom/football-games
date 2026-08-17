/* ==========================================================
   data.js — Real football player roster (fully offline)
   Names of real, publicly known professional footballers are
   used here as factual data (like a fantasy-football team
   sheet). NO photos, official artwork, or club/league logos
   are used anywhere — every card is original SVG art drawn
   by this app, and ratings below are this app's own rough
   approximation, not official stats from any game or league.
   ========================================================== */

const POSITIONS = ['GK', 'LB', 'CB', 'RB', 'CM', 'CAM', 'LW', 'ST', 'RW'];

// Formation build order (11 slots — CB and CM appear twice)
const FORMATION_ORDER = ['GK', 'LB', 'CB', 'CB', 'RB', 'CM', 'CM', 'CAM', 'LW', 'ST', 'RW'];

const POSITION_LABELS = {
  GK: 'Goalkeeper', LB: 'Left Back', CB: 'Centre Back', RB: 'Right Back',
  CM: 'Central Mid', CAM: 'Attacking Mid', LW: 'Left Wing', ST: 'Striker', RW: 'Right Wing'
};

// Small deterministic RNG so the "database" feels stable across a session
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20260815);
function rInt(min, max) { return Math.floor(rng() * (max - min + 1)) + min; }

function rarityForRating(rating) {
  if (rating >= 92) return 'icon';
  if (rating >= 86) return 'gold';
  if (rating >= 79) return 'silver';
  return 'bronze';
}

// Real, publicly known professional footballers grouped by primary position,
// with this app's own rough rating (not an official/licensed stat).
const REAL_ROSTER = {
  GK: [
    ['Manuel Neuer', 90], ['Gianluigi Buffon', 91], ['Iker Casillas', 89], ['Petr Cech', 87],
    ['Alisson Becker', 89], ['Ederson', 87], ['Thibaut Courtois', 90], ['Jan Oblak', 89],
    ['David de Gea', 85], ['Keylor Navas', 84], ['Marc-Andre ter Stegen', 88], ['Lev Yashin', 92]
  ],
  LB: [
    ['Roberto Carlos', 91], ['Marcelo', 89], ['Andrew Robertson', 87], ['Jordi Alba', 87],
    ['Ashley Cole', 88], ['David Alaba', 87], ['Theo Hernandez', 85], ['Alphonso Davies', 84],
    ['Ben Chilwell', 80], ['Nuno Mendes', 80], ['Lucas Digne', 80], ['Junior Firpo', 76]
  ],
  RB: [
    ['Dani Alves', 91], ['Cafu', 92], ['Kyle Walker', 85], ['Trent Alexander-Arnold', 87],
    ['Philipp Lahm', 90], ['Joao Cancelo', 85], ['Achraf Hakimi', 85], ['Reece James', 83],
    ['Thomas Meunier', 78], ['Nelson Semedo', 77], ['Serge Aurier', 76], ['Diogo Dalot', 78]
  ],
  CB: [
    ['Sergio Ramos', 91], ['Virgil van Dijk', 90], ['Franco Baresi', 92], ['Fabio Cannavaro', 91],
    ['Rio Ferdinand', 88], ['John Terry', 88], ['Gerard Pique', 87], ['Thiago Silva', 89],
    ['Raphael Varane', 86], ['Ruben Dias', 86], ['William Saliba', 82], ['Marquinhos', 84]
  ],
  CM: [
    ['Andres Iniesta', 93], ['Xavi Hernandez', 93], ['Steven Gerrard', 91], ['Frank Lampard', 90],
    ["N'Golo Kante", 89], ['Toni Kroos', 90], ['Casemiro', 88], ['Sergio Busquets', 88],
    ['Fernandinho', 84], ['Thiago Alcantara', 85], ['Yaya Toure', 88], ['Paul Pogba', 85]
  ],
  CAM: [
    ['Zinedine Zidane', 96], ['Kevin De Bruyne', 92], ['Mesut Ozil', 88], ['Kaka', 91],
    ['Juan Roman Riquelme', 89], ['James Rodriguez', 85], ['Bruno Fernandes', 87], ['Martin Odegaard', 85],
    ['David Silva', 89], ['Philippe Coutinho', 84], ['Christian Eriksen', 85], ['Roberto Baggio', 91]
  ],
  LW: [
    ['Arjen Robben', 90], ['Ryan Giggs', 90], ['Neymar Jr', 92], ['Eden Hazard', 90],
    ['Marco Reus', 87], ['Sadio Mane', 89], ['Vinicius Junior', 90], ['Douglas Costa', 82],
    ['Ferran Torres', 79], ['Angel Di Maria', 87], ['Kingsley Coman', 83], ['Jadon Sancho', 82]
  ],
  ST: [
    ['Ronaldo Nazario', 96], ['Cristiano Ronaldo', 94], ['Robert Lewandowski', 92], ['Zlatan Ibrahimovic', 90],
    ['Karim Benzema', 91], ['Luis Suarez', 91], ['Harry Kane', 90], ['Erling Haaland', 91],
    ['Didier Drogba', 89], ['Alan Shearer', 89], ['Ruud van Nistelrooy', 90], ['Thierry Henry', 92]
  ],
  RW: [
    ['Lionel Messi', 97], ['Mohamed Salah', 91], ['Franck Ribery', 89], ['Luis Figo', 90],
    ['Garrincha', 92], ['David Beckham', 88], ['Riyad Mahrez', 83], ['Ousmane Dembele', 84],
    ['Bukayo Saka', 85], ['Raheem Sterling', 84], ['Gareth Bale', 88], ['Antoine Griezmann', 88]
  ]
};

// Build stat spread biased by position and target rating
function genStats(position, rating) {
  const base = () => Math.max(35, Math.min(99, rating + rInt(-8, 4)));
  let s = { pace: base(), shooting: base(), passing: base(), dribbling: base(), defending: base(), physical: base() };
  const boost = (k, v) => (s[k] = Math.max(35, Math.min(99, s[k] + v)));
  const cut = (k, v) => (s[k] = Math.max(30, s[k] - v));
  switch (position) {
    case 'GK':
      boost('defending', 10); boost('physical', 8); cut('pace', 15); cut('shooting', 30); cut('dribbling', 20);
      break;
    case 'LB': case 'RB': case 'CB':
      boost('defending', 14); boost('physical', 6); cut('shooting', 18); cut('dribbling', 8);
      break;
    case 'CM':
      boost('passing', 10); boost('defending', 4); cut('shooting', 8);
      break;
    case 'CAM':
      boost('passing', 12); boost('dribbling', 8); cut('defending', 14);
      break;
    case 'LW': case 'RW':
      boost('pace', 12); boost('dribbling', 10); cut('defending', 20); cut('physical', 6);
      break;
    case 'ST':
      boost('shooting', 14); boost('pace', 6); cut('defending', 24);
      break;
  }
  Object.keys(s).forEach(k => (s[k] = Math.max(30, Math.min(99, Math.round(s[k])))));
  return s;
}

function buildDatabase() {
  const db = {};
  let id = 1;
  POSITIONS.forEach(pos => {
    db[pos] = REAL_ROSTER[pos].map(([name, rating]) => {
      const stats = genStats(pos, rating);
      return {
        id: 'p' + id++,
        name,
        position: pos,
        rating,
        ...stats,
        rarity: rarityForRating(rating)
      };
    });
    db[pos].sort((a, b) => b.rating - a.rating);
  });
  return db;
}

const PLAYER_DB = buildDatabase();

function getPlayersForPosition(pos) {
  return PLAYER_DB[pos] || [];
}

// Draw `count` unique random players for a given position, avoiding ids already used this playthrough
function drawPlayers(pos, count, excludeIds = new Set()) {
  const pool = getPlayersForPosition(pos).filter(p => !excludeIds.has(p.id));
  const source = pool.length >= count ? pool : getPlayersForPosition(pos);
  const shuffled = [...source].sort(() => rng() - 0.5);
  return shuffled.slice(0, count);
}
