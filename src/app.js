import { api, bringToFront, setAlwaysOnTop } from "./api.js";
import { CIVS, AGE_NAMES, civName } from "./data/civs.js";
import { MATCHUPS, matchupKey } from "./data/matchups.js";
import { splitTeams, isOngoing, classifyGame, summarizeGames, findMatchupStat, pickMode, fmtDuration } from "./logic.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (v) => (v == null ? "–" : `${Math.round(v)}%`);

const settings = {
  get profileId() { return localStorage.getItem("profileId"); },
  get profileName() { return localStorage.getItem("profileName"); },
  setProfile(id, name) { localStorage.setItem("profileId", id); localStorage.setItem("profileName", name); },
  get interval() { return Number(localStorage.getItem("interval") || 20); },
  set interval(v) { localStorage.setItem("interval", v); },
  get focus() { return localStorage.getItem("focus") !== "0"; },
  set focus(v) { localStorage.setItem("focus", v ? "1" : "0"); },
  get onTop() { return localStorage.getItem("onTop") === "1"; },
  set onTop(v) { localStorage.setItem("onTop", v ? "1" : "0"); },
};

let lastSeen = null; // { gameId, ongoing }
let timer = null;
let matchupStatsCache = null;
const opponentCache = new Map();

function setStatus(kind, text) {
  $("status-dot").className = `dot ${kind}`;
  $("status-text").textContent = text;
}

// ---------- Polling partita ----------
async function poll() {
  const id = settings.profileId;
  if (!id) { setStatus("idle", "Configura il tuo profilo"); return; }
  try {
    const game = await api.lastGame(id);
    if (!game) { setStatus("waiting", "Nessuna partita trovata"); return; }
    const ongoing = isOngoing(game);
    const kind = classifyGame(game, lastSeen);
    lastSeen = { gameId: game.game_id, ongoing };
    setStatus(ongoing ? "live" : "waiting", ongoing ? `Partita in corso · ${game.map ?? ""}` : "In attesa di una partita…");
    if (kind) {
      await renderFromGame(game, id);
      if (kind === "new-ongoing" && settings.focus) await bringToFront(settings.onTop);
    }
  } catch (e) {
    setStatus("error", `Errore: ${e.message ?? e}`);
  }
}

function startPolling() {
  clearInterval(timer);
  poll();
  timer = setInterval(poll, settings.interval * 1000);
}

// ---------- Rendering ----------
async function renderFromGame(game, myId) {
  const { me, opponents } = splitTeams(game, myId);
  const opp = opponents[0];
  if (!me || !opp) { $("view").innerHTML = `<div class="empty">Partita trovata ma non riesco a capire le squadre.</div>`; return; }
  const leaderboard = game.leaderboard || game.kind || "rm_solo";
  renderMatchup(me.civilization, opp.civilization, { game, me, opp, opponents, leaderboard });
  loadOpponentStats(opp, leaderboard);
  loadMatchupStat(me.civilization, opp.civilization);
}

function list(items) {
  return items?.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : `<p class="muted">Nessun contenuto ancora.</p>`;
}

