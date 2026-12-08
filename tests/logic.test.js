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

test("ogni civ completa ha tutte le sezioni", () => {
  for (const [id, c] of Object.entries(CIVS)) {
    if (c.status !== "completo") continue;
    for (const k of ["buildOrder", "ages", "units", "gamePlan", "avoid", "typicalPlan", "howToDisrupt"]) assert.ok(c[k], `${id} manca ${k}`);
  }
});
