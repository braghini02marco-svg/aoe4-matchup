import { api, bringToFront, setAlwaysOnTop } from "./api.js";
import { CIVS, AGE_NAMES, AGE_SHORT, GENERIC, GENERIC_VS, civ, civName } from "./data/civs.js";
import { MATCHUPS, matchupKey } from "./data/matchups.js";
import { UNITS } from "./data/units.js";
import {
  splitTeams, isOngoing, classifyGame, summarizeGames, findMatchupStat, pickMode, fmtDuration,
  elapsedSeconds, estimateAge, bestAgeToFight, estimateVillagers, planVillagers,
} from "./logic.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (v) => (v == null ? "–" : `${Math.round(v)}%`);
const RES_LABEL = { food: "Cibo", wood: "Legno", gold: "Oro", stone: "Pietra" };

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

let lastSeen = null;
let pollTimer = null;
let matchupStatsCache = null;
const opponentCache = new Map();

// Stato della partita mostrata.
const view = {
  ctx: null,          // { mineId, theirsId, me, opp, opponents, game, leaderboard, startedAt }
  manualAge: null,    // età scelta a mano (null = stima automatica)
  villagers: null,    // villici corretti a mano (null = stima)
  oppStatsHtml: "",
  muStat: "",
};

function setStatus(kind, text) {
  $("status-dot").className = `dot ${kind}`;
  $("status-text").textContent = text;
}

// ---------- Polling ----------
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
      openGame(game, id);
      if (kind === "new-ongoing" && settings.focus) await bringToFront(settings.onTop);
    }
  } catch (e) {
    setStatus("error", `Errore: ${e.message ?? e}`);
  }
}

function startPolling() {
  clearInterval(pollTimer);
  poll();
  pollTimer = setInterval(poll, settings.interval * 1000);
}

function openGame(game, myId) {
  const { me, opponents } = splitTeams(game, myId);
  const opp = opponents[0];
  if (!me || !opp) { $("view").innerHTML = `<div class="empty">Partita trovata ma non riesco a capire le squadre.</div>`; return; }
  const leaderboard = game.leaderboard || game.kind || "rm_solo";
  const ongoing = isOngoing(game);
  setContext({
    mineId: me.civilization, theirsId: opp.civilization, me, opp, opponents, game, leaderboard,
    startedAt: ongoing ? Date.parse(game.started_at) : null,
  });
  loadOpponentStats(opp, leaderboard);
}

function setContext(ctx) {
  view.ctx = ctx;
  view.manualAge = ctx.startedAt ? null : 1; // anteprima o partita finita: si parte dall'Età I a mano
  view.villagers = null;
  view.oppStatsHtml = ctx.opp ? `<p class="muted">Caricamento…</p>` : "";
  view.muStat = "";
  render();
  loadMatchupStat(ctx.mineId, ctx.theirsId);
  window.scrollTo(0, 0);
}

// ---------- Calcoli per l'età corrente ----------
function elapsed() {
  return view.ctx?.startedAt ? Math.max(0, (Date.now() - view.ctx.startedAt) / 1000) : null;
}

function currentAge() {
  if (view.manualAge) return view.manualAge;
  const t = elapsed();
  return t == null ? 1 : estimateAge((CIVS[view.ctx.mineId] ?? GENERIC).ageTimes ?? GENERIC.ageTimes, t);
}

function opponentAge() {
  const t = elapsed();
  if (t == null) return null;
  return estimateAge((CIVS[view.ctx.theirsId] ?? GENERIC).ageTimes ?? GENERIC.ageTimes, t);
}

function villagerCount() {
  if (view.villagers != null) return view.villagers;
  const t = elapsed();
  if (t != null) return estimateVillagers(t);
  const mine = civ(view.ctx.mineId);
  const a = currentAge();
  return estimateVillagers(((mine.ageTimes ?? GENERIC.ageTimes)[a] ?? 0) + 120);
}

