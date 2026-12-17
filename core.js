(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TournamentCore = api;
})(globalThis, function () {
  "use strict";

  function pairKey(a, b) {
    return String(a) < String(b) ? String(a) + "|" + String(b) : String(b) + "|" + String(a);
  }

  function hasPair(matches, a, b, round) {
    return (matches || []).some(function (match) {
      return (round === undefined || match.round === round) &&
        pairKey(match.a, match.b) === pairKey(a, b);
    });
  }

  function balancedPairs(players) {
    var pairs = [];
    for (var i = 0; i + 1 < players.length; i += 2) pairs.push({ a: players[i], b: players[i + 1] });
    return { pairs: pairs, byes: players.length % 2 ? [players[players.length - 1]] : [] };
  }

  function roundRobinRounds(players) {
    if (!Array.isArray(players) || players.length < 2) return [];
    var ring = players.slice();
    if (ring.length % 2) ring.push(null);
    var count = ring.length;
    var rounds = [];
    for (var round = 0; round < count - 1; round++) {
      var pairs = [];
      for (var i = 0; i < count / 2; i++) {
        var a = ring[i];
        var b = ring[count - 1 - i];
        if (a !== null && b !== null) pairs.push({ a: a, b: b });
      }
      rounds.push(pairs);
      ring = [ring[0], ring[count - 1]].concat(ring.slice(1, count - 1));
    }
    return rounds;
  }

  function knockoutStart(players) {
    if (!Array.isArray(players) || players.length < 2) return { pairs: [], byes: players || [] };
    var size = 1;
    while (size < players.length) size *= 2;
    var byeCount = size - players.length;
    var byes = players.slice(0, byeCount);
    var playing = players.slice(byeCount);
    return Object.assign(balancedPairs(playing), { byes: byes });
  }

  function recordValue(records, id, key) {
    var record = records && (records[id] || records[String(id)]);
    return record && Number(record[key]) || 0;
  }

  function swissPairs(players, records, matches, round) {
    var remaining = players.slice().sort(function (a, b) {
      return recordValue(records, b, "wins") - recordValue(records, a, "wins") ||
        recordValue(records, b, "points") - recordValue(records, a, "points") ||
        String(a).localeCompare(String(b));
    });
    var pairs = [];
    var byes = [];
    while (remaining.length > 1) {
      var a = remaining.shift();
      var candidates = remaining.map(function (id, index) {
        return { id: id, index: index, repeated: hasPair(matches, a, id), distance: Math.abs(
          recordValue(records, a, "wins") - recordValue(records, id, "wins")
        ) };
      });
      candidates.sort(function (x, y) {
        return Number(x.repeated) - Number(y.repeated) ||
          x.distance - y.distance || x.index - y.index;
      });
      var chosen = candidates[0];
      if (!chosen) break;
      remaining.splice(chosen.index, 1);
      pairs.push({ a: a, b: chosen.id });
    }
    if (remaining.length) byes.push(remaining[0]);
    return { pairs: pairs, byes: byes, round: round };
  }

  function kingPairs(winners, waiting, matches, round) {
    var activeWinners = Array.from(new Set(winners || []));
    var pool = Array.from(new Set(waiting || [])).filter(function (id) { return activeWinners.indexOf(id) < 0; });
    var pairs = [];
    activeWinners.forEach(function (winner) {
      if (!pool.length) return;
      var index = pool.findIndex(function (opponent) { return !hasPair(matches, winner, opponent); });
      if (index < 0) index = 0;
      pairs.push({ a: winner, b: pool.splice(index, 1)[0] });
    });
    var rest = balancedPairs(pool);
    pairs = pairs.concat(rest.pairs);
    return { pairs: pairs, byes: rest.byes, round: round };
  }

  function roundReferees(matches, participantIds, courtCount, preferredIndex) {
    var list=Array.isArray(matches)?matches:[];
    var players=(Array.isArray(participantIds)?participantIds:[]).map(Number).filter(Number.isFinite);
    var courts=Math.max(1,Math.floor(Number(courtCount)||1));
    var assignments=new Array(list.length).fill(null);
    function assignWave(entries) {
      if (!entries.length) return;
      var playing=new Set();
      entries.forEach(function (entry) {
        playing.add(Number(entry.match.a));playing.add(Number(entry.match.b));
      });
      var used=new Set();
      entries.forEach(function (entry,offset) {
        var candidates=players.filter(function (id) {return !playing.has(id)&&!used.has(id);});
        var preferred=preferredIndex==null?null:Number(preferredIndex);
        var referee=preferred!=null&&candidates.indexOf(preferred)>=0?preferred
          :candidates.length?candidates[(entry.index+offset)%candidates.length]:null;
        assignments[entry.index]=referee;
        if (referee!=null) used.add(referee);
      });
    }
    var entries=list.map(function (match,index) {return {match:match,index:index};});
    var live=entries.filter(function (entry) {return entry.match&&entry.match.status==="live";});
    assignWave(live);
    var ready=entries.filter(function (entry) {return entry.match&&entry.match.status==="ready";});
    for (var start=0;start<ready.length;start+=courts) assignWave(ready.slice(start,start+courts));
    entries.forEach(function (entry) {
      if (entry.match&&(entry.match.status==="done"||entry.match.status==="locked")&&entry.match.ref!=null) {
        assignments[entry.index]=Number(entry.match.ref);
      }
    });
    return assignments;
  }

  function initialPairs(format, players) {
    if (format === "ladder") return { pairs: [], byes: [] };
    if (format === "round" || format === "teams") return {
      pairs: (roundRobinRounds(players)[0] || []),
      byes: players.length % 2 ? [players[players.length - 1]] : []
    };
    if (format === "knockout") return knockoutStart(players);
    return balancedPairs(players);
  }

  function nextPairs(format, players, options) {
    options = options || {};
    var matches = options.matches || [];
    var round = Number(options.round) || 1;
    if (format === "ladder") return { pairs: [], byes: [], round: round + 1 };
    if (format === "round" || format === "teams") {
      var scheduled = roundRobinRounds(players);
      var nextRound = scheduled[round] || [];
      return { pairs: nextRound, byes: [], round: round + 1, done: !nextRound.length };
    }
    if (format === "knockout") {
      var current = matches.filter(function (m) { return m.round === round && m.status === "done"; });
      var advancers = (options.bracketAdvancers || []).slice();
      current.forEach(function (match) {
        var aScore = Number(match.sa) || 0;
        var bScore = Number(match.sb) || 0;
        if (aScore !== bScore) advancers.push(aScore > bScore ? match.a : match.b);
      });
      advancers = Array.from(new Set(advancers));
      if (advancers.length <= 1) return { pairs: [], byes: advancers, round: round + 1, done: true };
      var result = balancedPairs(advancers);
      return { pairs: result.pairs, byes: result.byes, round: round + 1, done: false };
    }
    if (format === "swiss") return swissPairs(players, options.records || {}, matches, round + 1);
    if (format === "king") {
      var last = matches.filter(function (m) { return m.round === round && m.status === "done"; });
      var winners = [];
      var waiting = players.filter(function (id) {
        return !last.some(function (m) { return m.a === id || m.b === id; });
      });
      last.forEach(function (match) {
        if (Number(match.sa) > Number(match.sb)) {
          winners.push(match.a);
          waiting.push(match.b);
        } else if (Number(match.sb) > Number(match.sa)) {
          winners.push(match.b);
          waiting.push(match.a);
        }
      });
      return kingPairs(winners, waiting, matches, round + 1);
    }
    return balancedPairs(players);
  }

  function challengeAllowed(challengerRank, defenderRank) {
    return Number.isFinite(challengerRank) && Number.isFinite(defenderRank) &&
      challengerRank >= defenderRank;
  }

  function challengeSwing(rankGap, settings) {
    settings = settings || {};
    var favorite = Math.max(1, Number(settings.favoriteWinPoints) || 1);
    var upset = Math.max(favorite, Number(settings.underdogWinPoints) || 5);
    var maxGap = Math.max(1, Number(settings.maxRankGap) || 9);
    var ratio = Math.max(0, Math.min(1, Number(rankGap) / maxGap));
    return Math.round(favorite + (upset - favorite) * ratio);
  }

  function leagueAward(scoreA, scoreB, settings) {
    settings = settings || {};
    var win = Number.isFinite(Number(settings.winPoints)) ? Math.max(0, Number(settings.winPoints)) : 3;
    var draw = Number.isFinite(Number(settings.drawPoints)) ? Math.max(0, Number(settings.drawPoints)) : 1;
    var loss = Number.isFinite(Number(settings.lossPoints)) ? Math.max(0, Number(settings.lossPoints)) : 0;
    if (Number(scoreA) === Number(scoreB)) return { a: draw, b: draw };
    return Number(scoreA) > Number(scoreB) ? { a: win, b: loss } : { a: loss, b: win };
  }

  function pairIsValid(pairs, round, existing) {
    var seen = new Set();
    for (var i = 0; i < pairs.length; i++) {
      var pair = pairs[i];
      if (pair.a === pair.b) return false;
      var key = pairKey(pair.a, pair.b);
      if (seen.has(key) || hasPair(existing, pair.a, pair.b, round)) return false;
      seen.add(key);
    }
    return true;
  }

  return {
    pairKey: pairKey,
    hasPair: hasPair,
    balancedPairs: balancedPairs,
    roundRobinRounds: roundRobinRounds,
    knockoutStart: knockoutStart,
    swissPairs: swissPairs,
    kingPairs: kingPairs,
    roundReferees: roundReferees,
    initialPairs: initialPairs,
    nextPairs: nextPairs,
    challengeAllowed: challengeAllowed,
    challengeSwing: challengeSwing,
    leagueAward: leagueAward,
    pairIsValid: pairIsValid
  };
});
