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

// ---------- Età, momento migliore, villici ----------

/** Secondi trascorsi dall'inizio della partita (started_at ISO). */
export function elapsedSeconds(game, now = Date.now()) {
  const t = Date.parse(game?.started_at ?? "");
  return Number.isFinite(t) ? Math.max(0, (now - t) / 1000) : 0;
}

/** Età stimata dati i tempi tipici di age up della civ. */
export function estimateAge(ageTimes, elapsed) {
  let age = 1;
  for (const a of [2, 3, 4]) if (ageTimes?.[a] != null && elapsed >= ageTimes[a]) age = a;
  return age;
}

/**
 * Età in cui conviene affrontare l'avversario: dove il tuo vantaggio di forza è massimo.
 * Ritorna { age, diff, byAge } ; a parità vince l'età più bassa (prima colpisci, meglio è).
 */
export function bestAgeToFight(myPower, theirPower) {
  const byAge = {};
  let best = { age: 2, diff: -Infinity };
  for (const a of [1, 2, 3, 4]) {
    const d = (myPower?.[a] ?? 3) - (theirPower?.[a] ?? 3);
    byAge[a] = d;
    if (a > 1 && d > best.diff) best = { age: a, diff: d };
  }
  return { ...best, byAge };
}

/** Villici stimati dal tempo di gioco (1 TC continuo, un villico ogni ~22 s). */
export function estimateVillagers(elapsed) {
  return Math.min(100, Math.round(6 + elapsed / 22));
}

export const RES = ["food", "wood", "gold", "stone"];
// Raccolta media per villico al minuto (stime con i miglioramenti tipici dell'età).
export const BASE_RATES = { food: 40, wood: 45, gold: 45, stone: 45 };

/**
 * Domanda di risorse al minuto per sostenere il piano dell'età
 * (villici dai TC + esercito in continuo + extra), meno l'oro dei pellegrini.
 */
export function resourceDemand(plan, unitCosts, schoolRate = 72) {
  const d = { food: 0, wood: 0, gold: 0, stone: 0 };
  d.food += (plan?.tcs ?? 0) * 50 * (60 / 20);
  const freeUnits = [];
  for (const item of plan?.army ?? []) {
    const u = unitCosts?.[item.unit];
    if (!u) continue;
    if (item.free) {
      const total = u.food + u.wood + u.gold + u.stone || 1;
      freeUnits.push({ unit: item.unit, name: u.name, perMin: (item.buildings * schoolRate) / total });
      continue;
    }
    const perMin = (item.buildings * 60) / (u.time || 20);
    for (const r of RES) d[r] += perMin * (u[r] ?? 0);
  }
  for (const r of RES) d[r] += plan?.extra?.[r] ?? 0;
  d.gold = Math.max(0, d.gold - (plan?.pilgrimGold ?? 0));
  return { demand: d, freeUnits };
}

/**
 * Ripartisce `villagers` sulle risorse in proporzione a domanda/raccolta.
 * Ritorna { split: {food,...}, needed } dove needed = villici necessari per sostenere il piano.
 */
export function villagerSplit(demand, villagers, age = 2, rates = BASE_RATES) {
  const mult = 1 + 0.1 * (age - 1);
  const need = {};
  let total = 0;
  for (const r of RES) { need[r] = demand[r] / (rates[r] * mult); total += need[r]; }
  const split = { food: 0, wood: 0, gold: 0, stone: 0 };
  if (total <= 0 || villagers <= 0) return { split, needed: 0 };
  const raw = RES.map((r) => ({ r, v: (need[r] / total) * villagers }));
  let assigned = 0;
  for (const x of raw) { split[x.r] = Math.floor(x.v); assigned += split[x.r]; }
  raw.sort((a, b) => (b.v % 1) - (a.v % 1));
  for (let i = 0; assigned < villagers; i++, assigned++) split[raw[i % raw.length].r]++;
  return { split, needed: Math.round(total) };
}

/**
 * Piano completo per l'età: dati i villici che hai, quanti edifici di produzione
 * puoi tenere attivi con il mix di esercito consigliato e come dividere i villici.
 * Ritorna { split, production: [{unit, name, buildings}], freeUnits, baseVillagers, scale }.
 */
export function planVillagers(plan, unitCosts, villagers, age = 2, rates = BASE_RATES) {
  const mult = 1 + 0.1 * (age - 1);
  const vNeed = (d) => Object.fromEntries(RES.map((r) => [r, Math.max(0, d[r]) / (rates[r] * mult)]));
  const sum = (o) => RES.reduce((a, r) => a + o[r], 0);

  // Base: villici dai TC + extra, meno l'oro dei pellegrini.
  const base = resourceDemand({ tcs: plan?.tcs, extra: plan?.extra, pilgrimGold: plan?.pilgrimGold, army: [] }, unitCosts).demand;
  const paidArmy = (plan?.army ?? []).filter((a) => !a.free && unitCosts?.[a.unit]);
  const army = resourceDemand({ army: paidArmy }, unitCosts).demand;
  const { freeUnits } = resourceDemand({ army: (plan?.army ?? []).filter((a) => a.free) }, unitCosts);

  const baseV = vNeed(base), armyV = vNeed(army);
  const armyTotal = sum(armyV);
  const scale = armyTotal > 0 ? Math.max(0, (villagers - sum(baseV)) / armyTotal) : 0;
  const weights = Object.fromEntries(RES.map((r) => [r, baseV[r] + scale * armyV[r]]));
  const { split } = villagerSplit(Object.fromEntries(RES.map((r) => [r, weights[r] * rates[r] * mult])), villagers, age, rates);
  const production = paidArmy.map((a) => ({ unit: a.unit, name: unitCosts[a.unit].name, buildings: scale > 0 ? Math.max(1, Math.round(a.buildings * scale)) : 0 }));
  return { split, production, freeUnits, baseVillagers: Math.round(sum(baseV)), scale };
}
