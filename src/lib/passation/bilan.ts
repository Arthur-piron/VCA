/** Logique pure du bilan de mandat : période, comptages et soldes. */
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const valide = (s: string | undefined): s is string => !!s && JOUR.test(s) && !Number.isNaN(Date.parse(s));

/** Période choisie (`du`/`au`), sinon les 12 derniers mois jusqu'à `aujourdhui`. */
export function periodeBilan(du: string | undefined, au: string | undefined, aujourdhui: string): { du: string; au: string } {
  if (valide(du) && valide(au) && du <= au && Date.parse(au) - Date.parse(du) <= 1100 * 86_400_000) return { du, au };
  const d = new Date(`${aujourdhui}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() - 1);
  d.setUTCDate(d.getUTCDate() + 1);
  return { du: d.toISOString().slice(0, 10), au: aujourdhui };
}

export function compterTaches(statuts: string[]) {
  const faites = statuts.filter((s) => s === "fait").length;
  return { total: statuts.length, faites, ouvertes: statuts.length - faites };
}

const centimes = (v: unknown) => Math.round(Number(v) * 100);

/** Le module ne stocke que des budgets (prévu) et des dépenses : pas d'entrées, on compare prévu et dépensé. */
export function bilanTresorerie(budgets: { montant_prevu: unknown }[], depenses: { montant: unknown }[]) {
  const prevu = budgets.reduce((t, b) => t + centimes(b.montant_prevu), 0) / 100;
  const depense = depenses.reduce((t, d) => t + centimes(d.montant), 0) / 100;
  return { prevu, depense, reste: Math.round((prevu - depense) * 100) / 100 };
}

export const libelleJour = (jour: string) =>
  new Date(`${jour.slice(0, 10)}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
