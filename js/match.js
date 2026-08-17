/* ==========================================================
   match.js — Final simulated match
   ========================================================== */

const MatchEngine = {
  simulate(rating1, rating2) {
    const diff = rating1 - rating2;
    // expected goals baseline + skew from rating difference
    const lambda1 = Math.max(0.4, 1.5 + diff * 0.06);
    const lambda2 = Math.max(0.4, 1.5 - diff * 0.06);
    const score1 = this.poissonish(lambda1);
    const score2 = this.poissonish(lambda2);

    const events = [];
    const addGoals = (count, side) => {
      for (let i = 0; i < count; i++) {
        events.push({ minute: 1 + Math.floor(Math.random() * 89), type: 'goal', side });
      }
    };
    addGoals(score1, 0);
    addGoals(score2, 1);
    // sprinkle a couple of cards for flavor
    const cardCount = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < cardCount; i++) {
      events.push({ minute: 1 + Math.floor(Math.random() * 89), type: 'card', side: Math.random() < 0.5 ? 0 : 1 });
    }
    events.sort((a, b) => a.minute - b.minute);

    return { score: [score1, score2], events };
  },

  // simple bounded pseudo-poisson via random draws, capped for sane scorelines
  poissonish(lambda) {
    let goals = 0;
    let p = Math.exp(-lambda);
    let cumulative = p;
    const r = Math.random();
    while (cumulative < r && goals < 8) {
      goals++;
      p *= lambda / goals;
      cumulative += p;
    }
    return goals;
  }
};
