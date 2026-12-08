// Accesso alle API pubbliche di aoe4world.com (https://aoe4world.com/api).
// Dentro Tauri passa dal backend Rust (comando api_get); in un browser normale usa fetch.
const tauri = globalThis.__TAURI__;
const BASE = "https://aoe4world.com/api/v0/";

export async function apiGet(path) {
  if (tauri?.core?.invoke) return tauri.core.invoke("api_get", { path });
  const res = await fetch(BASE + path);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`aoe4world ha risposto ${res.status}`);
  return res.json();
}

const q = encodeURIComponent;

export const api = {
  searchPlayers: (name) => apiGet(`players/search?query=${q(name)}`),
  autocomplete: (name) => apiGet(`players/autocomplete?leaderboard=rm_solo&query=${q(name)}&limit=10`),
  player: (id) => apiGet(`players/${q(id)}`),
  lastGame: (id) => apiGet(`players/${q(id)}/games/last`),
  games: (id, { leaderboard = "rm_solo", limit = 50 } = {}) =>
    apiGet(`players/${q(id)}/games?leaderboard=${q(leaderboard)}&limit=${limit}`),
  matchupStats: (leaderboard = "rm_solo") => apiGet(`stats/${q(leaderboard)}/matchups`),
};

export async function bringToFront(alwaysOnTop) {
  if (tauri?.core?.invoke) await tauri.core.invoke("bring_to_front", { alwaysOnTop });
  else window.focus();
}

export async function setAlwaysOnTop(value) {
  if (tauri?.core?.invoke) await tauri.core.invoke("set_always_on_top", { value });
}
