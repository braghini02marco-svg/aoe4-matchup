// Contenuti delle civiltà, organizzati PER ETÀ.
//
// Ogni civ ha:
//  - ageTimes: secondo di partita in cui di solito raggiunge l'età 2/3/4 (serve a stimare l'età
//    corrente senza leggere il gioco; puoi sempre correggerla con i tasti rapidi).
//  - power: forza relativa in ogni età (1-5), per calcolare quando conviene affrontarla.
//  - mine: come la giochi TU, età per età (build order solo in Età I, poi esercito e prossimo age up).
//      army: [{ unit, buildings, free? }] unità prodotte in continuo; "free" = gratis (Scuole Militari).
//      extra: risorse al minuto per edifici, tecnologie e risparmio per il prossimo age up.
//      tcs: TC che producono villici in continuo. pilgrimGold: oro/min stimato dai pellegrini.
//  - vs: cosa fa QUANDO È L'AVVERSARIO in ogni età (piano, minacce, debolezze).
//
// status: "completo" | "bozza" | "vuoto". I valori numerici sono stime da tarare giocando.

export const AGE_NAMES = { 1: "Età I (Oscura)", 2: "Età II (Feudale)", 3: "Età III (Castelli)", 4: "Età IV (Imperiale)" };
export const AGE_SHORT = { 1: "I", 2: "II", 3: "III", 4: "IV" };

