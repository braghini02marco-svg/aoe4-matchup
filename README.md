# AoE4 Matchup

Prototipo di app desktop per **Age of Empires IV**, in stile Blitz per LoL: quando inizi una partita classificata rileva la tua civiltà e quella dell'avversario e apre la pagina della matchup con build order, scelte per età (landmark o commanderie), unità da fare, piano di gioco, cosa evitare, come disturbare l'avversario.

- **Sicura per l'anti-cheat:** non legge la memoria né i file del gioco. Usa solo le API pubbliche di [aoe4world.com](https://aoe4world.com/api).
- **Leggera:** Tauri 2 (Rust + WebView di sistema), frontend in HTML/JS senza framework.

## Come funziona durante la partita

La pagina mostra **solo l'età in cui sei**:

- **Età I:** build order fino all'age up e scelta consigliata per l'Età II.
- **Dall'Età II:** quanti abitanti mettere su cibo, legno, oro e pietra. La ripartizione si calcola dai costi reali delle unità (dati aoe4world) dell'esercito consigliato contro quella civiltà, dai villici prodotti dai TC, da edifici/tecnologie e (Templari) dall'oro dei pellegrini. Ti dice anche quanti edifici di produzione reggono quegli abitanti.
- **Cosa fare in questa età**, **prossimo age up** (uno solo), e **l'avversario nella sua età attuale**: piano, debolezze adesso, cosa temere.
- **Momento migliore per affrontarlo:** confronto tra la forza delle due civiltà in ogni età (o nota specifica della matchup). Un banner ti dice se adesso conviene attaccare o difendersi.

L'età non si può leggere dal gioco senza toccarne la memoria, quindi l'app la **stima dal tempo di gioco** (tempi tipici di age up di ogni civ) e tu la correggi con:

- `Ctrl+→` / `Ctrl+←`: età successiva / precedente (funzionano anche mentre giochi; finché l'app è aperta, in altri programmi Ctrl+frecce non sposta più il cursore di parola)
- `Ctrl+Alt+A`: torna alla stima automatica
- oppure i pulsanti I-IV nella pagina.

Il numero di abitanti è stimato dal tempo; correggilo con − / +.

## Come funziona il rilevamento

1. Imposti il tuo profilo aoe4world (ricerca per nickname o incolla il profile ID dall'URL `aoe4world.com/players/<ID>`).
2. L'app chiama `GET /api/v0/players/<ID>/games/last` ogni 10-60 secondi (configurabile).
3. Quando compare una partita nuova con `ongoing: true`, individua te e l'avversario, mostra la matchup e porta la finestra in primo piano (opzione "sempre in primo piano" per usarla come overlay su un secondo schermo o in finestra senza bordi).
4. Il winrate globale della matchup arriva da `stats/rm_solo/matchups`. L'app non mostra statistiche personali dell'avversario: serve a imparare la matchup, non a studiare le sue partite.

Nota: aoe4world vede la partita solo dopo che il server di gioco la registra, quindi la pagina può comparire con 30-90 secondi di ritardo dall'inizio. Il gioco deve essere in **finestra senza bordi** se vuoi l'overlay sopra il gioco: in schermo intero esclusivo nessuna finestra può stare sopra.

## Contenuti

I consigli sono dati, non codice:

- `src/data/civs.js`: per ogni civiltà e per ogni età: tempi di age up, forza (1-5), build order (Età I), esercito da produrre, prossimo age up, cosa fare, e come si comporta da avversario (piano, minacce, debolezze).
- `src/data/matchups.js`: per una coppia `tua_civ__civ_avversaria`: età migliore per affrontarlo, esercito e age up specifici per età, note.
- `src/data/units.js`: costi e tempi delle unità, generati da [aoe4world/data](https://github.com/aoe4world/data) con `scripts/gen-units.py`.

Stato attuale: **Cavalieri Templari** e **Ottomani** completi per tutte le età, con note specifiche contro Francesi, Inglesi, Mongoli, SRI e tra loro. Inglesi, Francesi, SRI, Mongoli e Abbasidi hanno i contenuti da avversario per età (bozza). Le altre civiltà usano consigli generici per età. Tempi, forza per età e ripartizione dei villici sono stime da tarare giocando.

## Installazione (Windows)

Ogni push su `main` compila l'installer con GitHub Actions: vai su **Releases** del repository, scarica il file che finisce con `-setup.exe` e installalo. Poi apri "AoE4 Matchup" prima di giocare.

### Aggiornamenti

All'avvio l'app controlla una sola volta se c'è una versione nuova (mai durante la partita). Se c'è, compare un avviso: scegli "Installa ora" o "Più tardi" (te lo richiede al prossimo avvio). Gli aggiornamenti sono firmati: la chiave privata va nel secret `TAURI_SIGNING_PRIVATE_KEY` del repository, la chiave pubblica è in `src-tauri/tauri.conf.json`.

## Sviluppo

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
