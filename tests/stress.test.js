"use strict";

const assert = require("node:assert/strict");
const core = require("../core.js");

function roster(size) {
  return Array.from({ length: size }, (_, index) => "P" + index);
}

function assertRound(pairs, players, label) {
  const allowed = new Set(players);
  const used = new Set();
  const pairKeys = new Set();
  for (const pair of pairs) {
    assert.ok(allowed.has(pair.a) && allowed.has(pair.b), label + ": pair uses a known player");
    assert.notEqual(pair.a, pair.b, label + ": no self matches");
    assert.equal(used.has(pair.a), false, label + ": a player appears once per round");
    assert.equal(used.has(pair.b), false, label + ": a player appears once per round");
    used.add(pair.a);
    used.add(pair.b);
    const key = core.pairKey(pair.a, pair.b);
    assert.equal(pairKeys.has(key), false, label + ": no repeated pair in a round");
    pairKeys.add(key);
  }
  return used;
}

for (let size = 2; size <= 80; size++) {
  const players = roster(size);
  const rounds = core.roundRobinRounds(players);
  const expectedRounds = size % 2 ? size : size - 1;
  const expectedMatches = size * (size - 1) / 2;
  const allPairs = new Set();
  assert.equal(rounds.length, expectedRounds, "round robin round count for " + size);
  for (const [index, pairs] of rounds.entries()) {
    assertRound(pairs, players, "round robin " + size + "/" + (index + 1));
    for (const pair of pairs) {
      const key = core.pairKey(pair.a, pair.b);
      assert.equal(allPairs.has(key), false, "round robin does not rematch across rounds");
      allPairs.add(key);
    }
    assert.equal(pairs.length, Math.floor(size / 2));
  }
  assert.equal(allPairs.size, expectedMatches, "round robin covers every pair for " + size);
}

for (let size = 2; size <= 64; size++) {
  const players = roster(size);
  const first = core.knockoutStart(players);
  let pairs = first.pairs;
  let byes = first.byes;
  let round = 1;
  let matches = [];
  let completed = false;
  while (!completed) {
    const used = assertRound(pairs, players, "knockout " + size + "/" + round);
    for (const id of byes) assert.equal(used.has(id), false, "bye player is not also scheduled");
    const current = pairs.map((pair, index) => ({
      ...pair,
      id: matches.length + index + 1,
      round,
      status: "done",
      sa: 1,
      sb: 0
    }));
    matches = matches.concat(current);
    const next = core.nextPairs("knockout", players, {
      round,
      matches,
      bracketAdvancers: byes
    });
    completed = !!next.done;
    if (!completed) {
      pairs = next.pairs;
      byes = next.byes;
      round = next.round;
      assert.ok(round <= Math.ceil(Math.log2(size)) + 1, "knockout terminates");
    }
  }
  assert.equal(matches.length, size - 1, "knockout has N-1 matches for " + size);
}

for (let size = 2; size <= 48; size++) {
  const players = roster(size);
  let matches = [];
  let records = Object.fromEntries(players.map((player) => [player, { wins: 0, points: 0 }]));
  let next = core.initialPairs("swiss", players);
  for (let round = 1; round <= 8; round++) {
    const used = assertRound(next.pairs, players, "Swiss " + size + "/" + round);
    const expectedBye = size % 2 ? 1 : 0;
    assert.equal(size - used.size, expectedBye, "Swiss participants or bye for " + size);
    const current = next.pairs.map((pair, index) => ({
      ...pair,
      id: matches.length + index + 1,
      round,
      status: "done",
      sa: (round + index) % 2 ? 5 : 2,
      sb: (round + index) % 2 ? 2 : 5
    }));
    matches = matches.concat(current);
    records = Object.fromEntries(players.map((player) => [player, { wins: 0, points: 0 }]));
    for (const match of matches) {
      const winner = match.sa > match.sb ? match.a : match.b;
      records[winner].wins++;
      records[winner].points += Math.max(match.sa, match.sb);
    }
    next = core.nextPairs("swiss", players, { round, matches, records });
  }
}