export const CIVS = {
  knights_templar: {
    name: "Cavalieri Templari",
    status: "completo",
    ageTimes: { 2: 270, 3: 750, 4: 1380 },
    power: { 1: 2, 2: 4, 3: 4, 4: 2 },
    mine: {
      1: {
        buildOrder: [
          { at: "0:00", text: "6 villici sulle pecore, esploratore a cercarne altre. Siti Sacri e reliquie sono già visibili." },
          { at: "~1:00", text: "Villici 7-10 sul legno (i taglialegna depositano da soli)." },
          { at: "~2:00", text: "Villici 11-13 sull'oro, villici senza pause." },
          { at: "~4:00", text: "Fonda la commanderie Feudale al Quartier Generale." },
        ],
        next: { pick: "Regno di Francia", alt: "Cavalieri Ospitalieri", why: "Chevalier Confrère: la scelta standard per pressare. Ospitalieri per una Feudale difensiva o 2 TC." },
        focus: ["Villici senza pause", "Esplora la mappa e decidi verso quale Sito Sacro manderai i pellegrini"],
      },
      2: {
        focus: [
          "Ricerca Safe Passage appena arrivi: i pellegrini sono il tuo oro.",
          "Unità della commanderie in continuo (Chevalier o Ospitalieri).",
          "Con la Francia: appena hai 4-6 Chevalier vai su oro e legno nemici.",
          "Secondo TC o Fortezza vicino al Sito Sacro scelto.",
        ],
        army: [{ unit: "chevalier-confrere", buildings: 1 }, { unit: "spearman", buildings: 1 }],
        extra: { food: 0, wood: 120, gold: 30, stone: 0 },
        tcs: 1, pilgrimGold: 60,
        next: { pick: "Repubblica di Genova", alt: "Impero Angioino / Regno di Castiglia", why: "Genova: +20% oro dai pellegrini e balestrieri contro fanteria. Angioini contro molta cavalleria, Castiglia contro arcieri a cavallo." },
      },
      3: {
        focus: [
          "Fratelli Templari come nucleo dell'esercito.",
          "Fortezze lungo la rotta dei pellegrini: più pellegrini e +20% oro con Treasure Towers.",
          "Mangani se il nemico ammassa unità ranged.",
        ],
        army: [{ unit: "templar-brother", buildings: 1 }, { unit: "genoese-crossbowman", buildings: 1 }],
        extra: { food: 100, wood: 250, gold: 80, stone: 40 },
        tcs: 2, pilgrimGold: 150,
        next: { pick: "Regno di Polonia", alt: "Ordine Teutonico / Repubblica di Venezia", why: "Szlachta è il default. Teutonici con un esercito già forte. Venezia contro molta polvere da sparo." },
      },
      4: {
        focus: [
          "Non hai polvere da sparo: chiudi la partita con Szlachta + trabucchi, non cercare scontri lunghi.",
          "Condottieri (Venezia) se il nemico gioca con armi da fuoco.",
        ],
        army: [{ unit: "szlachta-cavalry", buildings: 2 }, { unit: "counterweight-trebuchet", buildings: 0.4 }],
        extra: { food: 100, wood: 100, gold: 100, stone: 0 },
        tcs: 0, pilgrimGold: 250,
      },
    },
    vs: {
      1: { plan: "Pecore e legno, prepara la commanderie.", threats: [], weaknesses: ["Senza oro dai pellegrini fino alla Feudale: l'economia è lenta se lo disturbi presto."] },
      2: { keyUnits: [{ name: "Chevalier Confrère", counter: "Lancieri dietro palizzate, arcieri in supporto" }, { name: "Cavaliere Ospitaliere", counter: "Cavalieri o balestre; non combattere quando è fermo a curare" }], plan: "Chevalier Confrère o Ospitalieri, Safe Passage e primi pellegrini.", threats: ["Raid di Chevalier su oro e legno"], weaknesses: ["Pellegrini indifesi lungo il percorso", "Le Fortezze feudali costano molto: se ne costruisce una, ha poco esercito"] },
      3: { keyUnits: [{ name: "Fratello Templare", counter: "Lancieri in massa, balestre" }, { name: "Balestriere Genovese", counter: "Cavalleria sui fianchi, arcieri" }], plan: "Fratelli Templari + unità della commanderie, Fortezze sui Siti Sacri.", threats: ["Fratelli Templari molto resistenti", "Balestrieri Genovesi contro la tua fanteria"], weaknesses: ["Ancora dipendente dai pellegrini: contendi i Siti Sacri"] },
      4: { keyUnits: [{ name: "Szlachta", counter: "Lancieri e fanteria pesante: ha armatura alta contro i ranged" }, { name: "Cavaliere Teutonico", counter: "Balestre e polvere da sparo a distanza" }], plan: "Szlachta o Teutonici con trabucchi.", threats: ["Szlachta con alta armatura ranged"], weaknesses: ["Nessuna unità a polvere da sparo", "Le Fortezze si possono distruggere completamente"] },
    },
  },

  ottomans: {
    name: "Ottomani",
    status: "completo",
    ageTimes: { 2: 270, 3: 780, 4: 1440 },
    power: { 1: 2, 2: 3, 3: 5, 4: 4 },
    mine: {
      1: {
        buildOrder: [
          { at: "0:00", text: "6 villici sulle pecore (niente cinghiali per gli Ottomani)." },
          { at: "~1:00", text: "Villici 7-10 sul legno." },
          { at: "~2:00", text: "3-4 villici sull'oro, villici senza pause." },
          { at: "~4:00", text: "Avanza con Twin Minaret Medrese." },
        ],
        next: { pick: "Twin Minaret Medrese", alt: "Sultanhani Trade Network", why: "Twin Minaret fa da mulino e genera 4 cespugli di bacche: cibo sicuro. Sultanhani per un piano di commercio." },
        focus: ["Villici senza pause", "Prepara il legno per le Scuole Militari"],
      },
      2: {
        focus: [
          "1-2 Scuole Militari subito: ogni minuto di ritardo sono unità gratis perse.",
          "Spendi i Punti Visir (Advanced Academy o Mehter Drums).",
          "Un Mehter in ogni gruppo di unità.",
        ],
        army: [{ unit: "spearman", buildings: 2, free: true }, { unit: "archer", buildings: 1 }],
        extra: { food: 0, wood: 160, gold: 30, stone: 0 },
        tcs: 1,
        next: { pick: "Mehmed Imperial Armory", alt: "Istanbul Imperial Palace", why: "Armory produce assedio gratis per il push in Castelli. Palazzo per più Punti Visir." },
      },
      3: {
        focus: [
          "Picco di potenza: Giannizzeri + assedio gratis, attacca prima che il nemico arrivi all'Imperiale.",
          "Scuole Militari su Lancieri (con Advanced Academy).",
          "Proteggi i Mehter e non perdere l'esercito in scontri inutili.",
        ],
        army: [{ unit: "janissary", buildings: 1 }, { unit: "lancer", buildings: 2, free: true }, { unit: "mehter", buildings: 0.3 }],
        extra: { food: 100, wood: 250, gold: 80, stone: 0 },
        tcs: 2,
        next: { pick: "Istanbul Observatory", alt: "Sea Gate Castle", why: "Osservatorio velocizza tutta la produzione. Sea Gate solo con molto commercio." },
      },
      4: {
        focus: ["Grandi Bombarde protette dai Giannizzeri.", "Non perdere le Bombarde: sono fragili e costose."],
        army: [{ unit: "janissary", buildings: 2 }, { unit: "great-bombard", buildings: 0.3 }, { unit: "lancer", buildings: 2, free: true }],
        extra: { food: 100, wood: 100, gold: 100, stone: 0 },
        tcs: 0,
      },
    },
    vs: {
      1: { plan: "Pecore e legno, niente cinghiali.", threats: [], weaknesses: ["Non può cacciare cinghiali: economia di cibo più lenta all'inizio"] },
      2: { keyUnits: [{ name: "Sipahi", counter: "Lancieri" }, { name: "Mehter", counter: "Uccidilo per primo con cavalleria o arcieri" }], plan: "Scuole Militari che accumulano unità gratis, Mehter.", threats: ["Esercito che cresce da solo se lo lasci giocare"], weaknesses: ["Le scuole hanno appena iniziato: esercito piccolo a inizio Feudale", "Scuole Militari attaccabili (2000 PF)"] },
      3: { keyUnits: [{ name: "Giannizzero", counter: "Fanteria pesante e mangani; evita di caricarlo con la cavalleria" }, { name: "Assedio gratuito dell'Armory", counter: "Cavalleria veloce sulle macchine d'assedio" }], plan: "Giannizzeri, Mehter e assedio gratuito: push forte.", threats: ["Giannizzeri con bonus contro cavalleria", "Assedio gratuito dall'Armory"], weaknesses: ["Recupera lentamente le perdite: cerca scontri vantaggiosi", "Uccidi i Mehter per primi"] },
      4: { keyUnits: [{ name: "Grande Bombarda", counter: "Cavalleria che aggira l'esercito" }, { name: "Giannizzero", counter: "Mangani e fanteria pesante" }], plan: "Grandi Bombarde e Giannizzeri.", threats: ["Grandi Bombarde a lunga gittata"], weaknesses: ["Bombarde fragili: cavalleria veloce sui fianchi"] },
    },
  },

  english: {
    name: "Inglesi", status: "bozza",
    ageTimes: { 2: 270, 3: 780, 4: 1500 }, power: { 1: 3, 2: 3, 3: 3, 4: 3 },
    mine: { 1: { next: { pick: "Council Hall", alt: "Abbey of Kings", why: "" } }, 2: { next: { pick: "King's Palace", alt: "The White Tower", why: "" } }, 3: { next: { pick: "Berkshire Palace", alt: "Wynguard Palace", why: "" } } },
    vs: {
      1: { plan: "Fattorie presto, Network of Castles attorno al TC.", threats: [], weaknesses: ["Esplora poco: puoi prendere pecore e mappa"] },
      2: { keyUnits: [{ name: "Longbowman", counter: "Cavalleria (Chevalier, cavalieri) e uomini d'arme" }], plan: "Longbowmen in massa, fattorie protette dal TC.", threats: ["Longbowmen con più gittata dei tuoi arcieri"], weaknesses: ["Longbowmen deboli contro la cavalleria", "Legno e oro lontani dal TC sono indifesi"] },
      3: { keyUnits: [{ name: "Longbowman in massa", counter: "Mangani" }, { name: "Cavaliere", counter: "Lancieri" }], plan: "Boom sulle fattorie, King's Palace o White Tower.", threats: ["Difesa molto forte vicino alla base"], weaknesses: ["Mangani contro le masse di longbow", "Lascia la mappa: prendi Siti Sacri e reliquie"] },
      4: { keyUnits: [{ name: "Uomini d'arme", counter: "Balestre" }, { name: "Cannoni / Bombarde", counter: "Cavalleria sui fianchi" }], plan: "Esercito misto con cannoni.", threats: ["Economia di fattorie che regge a lungo"], weaknesses: ["Nessuna unità davvero d'élite: cerca uno scontro decisivo"] },
    },
  },

  french: {
    name: "Francesi", status: "bozza",
    ageTimes: { 2: 240, 3: 720, 4: 1440 }, power: { 1: 3, 2: 4, 3: 4, 4: 3 },
    mine: { 1: { next: { pick: "School of Cavalry", alt: "Chamber of Commerce", why: "" } }, 2: { next: { pick: "Guild Hall", alt: "Royal Institute", why: "" } }, 3: { next: { pick: "College of Artillery", alt: "Red Palace", why: "" } } },
    vs: {
      1: { plan: "Feudale veloce.", threats: ["Esploratore aggressivo sulle pecore"], weaknesses: ["Pochi soldati: un raid presto rallenta la Feudale"] },
      2: { keyUnits: [{ name: "Royal Knight", counter: "Lancieri, palizzate e torri" }], plan: "Royal Knights che raidano oro e legno.", threats: ["Royal Knights molto forti in Feudale"], weaknesses: ["Lancieri e palizzate fermano i raid", "Se i cavalieri falliscono ha speso molto oro e cibo"] },
      3: { keyUnits: [{ name: "Arbalétrier", counter: "Cavalleria sui fianchi, mangani" }, { name: "Royal Knight", counter: "Lancieri e lancieri pesanti" }], plan: "Arbalétrier + cavalieri.", threats: ["Arbalétrier contro le unità corazzate"], weaknesses: ["Mangani contro le masse di balestre", "Cavalleria sui fianchi delle balestre"] },
      4: { keyUnits: [{ name: "Royal Cannon", counter: "Cavalleria veloce" }, { name: "Arbalétrier", counter: "Mangani" }], plan: "Cannoni e balestre.", threats: ["Artiglieria forte"], weaknesses: ["Assedio vulnerabile alla cavalleria"] },
    },
  },

  holy_roman_empire: {
    name: "Sacro Romano Impero", status: "bozza",
    ageTimes: { 2: 300, 3: 780, 4: 1500 }, power: { 1: 2, 2: 4, 3: 3, 4: 4 },
    mine: { 1: { next: { pick: "Aachen Chapel", alt: "Meinwerk Palace", why: "" } }, 2: { next: { pick: "Regnitz Cathedral", alt: "Burgrave Palace", why: "" } }, 3: { next: { pick: "Elzbach Palace", alt: "Palace of Swabia", why: "" } } },
    vs: {
      1: { plan: "Prelato che ispira i villici.", threats: [], weaknesses: ["Uccidere il prelato rallenta molto l'economia"] },
      2: { keyUnits: [{ name: "Uomini d'arme", counter: "Cavalleria e balestre (non arcieri)" }], plan: "Timing con uomini d'arme e lancieri.", threats: ["Uomini d'arme forti in Feudale"], weaknesses: ["Lenti: la cavalleria può raidare altrove", "Prelati fragili"] },
      3: { keyUnits: [{ name: "Landsknecht", counter: "Arcieri" }, { name: "Cavaliere", counter: "Lancieri" }], plan: "Reliquie nella cattedrale, Landsknecht.", threats: ["Oro dalle reliquie"], weaknesses: ["Contendi le reliquie", "Landsknecht fragili contro gli arcieri"] },
      4: { keyUnits: [{ name: "Landsknecht", counter: "Arcieri e polvere da sparo" }, { name: "Black Rider", counter: "Lancieri" }], plan: "Esercito misto e difese.", threats: ["Economia e difese solide"], weaknesses: ["Lento a muoversi sulla mappa"] },
    },
  },

  mongols: {
    name: "Mongoli", status: "bozza",
    ageTimes: { 2: 240, 3: 720, 4: 1440 }, power: { 1: 4, 2: 4, 3: 3, 4: 3 },
    mine: { 1: { next: { pick: "Kurultai", alt: "Deer Stones", why: "" } }, 2: { next: { pick: "Steppe Redoubt", alt: "Silver Tree", why: "" } }, 3: { next: { pick: "Khaganate Palace", alt: "White Stupa", why: "" } } },
    vs: {
      1: { plan: "Khan e cavalleria che molestano presto.", threats: ["Molestie su pecore e villici"], weaknesses: ["Niente mura né difese statiche"] },
      2: { keyUnits: [{ name: "Cavalleria leggera (Horseman)", counter: "Lancieri" }, { name: "Khan", counter: "Arcieri a distanza, non inseguirlo" }], plan: "Cavalleria leggera e arcieri, molto mobili.", threats: ["Raid continui"], weaknesses: ["Torri e palizzate sulle risorse", "Lancieri contro la cavalleria leggera"] },
      3: { keyUnits: [{ name: "Mangudai", counter: "Arcieri a cavallo o balestre; torri vicino alle risorse" }, { name: "Keshik", counter: "Lancieri" }], plan: "Mangudai e cavalieri.", threats: ["Mangudai che sparano in movimento"], weaknesses: ["Ovoo e ger attaccabili: senza pietra l'economia crolla"] },
      4: { keyUnits: [{ name: "Mangudai in massa", counter: "Unità ranged con armatura e mangani" }, { name: "Huihui Pao (trabucco)", counter: "Cavalleria veloce" }], plan: "Mangudai e trabucchi.", threats: ["Mobilità altissima"], weaknesses: ["Esercito costoso: scambi favorevoli lo mettono in crisi"] },
    },
  },

  abbasid_dynasty: {
    name: "Dinastia Abbaside", status: "bozza",
    ageTimes: { 2: 300, 3: 840, 4: 1560 }, power: { 1: 2, 2: 2, 3: 3, 4: 4 },
    mine: { 1: { next: { pick: "Ala Economica", alt: "Ala Militare", why: "" } } },
    vs: {
      1: { plan: "Casa della Saggezza, gioco lento.", threats: [], weaknesses: ["Economia vulnerabile prima dell'Età dell'Oro"] },
      2: { keyUnits: [{ name: "Lancieri e arcieri", counter: "Uomini d'arme o cavalleria" }], plan: "Boom difensivo.", threats: [], weaknesses: ["Pressione in Feudale prima che l'Età dell'Oro sia attiva"] },
      3: { keyUnits: [{ name: "Cammelli (arcieri e cavalieri su cammello)", counter: "Lancieri e balestre; i cammelli indeboliscono la tua cavalleria vicina" }], plan: "Cammelli e balestre.", threats: ["Cammelli contro la cavalleria"], weaknesses: ["Lancieri e fanteria contro i cammelli"] },
      4: { keyUnits: [{ name: "Ghulam", counter: "Arcieri e cavalleria" }, { name: "Polvere da sparo", counter: "Cavalleria sui fianchi" }], plan: "Economia forte e polvere da sparo.", threats: ["Late game solido"], weaknesses: ["Chiudi prima dell'Imperiale"] },
    },
  },
};

