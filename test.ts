import assert from "node:assert/strict";
import { start, play, promptFor, context, endings } from "./src/game";
import {
  initial,
  decide,
  interact,
  expired,
  conditions,
  limit,
  forbidden,
  resetQuestion,
} from "./src/live";
import { people } from "./src/data";
let seed = 739;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const base = { ...start(true), company: 0, person: 0, fraud: false };
const now = (elapsed: number) => ({ ...initial(), elapsed, total: elapsed });
const at = (company: number, step = 0) => ({
  ...base,
  company,
  person: company,
  step,
});
assert.equal(decide(base, now(0.2), 0).end, 31);
assert.equal(decide(base, now(1.2), 0).end, undefined);
assert.equal(expired(base, now(16))?.end, 30);
assert.equal(expired(at(0, 1), now(5.3))?.end, 32);
assert.equal(expired(at(4, 1), now(5.3))?.end, 36);
assert(!expired(at(4, 1), { ...now(5.3), fixed: true }));
assert.equal(expired(at(2), { ...now(2), total: 40 })?.end, 34);
assert(!expired(at(2), { ...now(2), total: 40, negotiations: 1 }));
assert.equal(expired(at(3), { ...now(2), total: 62 })?.end, 35);
assert.equal(interact(base, now(1), "edit").result?.end, 41);
assert.equal(interact(base, now(3), "edit").r.claim, base.real);
const audit = {
  ...at(1, 7),
  answers: [0, 0],
  history: ["", "급식 메뉴 앱이요."],
};
assert.equal(decide(audit, now(3), 2).end, 33);
assert.equal(decide(audit, now(3), 0).end, undefined);
const ban = forbidden(at(5));
assert.equal(
  decide(
    at(5),
    now(3),
    promptFor(at(5)).choices.findIndex((c) => c.text.includes(ban)),
  ).end,
  37,
);
assert(conditions(at(6), now(6)).eye);
assert(!conditions(at(6), interact(at(6), now(6), "rule").s).eye);
assert.notEqual(
  conditions(at(7), now(3)).expression,
  conditions(at(7), interact(at(7), now(3), "rule").s).expression,
);
const rush = at(3, 5);
assert.equal(limit(rush), 7);
assert.equal(decide(rush, now(2), 1).end, 40);
assert.equal(decide(rush, { ...now(2), muted: true }, 1).delta, 2);
assert.equal(
  decide(rush, { ...now(2), muted: true, checked: true }, 1).delta,
  0,
);
assert.equal(expired({ ...at(7, 6), jp: false }, now(15))?.end, 24);
assert.equal(resetQuestion({ ...now(3), muted: true }).muted, false);
let run = base;
for (const i of [0, 0, 0]) run = play(run, i).next;
assert.equal(run.step, 7);
assert.match(context(run), /급식/);
assert.match(promptFor(run).q, /영양사/);
run = start(true);
const peopleSeen = new Set();
for (let n = 0; n < people.length; n++) {
  peopleSeen.add(people[run.person]);
  run = start(false, run.visited);
}
assert.equal(peopleSeen.size, people.length);
const seen = new Set<number>();
for (let n = 0; n < 100000; n++) {
  let r = start();
  for (let k = 0; k < 17; k++) {
    const a = Math.floor(Math.random() * 6);
    const use =
      Math.random() < 0.2 && !r.used.includes(a) && !(r.step === 6 && !r.jp);
    const t = play(r, use ? a : a % 3, use);
    assert(t.line && t.choice.text);
    if (t.end !== undefined) {
      seen.add(t.end);
      break;
    }
    if (use) assert.equal(r.step, t.next.step);
    else assert.equal(t.next.step, r.route[r.route.indexOf(r.step) + 1]);
    r = t.next;
  }
}
assert.equal(seen.size, 32);
for (const mood of [0, 1, 2]) {
  const cat = { ...start(false, [], true), mood };
  assert.equal(expired(cat, now(17))?.end, 44);
  let wins = 0;
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) {
        const t = decide(
          decide(decide(cat, now(2), i).next, now(2), j).next,
          now(2),
          k,
        );
        assert(t.end === 44 || t.end === 45);
        if (t.end === 45) wins++;
      }
  assert.equal(wins, 1);
}
console.log("Original endings reachable", seen.size, "Total", endings.length);
// Exercise live decisions, including missed calls, premature answers and timer expirations.
const liveEndings = new Set<number>();
for (let n = 0; n < 90000; n++) {
  let r = start(),
    s = initial();
  for (let k = 0; k < 17; k++) {
    const dt = Math.random() < 0.08 ? limit(r) + 0.1 : Math.random() * 9;
    s = { ...s, elapsed: s.elapsed + dt, total: s.total + dt };
    if (Math.random() < 0.85) s = interact(r, s, "phone").s;
    if (Math.random() < 0.65) s = interact(r, s, "check").s;
    if (Math.random() < 0.45) s = interact(r, s, "rule").s;
    const a = Math.floor(Math.random() * 6);
    const use =
      Math.random() < 0.19 && !r.used.includes(a) && !(r.step === 6 && !r.jp);
    const t =
      (Math.random() < 0.022 ? interact(r, s, "edit").result : undefined) ??
      decide(r, s, use ? a : a % 3, use);
    if (t.end !== undefined) {
      liveEndings.add(t.end);
      break;
    }
    r = t.next;
    if (!use) s = resetQuestion(s);
  }
}
let honest = { ...base, fraud: false };
for (const stage of honest.route) {
  const t = decide(
    honest,
    { ...now(2), muted: true, checked: true },
    [2, 0, 2, 1, 0, 1, 0, 0, 2, 0][stage],
  );
  if (stage === 9) {
    assert.equal(t.end, 5);
    liveEndings.add(5);
  } else assert.equal(t.end, undefined);
  honest = t.next;
}
const sleepy = expired(at(3), { ...now(2), total: 63 });
assert.equal(sleepy?.end, 35);
liveEndings.add(sleepy.end);
assert.equal(liveEndings.size, endings.length);
console.log("All live endings covered:", liveEndings.size);
