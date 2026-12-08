// Funzioni pure (senza DOM né rete), testabili con `npm test`.

/** Estrae il giocatore dal wrapper dell'API ({player:{...}} oppure oggetto diretto). */
export function unwrapPlayer(p) {
  return p && p.player ? p.player : p;
}

/**
 * Dato un oggetto partita di aoe4world e il proprio profile_id,
 * restituisce { me, allies, opponents } con oggetti giocatore "piatti".
 */
export function splitTeams(game, myProfileId) {
  const id = Number(myProfileId);
  const teams = (game?.teams ?? []).map((t) => (t ?? []).map(unwrapPlayer).filter(Boolean));
  const myTeamIdx = teams.findIndex((t) => t.some((p) => Number(p.profile_id) === id));
  if (myTeamIdx === -1) return { me: null, allies: [], opponents: teams.flat() };
  const me = teams[myTeamIdx].find((p) => Number(p.profile_id) === id);
  const allies = teams[myTeamIdx].filter((p) => p !== me);
  const opponents = teams.filter((_, i) => i !== myTeamIdx).flat();
  return { me, allies, opponents };
}

/** La partita è in corso? Usa il flag `ongoing` e, in mancanza, lo stato/assenza di risultato. */
export function isOngoing(game) {
  if (!game) return false;
  if (typeof game.ongoing === "boolean") return game.ongoing;
  if (game.state) return game.state === "ongoing";
  return false;
}

/**
 * Decide se mostrare (e portare in primo piano) la pagina matchup.
 * Ritorna "new-ongoing" la prima volta che vediamo una partita in corso,
 * "update" se la partita è cambiata ma non è nuova in corso, null se nulla di nuovo.
 */
export function classifyGame(game, lastSeen) {
  if (!game) return null;
  const ongoing = isOngoing(game);
  if (!lastSeen || lastSeen.gameId !== game.game_id) return ongoing ? "new-ongoing" : "update";
  if (ongoing && !lastSeen.ongoing) return "new-ongoing";
  if (!ongoing && lastSeen.ongoing) return "update";
  return null;
}

/**
 * Statistiche di un giocatore dalle sue partite recenti:
 * civiltà più giocate con winrate, forma recente e durata media.
 */
export function summarizeGames(games, profileId) {
  const id = Number(profileId);
  const byCiv = new Map();
  const results = [];
  for (const g of games ?? []) {
    const { me } = splitTeams(g, id);
    if (!me || !me.civilization) continue;
    const s = byCiv.get(me.civilization) ?? { civilization: me.civilization, games: 0, wins: 0 };
    s.games++;
    if (me.result === "win") s.wins++;
    byCiv.set(me.civilization, s);
    if (me.result === "win" || me.result === "loss") results.push(me.result);
  }
  const total = [...byCiv.values()].reduce((a, s) => a + s.games, 0);
  const civs = [...byCiv.values()]
    .map((s) => ({ ...s, pickRate: total ? (s.games / total) * 100 : 0, winRate: s.games ? (s.wins / s.games) * 100 : 0 }))
    .sort((a, b) => b.games - a.games);
  const wins = results.filter((r) => r === "win").length;
  return {
    total,
    winRate: results.length ? (wins / results.length) * 100 : null,
    civs,
    form: results.slice(0, 10), // le API restituiscono le partite dalla più recente
  };
}

/** Winrate globale della matchup dalle statistiche aoe4world (stats/rm_solo/matchups). */
export function findMatchupStat(stats, mine, theirs) {
  const row = (stats?.data ?? []).find((r) => r.civilization === mine && r.other_civilization === theirs);
  return row ? { winRate: row.win_rate, games: row.games_count, medianDuration: row.duration_median } : null;
}

/** Modalità classificata del giocatore (preferisce rm_solo). */
export function pickMode(profile, leaderboard) {
  const modes = profile?.modes ?? {};
  const order = [leaderboard, "rm_solo", "rm_1v1", "qm_1v1", "rm_team"].filter(Boolean);
  for (const k of order) if (modes[k] && modes[k].games_count) return { key: k, ...modes[k] };
  return null;
}

export function fmtDuration(sec) {
  if (!sec && sec !== 0) return "?";
  const m = Math.floor(sec / 60), s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
