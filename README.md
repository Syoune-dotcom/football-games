# Football Games — Build Your XI

A fully offline, mobile-first 2-player football party game. Two players share one
device, build a full XI (11 players, position by position) through one of three
mini-games, then watch a simulated match decide the winner.

Everything is original: vanilla HTML/CSS/JS, a self-generated fictional player
database, and CSS/SVG-drawn jersey cards — no external images, APIs, backend, or
frameworks. Open `index.html` and play.

## How to run

Just double-click **`index.html`** (or open it in any mobile/desktop browser).
No build step, no server, no internet connection required.

## The three games

- **🔨 Mazad** — a live coin auction. Both players bid with their own 4,000-coin
  budget on the same footballer, position by position; the highest bidder adds
  the player to their squad.
- **🎁 Deal or No Deal** — pick 1 of 4 boxes to reveal a footballer, then Keep or
  Reject (up to 2 attempts per position).
- **📦 Packat** — open a pack of 3 footballers and choose one for the current
  position.

All three modes share one **Squad Manager** (`js/squad.js`) that tracks the
same 11-slot formation (`GK, LB, CB, CB, RB, CM, CM, CAM, LW, ST, RW`) so a
position can never be skipped.

## After both squads are complete

The app shows both full pitches, then simulates a match (goals/cards timeline,
live scoreboard) based on each squad's average rating. The winner earns +1000
coins, a draw pays +400 coins to each player. Names, coins, and match stats
are saved automatically to `localStorage` and persist between sessions.

## File structure

```
football-games/
├── index.html
├── css/
│   ├── main.css        tokens, resets, screens, buttons, overlays
│   ├── cards.css        football card + jersey art component
│   ├── games.css        deal / packat / mazad / hub / match screens
│   ├── squad.css        home screen + pitch-formation layout
│   └── animations.css   keyframes
├── js/
│   ├── data.js           fictional player database generator
│   ├── storage.js       localStorage persistence
│   ├── players.js        card & jersey rendering helpers
│   ├── squad.js          central Squad Manager (shared by all 3 games)
│   ├── deal.js           Deal or No Deal engine
│   ├── packat.js         Packat engine
│   ├── mazad.js          Mazad auction engine
│   ├── match.js          match simulation
│   ├── ui.js              screen navigation / toast helpers
│   └── app.js             app shell & flow orchestration
└── assets/                reserved for future local art/sound
```

## Notes

- Player artwork is drawn entirely with inline SVG (a jersey badge with a
  squad number and initials) so the game never depends on remote images.
- Ratings/stats are generated once per session with a seeded RNG, then drawn
  randomly into boxes/packs/auctions as you play.
