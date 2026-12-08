// Note specifiche per "tua_civ__civ_avversaria", per età.
//  bestAge: sovrascrive il calcolo automatico del momento migliore per affrontarlo.
//  ages[n].army: esercito consigliato in quell'età contro questa civ (cambia anche la ripartizione dei villici).
//  ages[n].next: scelta del prossimo age up specifica per questa matchup.
//  ages[n].notes: consigli aggiuntivi in quell'età.
export const MATCHUPS = {
  knights_templar__french: {
    bestAge: { age: 3, why: "In Feudale i Royal Knights sono alla pari con i tuoi Chevalier. In Castelli i Lancieri Pesanti vicino a una Fortezza fermano la cavalleria francese." },
    ages: {
      1: { next: { pick: "Cavalieri Ospitalieri", why: "Gli Ospitalieri curano i lancieri in difesa contro i Royal Knights." } },
      2: { army: [{ unit: "spearman", buildings: 2 }, { unit: "hospitaller-knight", buildings: 1 }], notes: ["Lancieri pronti appena arrivano i Royal Knights; pellegrini verso il Sito Sacro più sicuro."], next: { pick: "Impero Angioino", why: "Lancieri Pesanti contro la cavalleria francese." } },
      3: { army: [{ unit: "heavy-spearman", buildings: 2 }, { unit: "templar-brother", buildings: 1 }], notes: ["Combatti vicino alle Fortezze: i Lancieri Pesanti sono più forti lì."] },
    },
  },
  knights_templar__english: {
    bestAge: { age: 2, why: "I Chevalier battono i Longbowmen e gli Inglesi in Feudale sono lenti a muoversi." },
    ages: {
      2: { army: [{ unit: "chevalier-confrere", buildings: 2 }], notes: ["Raida legno e oro, non le fattorie protette dal Network of Castles."] },
      3: { notes: ["Prendi tutti i Siti Sacri: gli Inglesi stanno in casa e tu massimizzi i pellegrini."] },
    },
  },
  knights_templar__mongols: {
    bestAge: { age: 3, why: "In Feudale i Mongoli sono più mobili. In Castelli Fortezze e Genitour neutralizzano i Mangudai." },
    ages: {
      1: { next: { pick: "Cavalieri Ospitalieri", why: "Difesa solida contro le molestie mongole." } },
      2: { army: [{ unit: "spearman", buildings: 1 }, { unit: "archer", buildings: 1 }, { unit: "hospitaller-knight", buildings: 1 }], notes: ["Scorta i pellegrini: la cavalleria mongola li caccia."], next: { pick: "Regno di Castiglia", why: "Genitour contro i Mangudai." } },
      3: { army: [{ unit: "genitour", buildings: 2 }, { unit: "templar-brother", buildings: 1 }], notes: ["Fortezze: i Mongoli non hanno mura e soffrono la difesa statica."] },
    },
  },
  knights_templar__holy_roman_empire: {
    bestAge: { age: 2, why: "Il SRI prepara il timing con uomini d'arme: colpisci prima, con i Chevalier sui prelati e sui fianchi." },
    ages: {
      2: { notes: ["Non affrontare gli uomini d'arme con i lancieri: usa i Chevalier e uccidi i prelati."] },
      3: { army: [{ unit: "genoese-crossbowman", buildings: 2 }, { unit: "templar-brother", buildings: 1 }], notes: ["Balestrieri Genovesi contro la fanteria; contendi le reliquie."] },
    },
  },
  knights_templar__ottomans: {
    bestAge: { age: 2, why: "In Feudale le Scuole Militari hanno appena iniziato. In Castelli gli Ottomani sono al loro massimo." },
    ages: {
      2: { notes: ["Attacca le Scuole Militari e uccidi i Mehter."] },
      3: { notes: ["Evita lo scontro frontale con Giannizzeri + Mehter: raida e difendi con le Fortezze."] },
      4: { army: [{ unit: "condottiero", buildings: 2 }, { unit: "szlachta-cavalry", buildings: 1 }], notes: ["Condottieri contro i Giannizzeri."] },
    },
  },
  ottomans__french: {
    bestAge: { age: 3, why: "I Giannizzeri hanno bonus contro la cavalleria: in Castelli ribalti la matchup." },
    ages: {
      2: { army: [{ unit: "spearman", buildings: 2, free: true }, { unit: "spearman", buildings: 1 }], notes: ["Scuole Militari su lancieri subito: sono la tua assicurazione contro i Royal Knights."] },
    },
  },
  ottomans__mongols: {
    bestAge: { age: 3, why: "I Giannizzeri puniscono la cavalleria mongola." },
    ages: { 2: { army: [{ unit: "spearman", buildings: 1, free: true }, { unit: "archer", buildings: 1, free: true }], notes: ["Torri sulle risorse."] } },
  },
  ottomans__knights_templar: {
    bestAge: { age: 3, why: "In Castelli sei al tuo picco; in Imperiale i Templari non hanno polvere da sparo ma hanno la Szlachta." },
    ages: { 2: { notes: ["Caccia i pellegrini templari e contendi i Siti Sacri."] } },
  },
};

export function matchupKey(mine, theirs) {
  return `${mine}__${theirs}`;
}
