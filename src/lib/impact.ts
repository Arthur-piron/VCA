/** Chiffres d'impact d'une asso sur 12 mois glissants : logique pure, sans accès à la base. */

export type Mois = { cle: string; label: string };

export type Indicateur = {
  id: string;
  titre: string;
  /** Unité au pluriel, pour les phrases (« événements »). */
  unite: string;
  total: number;
  /** Valeur par mois (même ordre que les mois), ou null si le chiffre n'a pas d'évolution mensuelle. */
  serie: number[] | null;
};

const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const MOIS_LONGS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « 2026-03 » pour une date ISO (« 2026-03-14T… » ou « 2026-03-14 »). */
export const cleMois = (date: string) => date.slice(0, 7);

/** Les `n` derniers mois, le plus ancien d'abord, mois courant compris. */
export function moisGlissants(maintenant: Date, n = 12): Mois[] {
  const an = maintenant.getUTCFullYear();
  const m = maintenant.getUTCMonth();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(an, m - (n - 1 - i), 1));
    const mois = d.getUTCMonth();
    return { cle: `${d.getUTCFullYear()}-${String(mois + 1).padStart(2, "0")}`, label: MOIS_COURTS[mois] };
  });
}

/** Libellé long d'une clé (« mars 2026 »). */
export const libelleMois = (cle: string) => `${MOIS_LONGS[Number(cle.slice(5, 7)) - 1]} ${cle.slice(0, 4)}`;

/** Début de la période (premier jour du plus ancien mois), au format ISO date. */
export const debutPeriode = (mois: Mois[]) => `${mois[0].cle}-01`;

/** Somme de `valeur` par mois ; les éléments hors période sont ignorés. */
export function parMois(items: { date: string; valeur?: number }[], mois: Mois[]): number[] {
  const index = new Map(mois.map((m, i) => [m.cle, i]));
  const serie = mois.map(() => 0);
  for (const it of items) {
    const i = index.get(cleMois(it.date));
    if (i !== undefined) serie[i] += it.valeur ?? 1;
  }
  return serie;
}

const somme = (s: number[]) => s.reduce((n, v) => n + v, 0);

export type Creneau = { debut: string; fin: string; benevoles: string[] };

/** Heures de bénévolat (durée du créneau × bénévoles inscrits) et bénévoles distincts, par mois. */
export function benevolat(creneaux: Creneau[], mois: Mois[]) {
  const heures = parMois(
    creneaux.map((c) => ({
      date: c.debut,
      valeur: ((Date.parse(c.fin) - Date.parse(c.debut)) / 3_600_000) * c.benevoles.length,
    })),
    mois,
  ).map((h) => Math.round(h * 10) / 10);
  const actifs = mois.map((m) => new Set(creneaux.filter((c) => cleMois(c.debut) === m.cle).flatMap((c) => c.benevoles)).size);
  const distincts = new Set(creneaux.filter((c) => mois.some((m) => m.cle === cleMois(c.debut))).flatMap((c) => c.benevoles)).size;
  return { heures, actifs, distincts };
}

/** Données brutes ; `null` = table absente (la section est alors masquée). */
export type DonneesImpact = {
  creneaux: Creneau[] | null;
  evenements: string[] | null;
  inscriptions: string[] | null;
  entraides: string[] | null;
  prets: string[] | null;
  documents: string[] | null;
  adherents: number | null;
};

export function construireImpact(d: DonneesImpact, mois: Mois[]): Indicateur[] {
  const res: Indicateur[] = [];
  const serie = (id: string, titre: string, unite: string, dates: string[] | null) => {
    if (!dates) return;
    const s = parMois(dates.map((date) => ({ date })), mois);
    res.push({ id, titre, unite, total: somme(s), serie: s });
  };
  if (d.creneaux) {
    const b = benevolat(d.creneaux, mois);
    res.push({ id: "heures", titre: "Heures de bénévolat", unite: "heures de bénévolat", total: Math.round(somme(b.heures)), serie: b.heures });
    res.push({ id: "benevoles", titre: "Bénévoles actifs", unite: "bénévoles actifs", total: b.distincts, serie: b.actifs });
  }
  serie("evenements", "Événements organisés", "événements organisés", d.evenements);
  serie("participants", "Participants aux événements", "participants", d.inscriptions);
  serie("entraide", "Demandes d’entraide publiées", "demandes d’entraide", d.entraides);
  serie("prets", "Prêts de matériel", "prêts de matériel", d.prets);
  serie("documents", "Documents transmis", "documents transmis", d.documents);
  if (d.adherents !== null) res.push({ id: "adherents", titre: "Adhérents à jour de cotisation", unite: "adhérents à jour de cotisation", total: d.adherents, serie: null });
  return res;
}

const nombre = (n: number) => n.toLocaleString("fr-FR");

/** Résumé formel, prêt à coller dans un dossier de subvention. */
export function resumeSubvention(nomAsso: string, mois: Mois[], indicateurs: Indicateur[]): string {
  const periode = `de ${libelleMois(mois[0].cle)} à ${libelleMois(mois[mois.length - 1].cle)}`;
  const lignes = indicateurs.filter((i) => i.total > 0).map((i) => `- ${nombre(i.total)} ${i.unite}`);
  if (lignes.length === 0)
    return `Bilan d’activité de ${nomAsso} ${periode} : aucune activité n’a encore été enregistrée sur la plateforme AssoHUB.`;
  return [
    `Bilan d’activité de ${nomAsso}, ${periode} (12 mois), d’après les données enregistrées sur la plateforme AssoHUB :`,
    ...lignes,
    "Ces chiffres sont issus des outils de gestion de l’association et peuvent être détaillés sur demande.",
  ].join("\n");
}