// Consigli generici quando non ci sono contenuti per la civ avversaria.
export const GENERIC_VS = {
  1: { plan: "Economia e corsa alla Feudale.", threats: ["Possibili molestie con l'esploratore"], weaknesses: ["Nessuna difesa: un raid presto rallenta chiunque"] },
  2: { plan: "Primo esercito e pressione o boom.", threats: ["Raid su oro e legno"], weaknesses: ["Se fa boom (2 TC), ha poco esercito"] },
  3: { plan: "Esercito misto e assedio.", threats: ["Primo assedio e unità d'élite"], weaknesses: ["Ha speso molto per l'età: colpisci appena arriva"] },
  4: { plan: "Polvere da sparo e trabucchi.", threats: ["Unità d'élite e assedio pesante"], weaknesses: ["L'assedio è vulnerabile alla cavalleria"] },
};
export const GENERIC = { ageTimes: { 2: 270, 3: 780, 4: 1440 }, power: { 1: 3, 2: 3, 3: 3, 4: 3 } };

const STUBS = {
  rus: "Rus", chinese: "Cinesi", delhi_sultanate: "Sultanato di Delhi", malians: "Maliani", japanese: "Giapponesi",
  byzantines: "Bizantini", ayyubids: "Ayyubidi", jeanne_darc: "Giovanna d'Arco", order_of_the_dragon: "Ordine del Drago",
  zhu_xis_legacy: "L'eredità di Zhu Xi", house_of_lancaster: "Casa di Lancaster", golden_horde: "Orda d'Oro",
  macedonian_dynasty: "Dinastia Macedone", sengoku_daimyo: "Daimyo Sengoku", tughlaq_dynasty: "Dinastia Tughlaq",
  vikings: "Vichinghi", scots: "Scozzesi", jin_dynasty: "Dinastia Jin",
};
for (const [id, name] of Object.entries(STUBS)) if (!CIVS[id]) CIVS[id] = { name, status: "vuoto" };

export function civ(id) {
  return CIVS[id] ?? { name: civName(id), status: "vuoto" };
}

export function civName(id) {
  if (!id) return "?";
  return CIVS[id]?.name ?? id.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
