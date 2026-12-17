"use strict";

const assert = require("node:assert/strict");
const core = require("../core.js");

function assertDistinctPairs(pairs) {
  const ids = new Set();
  for (const pair of pairs) {
    assert.notEqual(pair.a, pair.b, "a participant cannot play themself");
    const key = core.pairKey(pair.a, pair.b);
    assert.equal(ids.has(key), false, "a pair cannot occur twice in a round");
    ids.add(key);
  }
}

const six = ["A", "B", "C", "D", "E", "F"];
const roundRobin = core.roundRobinRounds(six);
assert.equal(roundRobin.length, 5);
assert.equal(roundRobin.flat().length, 15);
assertDistinctPairs(roundRobin.flat());
assert.equal(new Set(roundRobin.flat().map((p) => core.pairKey(p.a, p.b))).size, 15);

const fiveRounds = core.roundRobinRounds(["A", "B", "C", "D", "E"]);
assert.equal(fiveRounds.length, 5);
assert.equal(fiveRounds.flat().length, 10);
fiveRounds.forEach(assertDistinctPairs);

const refereeRoster = Array.from({ length: 9 }, (_, index) => index);
const staggeredCourtMatches = [
  { a: 0, b: 1, status: "done", ref: 8, court: 1 },
  { a: 2, b: 3, status: "live", ref: null, court: 2 },
  { a: 4, b: 5, status: "live", ref: null, court: 1 },
  { a: 6, b: 7, status: "ready", ref: null, court: 2 }
];
const staggeredRefs = core.roundReferees(staggeredCourtMatches, refereeRoster, 2, 8);
const liveRefs = staggeredRefs.filter((_, index) => staggeredCourtMatches[index].status === "live");
const livePlayers = new Set(staggeredCourtMatches.filter((match) => match.status === "live")
  .flatMap((match) => [match.a, match.b]));
assert.equal(staggeredRefs[0], 8, "completed match keeps its referee");
assert.equal(liveRefs.length, 2, "staggered active courts both receive referees");
assert.equal(new Set(liveRefs).size, liveRefs.length, "simultaneous matches have distinct referees");
for (const ref of liveRefs) assert.equal(livePlayers.has(ref), false, "a player cannot referee while playing");
assert.ok(liveRefs.includes(8), "the available teacher is preferred as referee");
assert.deepEqual(core.roundReferees([{ a: 0, b: 1, status: "live" }], [0, 1], 1, null), [null]);

const knockout = core.knockoutStart(["seed-1", "seed-2", "seed-3", "seed-4", "seed-5"]);
assert.deepEqual(knockout.byes, ["seed-1", "seed-2", "seed-3"]);
assert.equal(knockout.pairs.length, 1);
const knockoutMatches = knockout.pairs.map((p, i) => ({ ...p, round: 1, status: "done", sa: 5, sb: 2, id: i + 1 }));
const knockoutNext = core.nextPairs("knockout", ["seed-1", "seed-2", "seed-3", "seed-4", "seed-5"], {
  round: 1,
  matches: knockoutMatches,
  bracketAdvancers: knockout.byes
});
assert.equal(knockoutNext.pairs.length, 2);
assert.equal(knockoutNext.byes.length, 0);
assertDistinctPairs(knockoutNext.pairs);

const initialLadder = core.initialPairs("ladder", six);
assert.deepEqual(initialLadder.pairs, []);
assert.equal(core.challengeAllowed(10, 1), true);
assert.equal(core.challengeAllowed(1, 1), true);
assert.equal(core.challengeAllowed(1, 2), false);
assert.equal(core.challengeSwing(0), 1);
assert.equal(core.challengeSwing(9), 5);
assert.equal(core.challengeSwing(9, { favoriteWinPoints: 2, underdogWinPoints: 10, maxRankGap: 9 }), 10);
assert.deepEqual(core.leagueAward(5, 2), { a: 3, b: 0 });
assert.deepEqual(core.leagueAward(2, 2), { a: 1, b: 1 });
assert.deepEqual(core.leagueAward(2, 5, { winPoints: 4, drawPoints: 2, lossPoints: -1 }), { a: 0, b: 4 });
const withinRound = [{ a: "A", b: "B", round: 1 }];
assert.equal(core.hasPair(withinRound, "B", "A", 1), true);
assert.equal(core.hasPair(withinRound, "B", "A", 2), false);

const swissFirst = core.initialPairs("swiss", six);
assert.equal(swissFirst.pairs.length, 3);
assertDistinctPairs(swissFirst.pairs);
const swissResults = swissFirst.pairs.map((p, i) => ({
  ...p,
  id: i + 1,
  round: 1,
  status: "done",
  sa: i === 0 ? 5 : 2,
  sb: i === 0 ? 2 : 5
}));
const swissNext = core.nextPairs("swiss", six, {
  round: 1,
  matches: swissResults,
  records: {
    A: { wins: 1, points: 5 }, B: { wins: 0, points: 2 },
    C: { wins: 0, points: 2 }, D: { wins: 1, points: 5 },
    E: { wins: 0, points: 2 }, F: { wins: 1, points: 5 }
  }
});
assert.equal(swissNext.pairs.length, 3);
assertDistinctPairs(swissNext.pairs);
assert.equal(swissNext.pairs.some((p) => core.hasPair(swissResults, p.a, p.b)), false);

const kingFirst = core.initialPairs("king", six).pairs;
const kingMatches = kingFirst.map((p, i) => ({
  ...p, id: i + 1, round: 1, status: "done",
  sa: i % 2 ? 2 : 5, sb: i % 2 ? 5 : 2
}));
const kingWinners = kingMatches.map((m) => m.sa > m.sb ? m.a : m.b);
const kingResting = kingMatches.map((m) => m.sa > m.sb ? m.b : m.a);
const kingNext = core.kingPairs(kingWinners, kingResting, kingMatches, 2);
assert.equal(kingNext.pairs.length, 3);
assertDistinctPairs(kingNext.pairs);
assert.equal(kingNext.pairs.every((p) => kingWinners.includes(p.a) || kingWinners.includes(p.b)), true);

for (const format of ["round", "knockout", "ladder", "king", "swiss", "skills", "teams"]) {
  const result = core.initialPairs(format, six);
  assert.ok(Array.isArray(result.pairs), format + " returns a fixture list");
  assertDistinctPairs(result.pairs);
}

console.log("Tournament core checks passed for round robin, knockout, dynamic ladder, king of the court, Swiss, skills, and team formats.");
