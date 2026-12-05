/** Obligations du récap : fonctions pures. Le calcul « en retard / fait » vient de la page Obligations (calcul.ts). */

export const HORIZON_OBLIGATIONS = 30;

/** Sous-ensemble d'une ligne de `calculerLignes`. */
export type ObligationRecap = { titre: string; date: string; fait: boolean; reste: number };

/** Non faites, en retard ou à moins de 30 jours, les plus urgentes (les plus en retard) d'abord. */
export function obligationsARelancer(lignes: ObligationRecap[]): ObligationRecap[] {
  return lignes.filter((o) => !o.fait && o.reste <= HORIZON_OBLIGATIONS).sort((a, b) => a.reste - b.reste);
}

export function delaiObligation(reste: number): string {
  if (reste < 0) return `en retard de ${-reste} j`;
  return reste === 0 ? "aujourd’hui" : `dans ${reste} j`;
}

/** Une ligne par obligation, avec son délai. */
export const lignesObligations = (lignes: ObligationRecap[]): string[] =>
  obligationsARelancer(lignes).map((o) => `${o.titre} : ${delaiObligation(o.reste)}`);
