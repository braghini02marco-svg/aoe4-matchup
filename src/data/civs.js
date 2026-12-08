// Contenuti delle civiltà. Ogni civ ha due "facce":
//  - come la giochi TU (buildOrder, ages, units, gamePlan, avoid)
//  - come si comporta quando è l'AVVERSARIO (typicalPlan, howToDisrupt)
// La pagina matchup combina la tua civ + la faccia "avversario" dell'altra
// + eventuali note specifiche in matchups.js.
//
// status: "completo" = contenuto pronto, "bozza" = da rivedere, "vuoto" = solo nome.
// I build order sono indicativi: tempi e conteggi cambiano con le patch.

export const AGE_NAMES = { 1: "Età I (Oscura)", 2: "Età II (Feudale)", 3: "Età III (Castelli)", 4: "Età IV (Imperiale)" };

export const CIVS = {
  knights_templar: {
    name: "Cavalieri Templari",
    status: "completo",
    overview:
      "Si avanza d'età fondando una Commanderie al Quartier Generale Templare (il TC). L'oro arriva soprattutto dai Pellegrini verso i Siti Sacri; le Fortezze (dalla Feudale) sono landmark difensivi che aumentano i pellegrini e la gittata dei ranged vicini.",
    buildOrder: {
      name: "Chevalier Confrère in Feudale (Regno di Francia)",
      steps: [
        { at: "0:00", text: "6 villici sulle pecore, esplorazione per altre pecore. Siti Sacri e reliquie sono già visibili: pianifica dove andranno i pellegrini." },
        { at: "~1:00", text: "Villici 7-10 sul legno (i taglialegna depositano da soli, quindi il campo può stare un po' più lontano)." },
        { at: "~2:00", text: "Villici 11-13 sull'oro per l'età; continua a sfornare villici senza pause." },
        { at: "~4:00", text: "Commanderie Feudale: Regno di Francia (Chevalier Confrère). Alternativa vs molti arcieri/fanteria: Cavalieri Ospitalieri." },
        { at: "Feudale", text: "Ricerca Safe Passage subito per avviare i Pellegrini. Scuderia + Chevalier in continuo, fabbro con armatura da mischia." },
        { at: "Feudale", text: "Con 4-6 Chevalier vai a molestare oro e legno nemici. Intanto: secondo TC oppure Fortezza vicino a un Sito Sacro." },
        { at: "~10-12:00", text: "Castelli con Repubblica di Genova (default per l'oro dai pellegrini) o un'altra commanderie secondo il matchup." },
      ],
    },
    ages: {
      2: { pick: "Regno di Francia", alt: "Cavalieri Ospitalieri / Principato di Antiochia", why: "Francia = Chevalier Confrère, la scelta standard che batte la maggior parte degli eserciti feudali. Ospitalieri per una Feudale lunga o 2 TC (curano se stanno fermi in difesa). Antiochia (Serjeant) è di nicchia, utile per abbattere arieti." },
      3: { pick: "Repubblica di Genova", alt: "Impero Angioino / Regno di Castiglia", why: "Genova dà +20% oro dai pellegrini e il Balestriere Genovese contro la fanteria da mischia. Angioini (Lanciere Pesante) contro civ piene di cavalleria. Castiglia (Genitour) solo contro civ con arcieri a cavallo (Mongoli, Rus, Onna-Musha)." },
      4: { pick: "Regno di Polonia", alt: "Ordine Teutonico / Repubblica di Venezia", why: "Szlachta: cavalleria d'élite con alta armatura ranged che rallenta. Teutonici se hai già un esercito forte. Venezia (Condottiero, solo oro) contro molta polvere da sparo o su mappe d'acqua." },
    },
    units: {
      1: ["Villici", "Esploratore"],
      2: ["Chevalier Confrère (Francia)", "Lancieri", "Arcieri di supporto", "Ospitalieri (se scelti)"],
      3: ["Fratelli Templari (cavalleria pesante)", "Balestrieri Genovesi o Lancieri Pesanti", "Mangani contro ammassi di ranged"],
      4: ["Szlachta / Cavalieri Teutonici", "Trabucchi (proiettile extra, niente polvere da sparo)", "Balestre per le unità corazzate"],
    },
    gamePlan: [
      "Prendi e proteggi i Siti Sacri giusti: l'oro dei pellegrini dipende dalla distanza, quindi una Fortezza lungo il percorso rende doppio (più pellegrini + aura).",
      "Feudale: pressione con Chevalier per tenere il nemico sulla difensiva mentre i pellegrini partono.",
      "Castelli: Fratelli Templari come nucleo, supportati dall'unità della commanderie scelta in base al nemico.",
      "Imperiale: niente polvere da sparo, quindi vinci prima o con trabucchi + cavalleria d'élite. Non andare in late game senza controllo della mappa.",
    ],
    avoid: [
      "Non mandare i pellegrini verso Siti Sacri contesi senza scorta: sono oro perso.",
      "Non attaccare con gli Ospitalieri in attack-move: curano solo se tengono la posizione.",
      "Non costruire Fortezze in Feudale senza economia per sostenerle: costano molto (pietra + oro).",
      "Evita battaglie in campo aperto in Imperiale contro eserciti a polvere da sparo senza Condottieri o trabucchi.",
    ],
    typicalPlan:
      "Pressione feudale con Chevalier Confrère o 2 TC con Ospitalieri, poi oro dai Pellegrini verso i Siti Sacri protetti da Fortezze. Picco forte in Castelli con Fratelli Templari.",
    howToDisrupt: [
      "Taglia le rotte dei pellegrini: uccidili in viaggio o contesta il Sito Sacro di destinazione. Senza pellegrini i Templari restano senza oro.",
      "Lancieri + muri vicino alle risorse contro la spinta dei Chevalier in Feudale.",
      "Gioca lungo: in Imperiale non hanno polvere da sparo, quindi un esercito a polvere da sparo li mette in difficoltà.",
      "Le Fortezze si possono distruggere del tutto: con assedio sufficiente sono un bersaglio che toglie loro pellegrini e aura.",
    ],
  },

  ottomans: {
    name: "Ottomani",
    status: "completo",
    overview:
      "Le Scuole Militari producono unità gratis ma lentamente, quindi l'esercito cresce da solo. I Punti Visir sbloccano bonus del Consiglio Imperiale. Edifici militari e di tecnologia costano meno; i Giannizzeri (polvere da sparo) arrivano già in Castelli. Niente cinghiali.",
    buildOrder: {
      name: "Feudale veloce con Twin Minaret Medrese + Scuole Militari",
      steps: [
        { at: "0:00", text: "6 villici sulle pecore (niente cinghiali per gli Ottomani: cerca più pecore possibile)." },
        { at: "~1:00", text: "Villici 7-10 sul legno, poi 3-4 sull'oro." },
        { at: "~4:00", text: "Età II con Twin Minaret Medrese (fa da mulino e genera 4 cespugli di bacche: cibo sicuro vicino a casa)." },
        { at: "Feudale", text: "Costruisci 1-2 Scuole Militari il prima possibile: più tardi le costruisci, meno unità gratis accumuli." },
        { at: "Feudale", text: "Scuole su lancieri o arcieri secondo il nemico; spendi i Punti Visir (es. Advanced Academy per produzione più rapida)." },
        { at: "Feudale", text: "Continua a fare villici: con l'esercito gratis puoi investire di più in economia e secondo TC." },
        { at: "~12:00", text: "Castelli con Mehmed Imperial Armory (assedio gratis) o Istanbul Imperial Palace (più Punti Visir)." },
      ],
    },
    ages: {
      2: { pick: "Twin Minaret Medrese", alt: "Sultanhani Trade Network", why: "Twin Minaret = mulino + 4 cespugli di bacche, economia sicura su mappe di terra. Sultanhani fa da mercato e garrisonare i mercanti dà oro: meglio per piani di commercio." },
      3: { pick: "Mehmed Imperial Armory", alt: "Istanbul Imperial Palace", why: "Armory produce macchine d'assedio gratis (più lentamente): ottima per spingere. Il Palazzo raddoppia l'esperienza del Consiglio Imperiale vicino e alza il tetto dei Punti Visir di 2." },
      4: { pick: "Istanbul Observatory", alt: "Sea Gate Castle", why: "Osservatorio = università e porta al 60% la riduzione del tempo di addestramento da università e fabbro. Sea Gate Castle solo con molto commercio (velocità e armatura ai mercanti)." },
    },
    units: {
      1: ["Villici", "Esploratore"],
      2: ["Lancieri / Arcieri dalle Scuole Militari", "Sipahi (cavalleria leggera)", "Mehter (tamburi che potenziano)"],
      3: ["Giannizzeri (bonus contro cavalleria, riparano l'assedio)", "Cavalieri", "Mangani / Bombarde"],
      4: ["Grandi Bombarde", "Giannizzeri + Cavalieri", "Mehter con tamburi di attacco"],
    },
    gamePlan: [
      "Costruisci Scuole Militari presto: è un esercito gratis che cresce mentre tu investi in economia.",
      "Usa i Mehter in ogni gruppo: i tamburi cambiano il valore delle battaglie.",
      "Castelli: Giannizzeri + assedio dall'Armory per un push forte prima che il nemico arrivi all'Imperiale.",
      "Spendi sempre i Punti Visir (massimo 5): punti non spesi sono bonus persi.",
    ],
    avoid: [
      "Non perdere l'esercito in scontri sfavorevoli: le Scuole Militari lo ricostruiscono lentamente.",
      "Non perdere le Grandi Bombarde: sono fragili e costose.",
      "Non ignorare la cavalleria nemica in Feudale: le scuole da sole non bastano contro un raid veloce, servono lancieri pronti.",
    ],
    typicalPlan:
      "Feudale con Scuole Militari che accumulano unità gratis, poi push in Castelli con Giannizzeri, Mehter e assedio gratuito dall'Armory.",
    howToDisrupt: [
      "Colpisci presto: prima che le Scuole Militari accumulino unità, l'esercito ottomano è piccolo.",
      "Distruggi le Scuole Militari (2000 PF): ogni scuola persa è produzione gratuita persa.",
      "Uccidi i Mehter per primi: senza tamburi le unità perdono molta efficacia.",
      "Le battaglie decisive vanno cercate quando sei in vantaggio: gli Ottomani recuperano lentamente le perdite.",
    ],
  },

  english: {
    name: "Inglesi",
    status: "bozza",
    overview: "Civiltà difensiva: fattorie economiche, Network of Castles (attacco extra vicino a TC/torri/castelli) e Longbowmen con gittata superiore.",
    buildOrder: {
      name: "Council Hall + Longbowmen",
      steps: [
        { at: "0:00", text: "6 villici sulle pecore, esploratore cerca altre pecore." },
        { at: "~1:00", text: "Villici 7-10 sul legno, poi oro." },
        { at: "~4:00", text: "Età II con Council Hall (produce Longbowmen più velocemente)." },
        { at: "Feudale", text: "Longbowmen in continuo, fattorie attorno al TC, pressione sul legno nemico." },
      ],
    },
    ages: {
      2: { pick: "Council Hall", alt: "Abbey of Kings", why: "Council Hall per una pressione con longbow; Abbey of Kings per cure e un gioco più difensivo." },
      3: { pick: "King's Palace", alt: "The White Tower", why: "King's Palace è un TC in più (economia e difesa); White Tower è un forte difensivo." },
      4: { pick: "Berkshire Palace", alt: "Wynguard Palace", why: "Berkshire per difendere la base; Wynguard per produrre un esercito misto." },
    },
    units: { 1: ["Villici"], 2: ["Longbowmen", "Lancieri", "Uomini d'arme"], 3: ["Longbowmen", "Cavalieri", "Mangani"], 4: ["Longbowmen", "Cannoni", "Uomini d'arme"] },
    gamePlan: ["Difendi con Network of Castles e attacca con longbow in massa.", "Boom sulle fattorie e vinci in Castelli/Imperiale."],
    avoid: ["Non inseguire lontano dalla base contro civ mobili.", "Non lasciare i longbow senza supporto contro la cavalleria."],
    typicalPlan: "Longbowmen in Feudale, fattorie difese dal TC con Network of Castles, poi boom e Castelli/Imperiale con eserciti misti.",
    howToDisrupt: [
      "Raida legno e oro, non le fattorie vicino al TC: lì l'Inglese ha attacco extra.",
      "Cavalleria e mangani contro le masse di longbow; evita di scambiare arcieri contro longbow (hanno più gittata).",
      "Prendi i Siti Sacri e la mappa: gli Inglesi tendono a restare in casa.",
    ],
  },

  french: {
    name: "Francesi",
    status: "completo",
    overview: "Civiltà di cavalleria: Royal Knights (cavalieri economici) già in Feudale, TC che lavora più veloce, buone balestre (Arbalétrier).",
    buildOrder: {
      name: "School of Cavalry + Royal Knights",
      steps: [
        { at: "0:00", text: "6 villici sulle pecore." },
        { at: "~1:00", text: "Legno, poi oro." },
        { at: "~3:45", text: "Età II con School of Cavalry." },
        { at: "Feudale", text: "Royal Knights in continuo a raidare oro e legno nemici." },
      ],
    },
    ages: {
      2: { pick: "School of Cavalry", alt: "Chamber of Commerce", why: "School of Cavalry per la pressione con cavalieri; Chamber of Commerce per commercio ed economia." },
      3: { pick: "Guild Hall", alt: "Royal Institute", why: "Guild Hall per l'economia; Royal Institute per le tecnologie militari." },
      4: { pick: "College of Artillery", alt: "Red Palace", why: "College of Artillery per l'assedio a polvere da sparo; Red Palace per la difesa." },
    },
    units: { 1: ["Villici"], 2: ["Royal Knights", "Lancieri"], 3: ["Royal Knights", "Arbalétrier", "Mangani"], 4: ["Arbalétrier", "Cannoni", "Cavalieri"] },
    gamePlan: ["Pressione costante con i cavalieri in Feudale.", "Castelli con Arbalétrier + cavalieri."],
    avoid: ["Non attaccare con i cavalieri contro lancieri ben posizionati."],
    typicalPlan: "Feudale veloce con School of Cavalry e Royal Knights che raidano i villici su oro e legno, poi Arbalétrier in Castelli.",
    howToDisrupt: [
      "Lancieri pronti alla Feudale e palizzate/torri vicino a oro e legno.",
      "Tieni i villici vicini al TC e garrisona al primo raid.",
      "Se resisti alla pressione feudale, il Francese ha investito molto in cavalieri: contrattacca la sua economia.",
    ],
  },

  holy_roman_empire: {
    name: "Sacro Romano Impero",
    status: "bozza",
    overview: "Prelati che ispirano i villici, uomini d'arme forti e un ottimo gioco con le reliquie.",
    buildOrder: {
      name: "Aachen Chapel + Men-at-Arms",
      steps: [
        { at: "0:00", text: "Prelato a ispirare i villici sulle pecore." },
        { at: "~4:30", text: "Età II con Aachen Chapel." },
        { at: "Feudale", text: "Uomini d'arme + lancieri, pressione con timing." },
      ],
    },
    ages: {
      2: { pick: "Aachen Chapel", alt: "Meinwerk Palace", why: "Aachen per l'ispirazione dei prelati; Meinwerk per i miglioramenti del fabbro più economici." },
      3: { pick: "Regnitz Cathedral", alt: "Burgrave Palace", why: "Regnitz per l'oro dalle reliquie; Burgrave per la produzione di fanteria." },
      4: { pick: "Elzbach Palace", alt: "Palace of Swabia", why: "Elzbach per la difesa; Swabia per la produzione di villici." },
    },
    units: { 1: ["Villici", "Prelati"], 2: ["Uomini d'arme", "Lancieri"], 3: ["Landsknecht", "Cavalieri", "Balestre"], 4: ["Landsknecht", "Cannoni"] },
    gamePlan: ["Uomini d'arme in Feudale per un timing push.", "Reliquie nella Regnitz Cathedral per l'oro."],
    avoid: ["Non perdere i prelati."],
    typicalPlan: "Economia ispirata dai prelati, timing con uomini d'arme in Feudale, poi reliquie e Landsknecht in Castelli.",
    howToDisrupt: [
      "Balestre e cavalieri contro gli uomini d'arme, non arcieri.",
      "Uccidi i prelati: senza ispirazione l'economia rallenta molto.",
      "Contendi le reliquie in Castelli prima che finiscano nella Regnitz Cathedral.",
    ],
  },

  mongols: {
    name: "Mongoli",
    status: "bozza",
    overview: "Civiltà nomade e aggressiva: edifici smontabili, niente mura, Ovoo per la pietra, Khan e Mangudai.",
    buildOrder: {
      name: "Feudale veloce con pressione di cavalleria",
      steps: [
        { at: "0:00", text: "Villici sulle pecore; esploratore e Khan per molestare." },
        { at: "~4:00", text: "Età II e pressione con cavalleria leggera e arcieri." },
      ],
    },
    ages: {
      2: { pick: "Kurultai", alt: "Deer Stones", why: "Kurultai cura e potenzia l'esercito vicino; Deer Stones estende l'effetto delle tecnologie militari." },
      3: { pick: "Steppe Redoubt", alt: "Silver Tree", why: "Steppe Redoubt come punto di produzione avanzato; Silver Tree per il commercio." },
      4: { pick: "Khaganate Palace", alt: "White Stupa", why: "Khaganate genera unità; White Stupa per l'economia di pietra." },
    },
    units: { 1: ["Villici", "Khan"], 2: ["Cavalleria leggera", "Arcieri", "Lancieri"], 3: ["Mangudai", "Cavalieri"], 4: ["Mangudai", "Trabucchi"] },
    gamePlan: ["Molestia continua e controllo della mappa."],
    avoid: ["Non combattere in campo aperto contro eserciti più forti senza vantaggio di mobilità."],
    typicalPlan: "Molestia continua con Khan, cavalleria leggera e poi Mangudai; economia mobile e niente difese statiche.",
    howToDisrupt: [
      "Torri e palizzate vicino alle risorse: i Mongoli non hanno mura e soffrono la difesa statica.",
      "Lancieri + arcieri contro la cavalleria leggera; Genitour o balestre contro i Mangudai.",
      "Attacca gli Ovoo e i ger: senza pietra e strutture l'economia crolla.",
    ],
  },

  abbasid_dynasty: {
    name: "Dinastia Abbaside",
    status: "bozza",
    overview: "Si avanza d'età costruendo le ali della Casa della Saggezza; forti cammelli e Età dell'Oro.",
    buildOrder: { name: "Ala Economica", steps: [{ at: "~4:30", text: "Età II con l'Ala Economica." }] },
    ages: {
      2: { pick: "Ala Economica", alt: "Ala Militare", why: "Ala Economica per il boom; Ala Militare per una Feudale aggressiva." },
      3: { pick: "Ala Culturale", alt: "Ala Commerciale", why: "Dipende dal piano." },
      4: { pick: "Ala rimanente", alt: "", why: "" },
    },
    units: { 1: ["Villici"], 2: ["Lancieri", "Arcieri"], 3: ["Cammelli", "Balestre"], 4: ["Cammelli", "Cannoni"] },
    gamePlan: ["Boom con l'Età dell'Oro."],
    avoid: [],
    typicalPlan: "Gioco lento e difensivo, boom con l'Età dell'Oro e cammelli in Castelli.",
    howToDisrupt: [
      "Pressione in Feudale prima che l'Età dell'Oro sia attiva.",
      "Attacca le ali della Casa della Saggezza se sono lontane dalla difesa.",
    ],
  },
};

// Civiltà senza contenuti dettagliati: compaiono nella app con il nome e i dati live.
const STUBS = {
  rus: "Rus",
  chinese: "Cinesi",
  delhi_sultanate: "Sultanato di Delhi",
  malians: "Maliani",
  japanese: "Giapponesi",
  byzantines: "Bizantini",
  ayyubids: "Ayyubidi",
  jeanne_darc: "Giovanna d'Arco",
  order_of_the_dragon: "Ordine del Drago",
  zhu_xis_legacy: "L'eredità di Zhu Xi",
  house_of_lancaster: "Casa di Lancaster",
  golden_horde: "Orda d'Oro",
  macedonian_dynasty: "Dinastia Macedone",
  sengoku_daimyo: "Daimyo Sengoku",
  tughlaq_dynasty: "Dinastia Tughlaq",
  vikings: "Vichinghi",
  scots: "Scozzesi",
  jin_dynasty: "Dinastia Jin",
};
for (const [id, name] of Object.entries(STUBS)) {
  if (!CIVS[id]) CIVS[id] = { name, status: "vuoto" };
}

export function civName(id) {
  if (!id) return "?";
  return CIVS[id]?.name ?? id.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