for (let size = 2; size <= 32; size++) {
  const players = roster(size);
  let result = core.initialPairs("king", players);
  let matches = [];
  for (let round = 1; round <= 20; round++) {
    assertRound(result.pairs, players, "king of the court " + size + "/" + round);
    const current = result.pairs.map((pair, index) => ({
      ...pair,
      id: matches.length + index + 1,
      round,
      status: "done",
      sa: (round + index) % 2 ? 6 : 2,
      sb: (round + index) % 2 ? 2 : 6
    }));
    matches = matches.concat(current);
    result = core.nextPairs("king", players, { round, matches });
  }
}

for (let size = 2; size <= 64; size++) {
  const players = roster(size);
  for (let challenger = 1; challenger <= size; challenger++) {
    for (let defender = 1; defender <= size; defender++) {
      assert.equal(core.challengeAllowed(challenger, defender), challenger >= defender);
    }
  }
  let previous = 0;
  for (let gap = 0; gap <= 9; gap++) {
    const points = core.challengeSwing(gap);
    assert.ok(points >= previous && points >= 1 && points <= 5);
    previous = points;
  }
  assert.equal(core.challengeSwing(9), 5);
}

assert.deepEqual(core.leagueAward(3, 0), { a: 3, b: 0 });
assert.deepEqual(core.leagueAward(1, 1), { a: 1, b: 1 });
assert.deepEqual(core.leagueAward(0, 2), { a: 0, b: 3 });
assert.deepEqual(core.leagueAward(2, 2, { winPoints: 5, drawPoints: 2, lossPoints: 1 }), { a: 2, b: 2 });
assert.deepEqual(core.leagueAward(4, 1, { winPoints: 4, drawPoints: 2, lossPoints: 0 }), { a: 4, b: 0 });

for (const format of ["round", "knockout", "ladder", "king", "swiss", "skills", "teams"]) {
  for (let size = 2; size <= 80; size++) {
    const players = roster(size);
    const first = core.initialPairs(format, players);
    assertRound(first.pairs, players, format + " initial fixtures " + size);
    assert.equal(core.pairIsValid(first.pairs, 1, []), true, format + " pair validity " + size);
  }
}

for (let size = 2; size <= 80; size++) {
  const players = Array.from({ length: size }, (_, index) => index);
  for (const courts of [1, 2, 4, 8]) {
    const completedOffset = size > 3 ? 1 : 0;
    const fixtures = core.roundRobinRounds(players)[0].map((pair, index) => ({
      ...pair,
      status: index < completedOffset ? "done"
        : index < completedOffset + courts ? "live" : "ready",
      ref: index < completedOffset ? size - 1 : null,
      court: index % courts + 1
    }));
    const refs = core.roundReferees(fixtures, players, courts, size - 1);
    const active = fixtures.map((match, index) => ({ match, ref: refs[index] }))
      .filter(({ match }) => match.status === "live");
    const playing = new Set(active.flatMap(({ match }) => [match.a, match.b]));
    const assigned = active.map(({ ref }) => ref).filter((ref) => ref !== null);
    assert.equal(assigned.length, Math.min(active.length, players.length - playing.size),
      "every available non-player is used as a referee for " + size + " players / " + courts + " courts");
    assert.equal(new Set(assigned).size, assigned.length,
      "simultaneous referees are distinct for " + size + " players / " + courts + " courts");
    for (const ref of assigned) assert.equal(playing.has(ref), false,
      "a live player never referees for " + size + " players / " + courts + " courts");
  }
}

console.log("Stress checks passed: all seven formats, player fields N=2–80, round robin N=2–80, knockout N=2–64, Swiss N=2–48 × 8 rounds, king of the court N=2–32 × 20 rounds, and referee conflicts across 1/2/4/8 courts.");
