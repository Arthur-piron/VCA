// Fins de mandat du bureau : calcul pur (dates AAAA-MM-JJ), sans accès base.

/** Un mandat qui se termine dans moins de 60 jours déclenche l'alerte. */
export const HORIZON_FIN_MANDAT = 60;
/** Un poste resté vacant depuis plus d'un an n'est plus signalé. */
const MEMOIRE_VACANCE = 365;
const JOUR = 86_400_000;

export type MandatFin = { poste: string; personne: string; fin: string | null };
export type FinMandat = { poste: string; personne: string; fin: string; reste: number; vacant: boolean };

const cle = (poste: string) =>
  poste.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "");

/** Jours entre deux dates AAAA-MM-JJ (négatif si `fin` est passée). */
export const joursEntre = (aujourdhui: string, fin: string) => Math.round((Date.parse(fin.slice(0, 10)) - Date.parse(aujourdhui)) / JOUR);

/**
 * Mandats à signaler, le plus pressé d'abord :
 * - fin dans les 60 prochains jours ;
 * - mandat terminé sans successeur (aucun autre mandat du poste ne court plus longtemps) : poste vacant.
 */
export function finsDeMandat(mandats: MandatFin[], aujourdhui: string): FinMandat[] {
  const res: FinMandat[] = [];
  for (const m of mandats) {
    if (!m.fin) continue;
    const fin = m.fin;
    const reste = joursEntre(aujourdhui, fin);
    if (Number.isNaN(reste)) continue;
    if (reste >= 0 && reste <= HORIZON_FIN_MANDAT) res.push({ poste: m.poste, personne: m.personne, fin, reste, vacant: false });
    else if (reste < 0 && reste >= -MEMOIRE_VACANCE) {
      const successeur = mandats.some((o) => o !== m && cle(o.poste) === cle(m.poste) && (!o.fin || o.fin > fin));
      if (!successeur) res.push({ poste: m.poste, personne: m.personne, fin, reste, vacant: true });
    }
  }
  return res.sort((a, b) => a.reste - b.reste);
}

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** « fini depuis 3 jours, poste vacant » ou « se termine dans 12 jours ». */
export function phraseFinMandat(f: FinMandat): string {
  if (f.vacant) return `mandat fini depuis ${pluriel(-f.reste, "jour")}, poste vacant`;
  return f.reste === 0 ? "se termine aujourd'hui" : `se termine dans ${pluriel(f.reste, "jour")}`;
}

/** Lignes du récap hebdo. */
export const lignesFinsMandat = (mandats: MandatFin[], aujourdhui: string): string[] =>
  finsDeMandat(mandats, aujourdhui).map((f) => `${f.poste} (${f.personne}) : ${phraseFinMandat(f)}`);
