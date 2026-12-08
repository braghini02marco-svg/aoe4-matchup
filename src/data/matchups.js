// Note specifiche per una coppia "tua civ" -> "civ avversaria".
// Si aggiungono sopra i contenuti generici di civs.js.
// Chiave: "<tua_civ>__<civ_avversaria>".
export const MATCHUPS = {
  knights_templar__french: {
    commanderies: { 2: "Regno di Francia o Cavalieri Ospitalieri", 3: "Impero Angioino (Lancieri Pesanti contro la cavalleria francese)" },
    notes: [
      "Il Francese arriva presto con i Royal Knights: tieni lancieri pronti e i pellegrini verso il Sito Sacro più sicuro.",
      "In Castelli i Lancieri Pesanti (Angioini) vicino a una Fortezza fermano le cariche dei cavalieri.",
    ],
  },
  knights_templar__english: {
    commanderies: { 2: "Regno di Francia", 3: "Repubblica di Genova" },
    notes: [
      "I Chevalier battono i Longbowmen: raida legno e oro, non le fattorie protette da Network of Castles.",
      "Gli Inglesi stanno in casa: prendi tutti i Siti Sacri e massimizza i pellegrini.",
    ],
  },
  knights_templar__mongols: {
    commanderies: { 2: "Cavalieri Ospitalieri", 3: "Regno di Castiglia (Genitour contro i Mangudai)" },
    notes: [
      "Proteggi i pellegrini: la cavalleria mongola li caccia lungo il percorso.",
      "Le Fortezze sono ottime contro i Mongoli, che non hanno mura e soffrono la difesa statica.",
    ],
  },
  knights_templar__holy_roman_empire: {
    commanderies: { 2: "Regno di Francia", 3: "Repubblica di Genova (bonus contro la fanteria)" },
    notes: [
      "Gli uomini d'arme del SRI sono forti in Feudale: non combatterli con i lancieri, usa i Chevalier sui fianchi e sui prelati.",
      "Contendi le reliquie in Castelli: le vedi già dall'inizio della partita.",
    ],
  },
  knights_templar__ottomans: {
    commanderies: { 2: "Regno di Francia", 4: "Repubblica di Venezia (Condottieri contro i Giannizzeri)" },
    notes: [
      "Colpisci in Feudale prima che le Scuole Militari accumulino unità.",
      "In Imperiale i Condottieri (solo oro) sono la risposta ai Giannizzeri.",
    ],
  },
  ottomans__french: {
    notes: ["Metti subito una Scuola Militare su lancieri: è la tua assicurazione contro i Royal Knights."],
  },
  ottomans__mongols: {
    notes: ["Scuole su lancieri e arcieri, torri sulle risorse; i Giannizzeri in Castelli hanno bonus contro la cavalleria."],
  },
  ottomans__knights_templar: {
    notes: [
      "Caccia i pellegrini templari e contendi i Siti Sacri: è la loro fonte d'oro principale.",
      "In Imperiale sfrutta la polvere da sparo: i Templari non ne hanno.",
    ],
  },
};

export function matchupKey(mine, theirs) {
  return `${mine}__${theirs}`;
}