function renderMatchup(mineId, theirsId, ctx = {}) {
  const mine = CIVS[mineId] ?? { name: civName(mineId), status: "vuoto" };
  const theirs = CIVS[theirsId] ?? { name: civName(theirsId), status: "vuoto" };
  const mu = MATCHUPS[matchupKey(mineId, theirsId)];
  const { game, me, opp, opponents = [] } = ctx;
  const statusBadge = (c) => (c.status === "completo" ? "" : `<span class="badge warn">${c.status === "bozza" ? "bozza" : "contenuti da aggiungere"}</span>`);

  const ages = mine.ages
    ? `<div class="ages">${[2, 3, 4].map((a) => {
        const x = mine.ages[a]; if (!x) return "";
        const override = mu?.commanderies?.[a];
        return `<div class="age"><div class="label">${AGE_NAMES[a]}</div>
          <div class="pick">${esc(override ?? x.pick)}</div>
          ${override ? `<div class="alt">Standard: ${esc(x.pick)}</div>` : x.alt ? `<div class="alt">Alternative: ${esc(x.alt)}</div>` : ""}
          ${x.why ? `<div class="why">${esc(x.why)}</div>` : ""}</div>`;
      }).join("")}</div>`
    : `<p class="muted">Nessun contenuto ancora.</p>`;

  const units = mine.units
    ? `<ul>${[1, 2, 3, 4].filter((a) => mine.units[a]).map((a) => `<li><strong>${AGE_NAMES[a]}:</strong> ${esc(mine.units[a].join(", "))}</li>`).join("")}</ul>`
    : `<p class="muted">Nessun contenuto ancora.</p>`;

  const bo = mine.buildOrder
    ? `<div class="muted small">${esc(mine.buildOrder.name)} · indicativo, adatta alla patch</div>
       <ul class="steps">${mine.buildOrder.steps.map((s) => `<li><span class="at">${esc(s.at)}</span><span>${esc(s.text)}</span></li>`).join("")}</ul>`
    : `<p class="muted">Nessun build order ancora.</p>`;

  $("view").innerHTML = `
    <div class="vs">
      <div class="side mine"><div class="civ">${esc(mine.name)}</div><div class="player">${esc(me?.name ?? "Tu")}${me?.rating ? ` · ${me.rating}` : ""}</div></div>
      <div class="mid">VS</div>
      <div class="side theirs"><div class="civ">${esc(theirs.name)}</div><div class="player">${esc(opp?.name ?? "Avversario")}${opp?.rating ? ` · ${opp.rating}` : ""}</div></div>
    </div>
    ${game ? `<div class="meta">${esc(game.map ?? "")} · ${esc(game.leaderboard ?? game.kind ?? "")}${opponents.length > 1 ? ` · altri avversari: ${esc(opponents.slice(1).map((o) => `${o.name} (${civName(o.civilization)})`).join(", "))}` : ""}</div>` : ""}
    <div class="meta" id="mu-stat"></div>

    ${mu?.notes?.length ? `<div class="card"><h3>Note su questa matchup</h3>${list(mu.notes)}</div>` : ""}
    <div class="card"><h3>Build order ${statusBadge(mine)}</h3>${bo}</div>
    <div class="card"><h3>Landmark / scelte per età</h3>${ages}</div>
    <div class="card"><h3>Unità per età</h3>${units}</div>
    <div class="card"><h3>Piano di gioco</h3>${list(mine.gamePlan)}</div>
    <div class="card"><h3>Da evitare</h3>${list(mine.avoid)}</div>
    <div class="card enemy"><h3>Cosa farà ${esc(theirs.name)} ${statusBadge(theirs)}</h3>${theirs.typicalPlan ? `<p>${esc(theirs.typicalPlan)}</p>` : `<p class="muted">Nessun contenuto ancora.</p>`}</div>
    <div class="card enemy"><h3>Come disturbare il suo piano</h3>${list(theirs.howToDisrupt)}</div>
    ${opp ? `<div class="card enemy" id="opp-card"><h3>Statistiche di ${esc(opp.name)}</h3><p class="muted">Caricamento…</p></div>` : ""}
    <div class="links">
      ${opp?.profile_id ? `<a href="https://aoe4world.com/players/${encodeURIComponent(opp.profile_id)}" target="_blank" rel="noreferrer">Profilo avversario su aoe4world</a> · ` : ""}
      <a href="https://aoe4guides.com/builds?civ=${encodeURIComponent(mineId)}" target="_blank" rel="noreferrer">Altri build order</a>
    </div>`;
  window.scrollTo(0, 0);
}

async function loadMatchupStat(mine, theirs) {
  try {
    if (!matchupStatsCache) matchupStatsCache = await api.matchupStats("rm_solo");
    const s = findMatchupStat(matchupStatsCache, mine, theirs);
    const el = $("mu-stat");
    if (el && s) el.textContent = `Winrate globale ${civName(mine)} vs ${civName(theirs)} (Ranked 1v1): ${s.winRate.toFixed(1)}% su ${s.games} partite · durata mediana ${fmtDuration(s.medianDuration)}`;
  } catch { /* statistica opzionale */ }
}

async function loadOpponentStats(opp, leaderboard) {
  const card = () => $("opp-card");
  try {
    const key = `${opp.profile_id}|${leaderboard}`;
    let data = opponentCache.get(key);
    if (!data) {
      const [profile, games] = await Promise.all([
        api.player(opp.profile_id),
        api.games(opp.profile_id, { leaderboard, limit: 50 }).catch(() => null),
      ]);
      data = { profile, summary: summarizeGames(games?.games ?? games ?? [], opp.profile_id) };
      opponentCache.set(key, data);
    }
    const mode = pickMode(data.profile, leaderboard);
    const s = data.summary;
    const top = s.civs.slice(0, 5);
    if (!card()) return;
    card().innerHTML = `
      <h3>Statistiche di ${esc(opp.name)} <span class="badge">${esc(mode?.key ?? leaderboard)}</span></h3>
      <div class="stats">
        <div class="stat"><div class="v">${esc(opp.rating ?? mode?.rating ?? "–")}</div><div class="k">Elo/rating</div></div>
        <div class="stat"><div class="v">${pct(mode?.win_rate ?? s.winRate)}</div><div class="k">Winrate</div></div>
        <div class="stat"><div class="v">${esc(mode?.games_count ?? s.total)}</div><div class="k">Partite</div></div>
      </div>
      ${mode?.rank_level ? `<p class="muted small">Rango: ${esc(mode.rank_level)}${mode.rank ? ` · #${esc(mode.rank)}` : ""}${mode.streak ? ` · serie ${esc(mode.streak)}` : ""}</p>` : ""}
      ${top.length ? `<div class="civbars"><div class="muted small">Civiltà preferite (ultime ${s.total} partite)</div>
        ${top.map((c) => `<div class="civbar"><span>${esc(civName(c.civilization))}</span><span class="muted">${Math.round(c.pickRate)}% · WR ${Math.round(c.winRate)}%</span>
          <div class="bar"><span style="width:${c.pickRate.toFixed(0)}%"></span></div></div>`).join("")}</div>` : ""}
      ${s.form.length ? `<div class="muted small" style="margin-top:8px">Forma recente</div><div class="form">${s.form.map((r) => `<span class="${r === "win" ? "w" : "l"}">${r === "win" ? "V" : "S"}</span>`).join("")}</div>` : ""}`;
  } catch (e) {
    if (card()) card().innerHTML = `<h3>Statistiche di ${esc(opp.name)}</h3><p class="muted">Non disponibili (${esc(e.message ?? e)}).</p>`;
  }
}

