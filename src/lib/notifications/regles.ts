import { finsDeMandat, phraseFinMandat } from "../passation/fins-mandat.ts";

const JOUR = 86_400_000;

/** Jours restants avant une date `AAAA-MM-JJ` (négatif si dépassée). */
export function joursRestants(date: string, maintenant: Date): number {
  const aujourdhui = Date.parse(maintenant.toLocaleDateString("en-CA", { timeZone: "Europe/Paris" }));
  return Math.round((Date.parse(date) - aujourdhui) / JOUR);
}

/** Un contrat est à signaler dès l'entrée dans son préavis. */
export const dansLePreavis = (echeance: string, preavis: number, maintenant: Date) =>
  joursRestants(echeance, maintenant) <= preavis;

/** Le plus pressé d'abord. */
export const parUrgence = <T extends { reste: number }>(liste: T[]) => [...liste].sort((a, b) => a.reste - b.reste);

/** Une alerte de passation prête à être listée dans le centre de notifications. */
export type AlertePassation = { type: string; titre: string; detail: string; href: string; reste: number };

export type MandatAlerte = { poste: string; personne: string; fin: string | null };
export type PassationAlerte = { poste: string; statut: "en_cours" | "terminee"; fiche_poste: string | null };
export type AccesAlerte = { poste: string | null; transfere_a: string | null };

/** Fenêtre d'alerte autour de la fin d'un mandat, en jours. */
export const FENETRE_MANDAT = 30;

/** « Président » et « president » désignent le même poste. */
const cle = (poste: string) =>
  poste
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/**
 * Trois alertes pour ne pas arriver en fin de mandat les mains vides :
 * - mandat qui finit dans moins de 30 jours (ou fini depuis moins de 30 jours) sans passation ;
 * - accès pas encore transmis pour un poste en passation ou en fin de mandat ;
 * - fiche de poste vide dans une passation en cours.
 * Les postes sont comparés sans tenir compte de la casse ni des accents.
 */
export function alertesPassation(
  { mandats, passations, acces }: { mandats: MandatAlerte[]; passations: PassationAlerte[]; acces: AccesAlerte[] },
  maintenant: Date,
): AlertePassation[] {
  const alertes: AlertePassation[] = [];

  // Mandats proches de leur fin, un seul par poste (le plus pressé).
  const proches = new Map<string, { poste: string; personne: string; reste: number }>();
  for (const m of mandats) {
    if (!m.fin) continue;
    const reste = joursRestants(m.fin, maintenant);
    if (reste > FENETRE_MANDAT || reste < -FENETRE_MANDAT) continue;
    const actuel = proches.get(cle(m.poste));
    if (!actuel || Math.abs(reste) < Math.abs(actuel.reste)) proches.set(cle(m.poste), { poste: m.poste, personne: m.personne, reste });
  }

  const commencees = new Set(passations.map((p) => cle(p.poste)));
  for (const [k, m] of proches) {
    if (commencees.has(k)) continue;
    const quand = m.reste < 0 ? `mandat fini depuis ${pluriel(-m.reste, "jour")}` : m.reste === 0 ? "mandat fini aujourd'hui" : `mandat fini dans ${pluriel(m.reste, "jour")}`;
    alertes.push({ type: "Passation", titre: `${m.poste} (${m.personne})`, detail: `${quand}, aucune passation commencée`, href: "/passation", reste: m.reste });
  }

  // Accès à transmettre : postes en passation ou dont le mandat se termine.
  const concernes = new Map<string, { poste: string; reste: number }>();
  for (const [k, m] of proches) concernes.set(k, { poste: m.poste, reste: m.reste });
  for (const p of passations) {
    if (p.statut === "en_cours" && !concernes.has(cle(p.poste))) concernes.set(cle(p.poste), { poste: p.poste, reste: FENETRE_MANDAT });
  }
  for (const [k, c] of concernes) {
    const restants = acces.filter((a) => a.poste && cle(a.poste) === k && !a.transfere_a).length;
    if (restants === 0) continue;
    alertes.push({ type: "Accès", titre: c.poste, detail: `${restants} accès non transmis`, href: "/cloud/acces", reste: c.reste });
  }

  for (const p of passations) {
    if (p.statut !== "en_cours" || p.fiche_poste?.trim()) continue;
    alertes.push({ type: "Fiche de poste", titre: p.poste, detail: "fiche de poste vide", href: "/passation", reste: FENETRE_MANDAT });
  }

  return alertes;
}

/**
 * Alerte de fin de mandat : un mandat finit dans moins de 60 jours, ou un poste est vacant.
 * Une alerte par mandat (vers la fiche mandat) et une pour la checklist de passation.
 */
export function alertesFinMandat(mandats: MandatAlerte[], maintenant: Date): AlertePassation[] {
  const aujourdhui = maintenant.toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
  const fins = finsDeMandat(mandats, aujourdhui);
  if (fins.length === 0) return [];
  return [
    ...fins.map((f) => ({ type: "Fin de mandat", titre: `${f.poste} (${f.personne})`, detail: phraseFinMandat(f), href: "/passation/mandat", reste: f.reste })),
    { type: "Passation", titre: "Checklist de passation", detail: "prépare la transmission avant la fin de mandat", href: "/passation/checklist", reste: fins[0].reste },
  ];
}
