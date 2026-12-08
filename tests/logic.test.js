import { test } from "node:test";
import assert from "node:assert/strict";
import { splitTeams, classifyGame, summarizeGames, findMatchupStat, isOngoing } from "../src/logic.js";
import { CIVS } from "../src/data/civs.js";

const p = (id, civ, result) => ({ player: { profile_id: id, name: `p${id}`, civilization: civ, result } });
const game = (gid, teams, extra = {}) => ({ game_id: gid, teams, ...extra });

test("splitTeams trova me e avversario (formato con wrapper player)", () => {
  const g = game(1, [[p(10, "french", "loss")], [p(20, "knights_templar", "win")]]);
  const { me, opponents } = splitTeams(g, "20");
  assert.equal(me.civilization, "knights_templar");
  assert.equal(opponents[0].civilization, "french");
});

test("splitTeams accetta anche giocatori senza wrapper", () => {
  const g = game(1, [[{ profile_id: 1, civilization: "mongols" }], [{ profile_id: 2, civilization: "ottomans" }]]);
  assert.equal(splitTeams(g, 1).opponents[0].civilization, "ottomans");
});

test("classifyGame rileva una nuova partita in corso una sola volta", () => {
  const g = game(5, [], { ongoing: true });
  assert.equal(classifyGame(g, null), "new-ongoing");
  assert.equal(classifyGame(g, { gameId: 5, ongoing: true }), null);
  assert.equal(classifyGame({ ...g, ongoing: false }, { gameId: 5, ongoing: true }), "update");
  assert.equal(classifyGame(game(6, [], { ongoing: false }), { gameId: 5, ongoing: false }), "update");
});

test("isOngoing usa state come ripiego", () => {
  assert.equal(isOngoing({ state: "ongoing" }), true);
  assert.equal(isOngoing({ state: "finished" }), false);
});

test("summarizeGames calcola civ preferite e winrate", () => {
  const games = [
    game(1, [[p(7, "english", "win")], [p(9, "french", "loss")]]),
    game(2, [[p(7, "english", "loss")], [p(9, "rus", "win")]]),
    game(3, [[p(7, "mongols", "win")], [p(9, "rus", "loss")]]),
  ];
  const s = summarizeGames(games, 7);
  assert.equal(s.total, 3);
  assert.equal(s.civs[0].civilization, "english");
  assert.equal(Math.round(s.civs[0].pickRate), 67);
  assert.equal(Math.round(s.winRate), 67);
  assert.deepEqual(s.form, ["win", "loss", "win"]);
});

test("findMatchupStat", () => {
  const stats = { data: [{ civilization: "knights_templar", other_civilization: "french", win_rate: 52.1, games_count: 900, duration_median: 1500 }] };
  assert.equal(findMatchupStat(stats, "knights_templar", "french").winRate, 52.1);
  assert.equal(findMatchupStat(stats, "french", "knights_templar"), null);
});

test("ogni civ completa ha contenuti per tutte le età", () => {
  for (const [id, c] of Object.entries(CIVS)) {
    if (c.status !== "completo") continue;
    assert.ok(c.mine[1].buildOrder?.length, `${id} build order`);
    for (const a of [1, 2, 3, 4]) { assert.ok(c.mine[a], `${id} mine ${a}`); assert.ok(c.vs[a], `${id} vs ${a}`); assert.ok(c.power[a], `${id} power ${a}`); }
  }
});

import { estimateAge, bestAgeToFight, resourceDemand, villagerSplit, elapsedSeconds } from "../src/logic.js";
import { UNITS } from "../src/data/units.js";

test("estimateAge segue i tempi tipici", () => {
  const t = { 2: 270, 3: 750, 4: 1380 };
  assert.equal(estimateAge(t, 100), 1);
  assert.equal(estimateAge(t, 300), 2);
  assert.equal(estimateAge(t, 2000), 4);
});

test("elapsedSeconds", () => {
  assert.equal(elapsedSeconds({ started_at: "2026-01-01T00:00:00Z" }, Date.parse("2026-01-01T00:05:00Z")), 300);
});

test("bestAgeToFight sceglie il vantaggio massimo", () => {
  const r = bestAgeToFight({ 1: 2, 2: 4, 3: 4, 4: 2 }, { 1: 2, 2: 3, 3: 5, 4: 4 });
  assert.equal(r.age, 2);
  assert.equal(r.byAge[3], -1);
});

test("villagerSplit usa tutti i villici e segue la domanda", () => {
  const { demand } = resourceDemand({ tcs: 1, army: [{ unit: "chevalier-confrere", buildings: 1 }], extra: { wood: 120 }, pilgrimGold: 60 }, UNITS.knights_templar);
  const { split, needed } = villagerSplit(demand, 30, 2);
  assert.equal(split.food + split.wood + split.gold + split.stone, 30);
  assert.ok(split.food > split.gold, "più cibo che oro");
  assert.ok(needed > 0);
});

test("le unità gratis non consumano risorse", () => {
  const { demand, freeUnits } = resourceDemand({ army: [{ unit: "spearman", buildings: 2, free: true }] }, UNITS.ottomans);
  assert.equal(demand.food, 0);
  assert.equal(freeUnits.length, 1);
});

test("tutte le unità citate nei piani esistono nei costi", async () => {
  const { CIVS } = await import("../src/data/civs.js");
  const { MATCHUPS } = await import("../src/data/matchups.js");
  for (const civId of ["knights_templar", "ottomans"]) {
    for (const p of Object.values(CIVS[civId].mine)) for (const a of p.army ?? []) assert.ok(UNITS[civId][a.unit], `${civId}: ${a.unit}`);
  }
  for (const [k, m] of Object.entries(MATCHUPS)) {
    const civId = k.split("__")[0];
    for (const p of Object.values(m.ages ?? {})) for (const a of p.army ?? []) assert.ok(UNITS[civId][a.unit], `${k}: ${a.unit}`);
  }
});

test("ogni unità dei piani ha un nome italiano", async () => {
  const { UNIT_INFO } = await import("../src/data/unit-names.js");
  const { CIVS } = await import("../src/data/civs.js");
  const { MATCHUPS } = await import("../src/data/matchups.js");
  const plans = [...["knights_templar", "ottomans"].flatMap((c) => Object.values(CIVS[c].mine)), ...Object.values(MATCHUPS).flatMap((m) => Object.values(m.ages ?? {}))];
  for (const p of plans) for (const a of p.army ?? []) assert.ok(UNIT_INFO[a.unit], a.unit);
});