function stepAge(step) {
  if (!view.ctx) return;
  if (step === "auto") { view.manualAge = view.ctx.startedAt ? null : view.manualAge; view.villagers = null; }
  else {
    const a = currentAge() + (step === "next" ? 1 : -1);
    view.manualAge = Math.min(4, Math.max(1, a));
    view.villagers = null;
  }
  render();
}

// ---------- Rendering ----------
const list = (items) => (items?.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : "");

function render() {
  const ctx = view.ctx;
  if (!ctx) return;
  const { mineId, theirsId, me, opp, opponents = [], game } = ctx;
  const mine = civ(mineId), theirs = civ(theirsId);
  const mu = MATCHUPS[matchupKey(mineId, theirsId)] ?? {};
  const age = currentAge();
  const oppAge = opponentAge();
  const t = elapsed();

  const myPlan = { ...(mine.mine?.[age] ?? {}), ...(mu.ages?.[age]?.army ? { army: mu.ages[age].army } : {}) };
  const next = mu.ages?.[age]?.next ?? mine.mine?.[age]?.next;
  const enemyNowAge = oppAge ?? age;
  const enemyNow = theirs.vs?.[enemyNowAge] ?? GENERIC_VS[enemyNowAge];

  // Momento migliore per affrontarlo.
  const calc = bestAgeToFight(mine.power ?? GENERIC.power, theirs.power ?? GENERIC.power);
  const best = mu.bestAge ?? { age: calc.age, why: calc.diff > 0 ? "Calcolato confrontando la forza delle due civiltà in ogni età." : "Nessuna età chiaramente favorevole: gioca sull'economia e cerca scontri vantaggiosi." };
  const diffNow = calc.byAge[age];
  const nowMsg = age === best.age
    ? { cls: "good", text: "È il momento migliore per affrontarlo: attacca." }
    : diffNow > 0 ? { cls: "good", text: "Ora sei più forte di lui: pressione." }
    : diffNow < 0 ? { cls: "bad", text: `Ora è più forte lui: difenditi e punta all'${AGE_NAMES[best.age]}.` }
    : { cls: "even", text: `Forze simili: economia e raid, colpo decisivo in ${AGE_NAMES[best.age]}.` };

  const ageBar = [1, 2, 3, 4].map((a) => `<button class="agepill ${a === age ? "on" : ""} ${a === best.age ? "best" : ""}" data-age="${a}" title="${AGE_NAMES[a]}">${AGE_SHORT[a]}</button>`).join("");

  // Età I: build order fino all'age up. Età II+: ripartizione villici.
  let ecoCard = "";
  if (age === 1) {
    const bo = mine.mine?.[1]?.buildOrder;
    ecoCard = `<div class="card"><h3>Build order fino all'age up</h3>${bo?.length
      ? `<ul class="steps">${bo.map((s) => `<li><span class="at">${esc(s.at)}</span><span>${esc(s.text)}</span></li>`).join("")}</ul><div class="muted small">Tempi indicativi, adatta alla patch.</div>`
      : `<p class="muted">Nessun build order per questa civiltà.</p>`}</div>`;
  } else if (myPlan.army?.length && UNITS[mineId]) {
    const vills = villagerCount();
    const plan = planVillagers(myPlan, UNITS[mineId], vills, age);
    ecoCard = `<div class="card"><h3>Abitanti <span class="vills"><button id="v-minus">−</button><strong>${vills}</strong><button id="v-plus">+</button>${view.villagers == null ? `<span class="badge">stima</span>` : ""}</span></h3>
      <div class="split">${Object.entries(plan.split).filter(([, n]) => n > 0).map(([r, n]) => `<div class="res ${r}"><div class="v">${n}</div><div class="k">${RES_LABEL[r]}</div></div>`).join("")}</div>
      <div class="muted small" style="margin-top:6px">Produzione in continuo che questi abitanti reggono:
        ${plan.production.map((p) => `<strong>${p.buildings}×</strong> ${esc(p.name)}`).join(", ")}${plan.freeUnits.length ? ` + gratis dalle Scuole Militari: ${plan.freeUnits.map((f) => esc(f.name)).join(", ")}` : ""}${myPlan.tcs ? `, villici da ${myPlan.tcs} TC` : ""}${myPlan.pilgrimGold ? `. Conta ~${myPlan.pilgrimGold} oro/min dai pellegrini.` : "."}
      </div></div>`;
  } else if (age > 1) {
    ecoCard = `<div class="card"><h3>Abitanti</h3><p class="muted">Nessun piano di risorse per questa civiltà.</p></div>`;
  }

  const focus = [...(mine.mine?.[age]?.focus ?? []), ...(mu.ages?.[age]?.notes ?? [])];

  $("view").innerHTML = `
    <div class="vs">
      <div class="side mine"><div class="civ">${esc(mine.name)}</div><div class="player">${esc(me?.name ?? "Tu")}${me?.rating ? ` · ${me.rating}` : ""}</div></div>
      <div class="mid">VS</div>
      <div class="side theirs"><div class="civ">${esc(theirs.name)}</div><div class="player">${esc(opp?.name ?? "Avversario")}${opp?.rating ? ` · ${opp.rating}` : ""}</div></div>
    </div>
    <div class="agebar">
      <button id="age-prev" title="Età precedente (Ctrl+Alt+←)">◀</button>
      <div class="pills">${ageBar}</div>
      <button id="age-next" title="Età successiva (Ctrl+Alt+→)">▶</button>
    </div>
    <div class="meta">${t != null ? `⏱ ${fmtDuration(t)} · ` : ""}${view.manualAge ? `età impostata a mano${ctx.startedAt ? ` · <a href="#" id="age-auto">torna alla stima</a>` : ""}` : "età stimata dal tempo di gioco"}${oppAge ? ` · avversario probabilmente in Età ${AGE_SHORT[oppAge]}` : ""}</div>
    ${opponents.length > 1 ? `<div class="meta">Altri avversari: ${esc(opponents.slice(1).map((o) => `${o.name} (${civName(o.civilization)})`).join(", "))}</div>` : ""}

    <div class="banner ${nowMsg.cls}"><strong>${esc(nowMsg.text)}</strong>
      <div class="small">Momento migliore per affrontarlo: <strong>${AGE_NAMES[best.age]}</strong>. ${esc(best.why)}</div>
      ${view.muStat ? `<div class="small muted">${esc(view.muStat)}</div>` : ""}</div>

    ${ecoCard}
    ${focus.length ? `<div class="card"><h3>Cosa fare in ${AGE_NAMES[age]}</h3>${list(focus)}</div>` : ""}
    ${next && age < 4 ? `<div class="card next"><h3>Prossimo age up → ${AGE_NAMES[age + 1]}</h3><div class="pick">${esc(next.pick)}</div>${next.alt ? `<div class="muted small">Alternative: ${esc(next.alt)}</div>` : ""}${next.why ? `<div class="small">${esc(next.why)}</div>` : ""}</div>` : ""}
    <div class="card enemy"><h3>${esc(theirs.name)} in ${AGE_NAMES[enemyNowAge]}${theirs.status !== "completo" ? ` <span class="badge warn">${theirs.status === "bozza" ? "bozza" : "consigli generici"}</span>` : ""}</h3>
      ${enemyNow.plan ? `<p>${esc(enemyNow.plan)}</p>` : ""}
      ${enemyNow.weaknesses?.length ? `<div class="label">Debolezze adesso</div>${list(enemyNow.weaknesses)}` : ""}
      ${enemyNow.threats?.length ? `<div class="label">Attento a</div>${list(enemyNow.threats)}` : ""}
    </div>
    ${opp ? `<details class="card enemy"><summary>Statistiche di ${esc(opp.name)}</summary><div id="opp-stats">${view.oppStatsHtml}</div></details>` : ""}
    <div class="links muted small">Ctrl+Alt+→ / ← per cambiare età mentre giochi</div>`;

  $("age-prev").onclick = () => stepAge("prev");
  $("age-next").onclick = () => stepAge("next");
  $("view").querySelectorAll(".agepill").forEach((b) => (b.onclick = () => { view.manualAge = Number(b.dataset.age); view.villagers = null; render(); }));
  const autoLink = $("age-auto"); if (autoLink) autoLink.onclick = (e) => { e.preventDefault(); stepAge("auto"); };
  const vm = $("v-minus"), vp = $("v-plus");
  if (vm) vm.onclick = () => { view.villagers = Math.max(1, villagerCount() - 2); render(); };
  if (vp) vp.onclick = () => { view.villagers = villagerCount() + 2; render(); };
}

