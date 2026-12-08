# AoE4 Matchup

Prototipo di app desktop per **Age of Empires IV**, in stile Blitz per LoL: quando inizi una partita classificata rileva la tua civiltà e quella dell'avversario e apre la pagina della matchup con build order, scelte per età (landmark o commanderie), unità da fare, piano di gioco, cosa evitare, come disturbare l'avversario e le sue statistiche.

- **Sicura per l'anti-cheat:** non legge la memoria né i file del gioco. Usa solo le API pubbliche di [aoe4world.com](https://aoe4world.com/api).
- **Leggera:** Tauri 2 (Rust + WebView di sistema), frontend in HTML/JS senza framework.

## Come funziona

1. Imposti il tuo profilo aoe4world (ricerca per nickname o incolla il profile ID dall'URL `aoe4world.com/players/<ID>`).
2. L'app chiama `GET /api/v0/players/<ID>/games/last` ogni 10-60 secondi (configurabile).
3. Quando compare una partita nuova con `ongoing: true`, individua te e l'avversario, mostra la matchup e porta la finestra in primo piano (opzione "sempre in primo piano" per usarla come overlay su un secondo schermo o in finestra senza bordi).
4. Le statistiche dell'avversario arrivano da `players/<ID>` (rating, rango, winrate) e dalle sue ultime 50 partite (civiltà preferite con winrate, forma recente). Il winrate globale della matchup arriva da `stats/rm_solo/matchups`.

Nota: aoe4world vede la partita solo dopo che il server di gioco la registra, quindi la pagina può comparire con 30-90 secondi di ritardo dall'inizio. Il gioco deve essere in **finestra senza bordi** se vuoi l'overlay sopra il gioco: in schermo intero esclusivo nessuna finestra può stare sopra.

## Contenuti

I consigli sono dati, non codice:

- `src/data/civs.js`: per ogni civiltà il build order, le scelte per età, le unità, il piano di gioco, gli errori da evitare, e la "faccia avversario" (cosa fa di solito e come disturbarla).
- `src/data/matchups.js`: note specifiche per una coppia `tua_civ__civ_avversaria`, inclusa la commanderie/landmark consigliata in quella matchup.

Stato attuale: **Cavalieri Templari** e **Ottomani** completi, con note specifiche contro Francesi, Inglesi, Mongoli, SRI e Ottomani/Templari. Inglesi, Francesi, SRI, Mongoli e Abbasidi come avversari (e in bozza come civ giocata). Le altre civiltà compaiono con nome e dati live, contenuti da aggiungere. Build order e tempi sono indicativi e vanno adattati alla patch corrente.

## Avvio (Windows)

Requisiti: [Node.js](https://nodejs.org) 20+, [Rust](https://rustup.rs) e i [prerequisiti Tauri](https://v2.tauri.app/start/prerequisites/) (su Windows 10/11 servono i Build Tools di Visual Studio con "Sviluppo di applicazioni desktop C++"; WebView2 è già installato).

```bash
npm install
npm run dev      # avvia l'app in sviluppo
npm run build    # crea l'installer in src-tauri/target/release/bundle/
npm test         # test della logica (rilevamento partita, statistiche)
```

## Struttura

```
src/                 frontend (index.html, app.js, logic.js, api.js, styles.css)
src/data/            contenuti civiltà e matchup
src-tauri/src/lib.rs backend Rust: proxy verso aoe4world (solo percorsi /api/v0/) e gestione finestra
tests/               test con node:test
```