// ---------- Impostazioni ----------
function initSettings() {
  $("btn-settings").onclick = () => $("settings").classList.toggle("hidden");
  $("btn-refresh").onclick = () => { lastSeen = null; poll(); };
  $("current-profile").textContent = settings.profileId ? `${settings.profileName} (${settings.profileId})` : "nessuno";

  const doSearch = async () => {
    const qv = $("search-input").value.trim();
    const ul = $("search-results");
    if (/^\d+$/.test(qv)) {
      const p = await api.player(qv).catch(() => null);
      ul.innerHTML = p ? `<li data-id="${esc(p.profile_id)}" data-name="${esc(p.name)}"><span>${esc(p.name)}</span><span class="muted">${esc(p.profile_id)}</span></li>` : `<li class="muted">Profilo non trovato</li>`;
      return;
    }
    if (qv.length < 3) { ul.innerHTML = `<li class="muted">Scrivi almeno 3 caratteri</li>`; return; }
    ul.innerHTML = `<li class="muted">Cerco…</li>`;
    try {
      const res = await api.searchPlayers(qv);
      const players = res?.players ?? [];
      ul.innerHTML = players.length
        ? players.slice(0, 20).map((p) => {
            const m = pickMode(p);
            return `<li data-id="${esc(p.profile_id)}" data-name="${esc(p.name)}"><span>${esc(p.name)}</span><span class="muted">${m?.rating ? `${esc(m.rating)} · ` : ""}${esc(p.profile_id)}</span></li>`;
          }).join("")
        : `<li class="muted">Nessun giocatore trovato. Prova il nome esatto in gioco o incolla il profile ID dall'URL di aoe4world.</li>`;
    } catch (e) {
      ul.innerHTML = `<li class="muted">Errore: ${esc(e.message ?? e)}</li>`;
    }
  };
  $("search-btn").onclick = doSearch;
  $("search-input").onkeydown = (e) => { if (e.key === "Enter") doSearch(); };
  $("search-results").onclick = (e) => {
    const li = e.target.closest("li[data-id]"); if (!li) return;
    settings.setProfile(li.dataset.id, li.dataset.name);
    $("current-profile").textContent = `${li.dataset.name} (${li.dataset.id})`;
    $("settings").classList.add("hidden");
    lastSeen = null; startPolling();
  };

  $("poll-interval").value = String(settings.interval);
  $("poll-interval").onchange = (e) => { settings.interval = Number(e.target.value); startPolling(); };
  $("opt-focus").checked = settings.focus;
  $("opt-focus").onchange = (e) => { settings.focus = e.target.checked; };
  $("opt-ontop").checked = settings.onTop;
  $("opt-ontop").onchange = (e) => { settings.onTop = e.target.checked; setAlwaysOnTop(e.target.checked); };
  if (settings.onTop) setAlwaysOnTop(true);

  const opts = Object.entries(CIVS).sort((a, b) => a[1].name.localeCompare(b[1].name, "it"))
    .map(([id, c]) => `<option value="${id}">${esc(c.name)}${c.status === "vuoto" ? " (vuota)" : ""}</option>`).join("");
  $("preview-mine").innerHTML = opts; $("preview-theirs").innerHTML = opts;
  $("preview-mine").value = "knights_templar"; $("preview-theirs").value = "french";
  $("preview-btn").onclick = () => {
    const a = $("preview-mine").value, b = $("preview-theirs").value;
    renderMatchup(a, b); loadMatchupStat(a, b);
    $("settings").classList.add("hidden");
  };

  if (!settings.profileId) $("settings").classList.remove("hidden");
}

initSettings();
startPolling();