async function loadMatchupStat(mine, theirs) {
  try {
    if (!matchupStatsCache) matchupStatsCache = await api.matchupStats("rm_solo");
    const s = findMatchupStat(matchupStatsCache, mine, theirs);
    if (s && view.ctx?.mineId === mine && view.ctx?.theirsId === theirs) {
      view.muStat = `Winrate globale della matchup (Ranked 1v1): ${s.winRate.toFixed(1)}% su ${s.games} partite, durata mediana ${fmtDuration(s.medianDuration)}.`;
      render();
    }
  } catch { /* opzionale */ }
}

async function loadOpponentStats(opp, leaderboard) {
  let html;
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
    html = `
      <div class="stats">
        <div class="stat"><div class="v">${esc(opp.rating ?? mode?.rating ?? "–")}</div><div class="k">Elo/rating</div></div>
        <div class="stat"><div class="v">${pct(mode?.win_rate ?? s.winRate)}</div><div class="k">Winrate</div></div>
        <div class="stat"><div class="v">${esc(mode?.games_count ?? s.total)}</div><div class="k">Partite</div></div>
      </div>
      ${mode?.rank_level ? `<p class="muted small">Rango: ${esc(mode.rank_level)}${mode.rank ? ` · #${esc(mode.rank)}` : ""}</p>` : ""}
      ${s.civs.length ? `<div class="civbars"><div class="muted small">Civiltà preferite (ultime ${s.total} partite)</div>
        ${s.civs.slice(0, 5).map((c) => `<div class="civbar"><span>${esc(civName(c.civilization))}</span><span class="muted">${Math.round(c.pickRate)}% · WR ${Math.round(c.winRate)}%</span><div class="bar"><span style="width:${c.pickRate.toFixed(0)}%"></span></div></div>`).join("")}</div>` : ""}
      ${s.form.length ? `<div class="form">${s.form.map((r) => `<span class="${r === "win" ? "w" : "l"}">${r === "win" ? "V" : "S"}</span>`).join("")}</div>` : ""}
      <p class="small"><a href="https://aoe4world.com/players/${encodeURIComponent(opp.profile_id)}" target="_blank" rel="noreferrer">Profilo su aoe4world</a></p>`;
  } catch (e) {
    html = `<p class="muted">Non disponibili (${esc(e.message ?? e)}).</p>`;
  }
  if (view.ctx?.opp?.profile_id === opp.profile_id) {
    view.oppStatsHtml = html;
    const el = $("opp-stats"); if (el) el.innerHTML = html;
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
    setContext({ mineId: $("preview-mine").value, theirsId: $("preview-theirs").value, startedAt: null });
    $("settings").classList.add("hidden");
  };

  if (!settings.profileId) $("settings").classList.remove("hidden");
}

// Tasti rapidi globali (dal backend) e da tastiera quando la finestra ha il focus.
globalThis.__TAURI__?.event?.listen("age-step", (e) => stepAge(e.payload));
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.key === "ArrowRight") stepAge("next");
  if (e.key === "ArrowLeft") stepAge("prev");
});

// Aggiorna età stimata e timer mentre giochi.
setInterval(() => { if (view.ctx?.startedAt && !document.querySelector("details[open]")) render(); }, 5000);

initSettings();
startPolling();
