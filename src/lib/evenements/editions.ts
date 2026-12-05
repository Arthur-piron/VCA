// Logique pure : retrouver les éditions précédentes d'un événement (même asso, titre proche, date passée).

export type EvenementCandidat = { id: string; titre: string; asso_id: string; debut: string };

const MOTS_VIDES = new Set(["de", "du", "des", "la", "le", "les", "l", "d", "et", "en", "au", "aux", "a", "un", "une", "edition", "editions", "ed", "saison", "vol", "volume", "n"]);

/** Mots significatifs d'un titre : sans accents, sans année ni numéro d'édition (« 2025 », « 3e », « IV »), sans mots vides. */
export function motsDuTitre(titre: string): string[] {
  const mots = titre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .filter((m) => !/^\d+(e|eme|er|ere|ieme)?$/.test(m) && !/^[ivx]+$/.test(m) && !MOTS_VIDES.has(m));
  return [...new Set(mots)];
}

/** Proximité de deux titres entre 0 et 1 (indice de Jaccard sur leurs mots significatifs). */
export function proximiteTitres(a: string, b: string): number {
  const A = motsDuTitre(a);
  const B = new Set(motsDuTitre(b));
  if (A.length === 0 || B.size === 0) return 0;
  const communs = A.filter((m) => B.has(m)).length;
  return communs / (A.length + B.size - communs);
}

/**
 * Éditions précédentes de `courant` parmi `candidats` : même asso, titre proche (>= 0,5), commencées avant
 * l'événement courant ET déjà passées à `maintenant`. De la plus récente à la plus ancienne, `max` au plus.
 */
export function trouverEditionsPrecedentes<T extends EvenementCandidat>(
  courant: EvenementCandidat,
  candidats: T[],
  maintenant: Date = new Date(),
  max = 3,
): T[] {
  const limite = Math.min(Date.parse(courant.debut), maintenant.getTime());
  return candidats
    .filter((c) => c.id !== courant.id && c.asso_id === courant.asso_id && Date.parse(c.debut) < limite && proximiteTitres(c.titre, courant.titre) >= 0.5)
    .sort((a, b) => Date.parse(b.debut) - Date.parse(a.debut))
    .slice(0, max);
}
