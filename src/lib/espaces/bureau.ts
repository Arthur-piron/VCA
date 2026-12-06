export type MandatBureau = { id: string; poste: string; personne: string; debut: string; fin: string | null };

export type PosteBureau = {
  poste: string;
  titulaires: MandatBureau[];
  anciens: MandatBureau[];
};

/** Lien vers le dossier de passation d'un poste. */
export const lienDossier = (poste: string) => `/passation/dossier?poste=${encodeURIComponent(poste)}`;

/** Regroupe les mandats par poste : titulaires du jour et 3 derniers anciens (du plus récent au plus ancien). */
export function annuaireBureau(mandats: MandatBureau[], jour: string, maxAnciens = 3): PosteBureau[] {
  const parPoste = new Map<string, MandatBureau[]>();
  for (const m of mandats) ajouterAuPoste(parPoste, m);
  const postes: PosteBureau[] = [];
  for (const [poste, liste] of parPoste) {
    const titulaires = liste.filter((m) => m.debut <= jour && (!m.fin || m.fin >= jour)).sort((a, b) => b.debut.localeCompare(a.debut));
    const anciens = liste
      .filter((m) => m.fin && m.fin < jour)
      .sort((a, b) => (b.fin ?? "").localeCompare(a.fin ?? ""))
      .slice(0, maxAnciens);
    postes.push({ poste, titulaires, anciens });
  }
  // Postes pourvus d'abord, puis ordre alphabétique.
  return postes.sort((a, b) => Number(b.titulaires.length > 0) - Number(a.titulaires.length > 0) || a.poste.localeCompare(b.poste, "fr"));
}

function ajouterAuPoste(map: Map<string, MandatBureau[]>, m: MandatBureau) {
  const l = map.get(m.poste);
  if (l) l.push(m);
  else map.set(m.poste, [m]);
}
