// Reproducible play styles. These are input models, not observed players.
import { companies } from "./src/data";
import { isWin, start, endings } from "./src/game";
import {
  initial,
  interact,
  conditions,
  decide,
  resetQuestion,
  limit,
} from "./src/live";
let seed = 8888;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
for (const mode of ["random", "first", "memorized"]) {
  let hired = 0,
    special = 0,
    witness = 0;
  const exits = Array(endings.length).fill(0),
    success = Array(companies.length).fill(0),
    attempts = Array(companies.length).fill(0);
  for (let i = 0; i < 50000; i++) {
    let r = start(mode === "first");
    let s = initial();
    attempts[r.company]++;
    for (let j = 0; j < 10; j++) {
      const stage = r.step;
      if (stage === 7) witness++;
      const dt = 1.8 + Math.random() * Math.min(4.4, limit(r) - 2.1);
      s = { ...resetQuestion(s), elapsed: dt, total: s.total + dt };
      // Handle visible alerts early. A spreadsheet is assumed solved.
      for (const cmd of ["phone", "check"] as const) s = interact(r, s, cmd).s;
      const c = conditions(r, s);
      if (
        c.leg ||
        c.eye ||
        c.expression ||
        (r.company === 3 && c.energy < 20) ||
        (r.company === 2 && c.salary <= 3000)
      )
        s = interact(r, s, "rule").s;
      let a = stage === 6 && !r.jp ? 0 : Math.floor(Math.random() * 3);
      if (mode === "memorized")
        a = [0, 0, 0, r.reference ? 0 : 1, 0, 0, 0, 0, 1, r.fraud ? 0 : 1][
          stage
        ];
      const t = decide(r, s, a);
      if (t.end !== undefined) {
        exits[t.end]++;
        if (isWin(t.end)) {
          success[r.company]++;
          if ([3, 4].includes(t.end)) special++;
          else hired++;
        }
        break;
      }
      r = t.next;
    }
  }
  console.log({
    mode,
    hired,
    special,
    witness,
    success: success.map((n, i) => ((n * 100) / attempts[i]).toFixed(1)),
    exits,
  });
}
