/** Logique pure de la carte « Premiers pas » (aucun accès base ni cookie ici). */

export const COOKIE_VUES = "pp_vues";
export const COOKIE_MASQUE = "pp_masque";
export const JOURS_RECENT = 30;

export type Signaux = {
  /** Pages visitées via la carte (cookie). */
  vues: string[];
  aPoseQuestion: boolean;
  aDeposeDocument: boolean;
  profilComplet: boolean;
  /** Date d'arrivée dans l'asso (ISO), si connue. */
  arrivee: string | null;
};

export type Etape = { cle: string; titre: string; href: string; faite: boolean };

export function lireVues(valeur: string | undefined): string[] {
  return (valeur ?? "").split(",").filter((v) => /^[a-z]{2,12}$/.test(v));
}

export function etapes(s: Signaux): Etape[] {
  return [
    { cle: "profil", titre: "Complète ton profil", href: "/compte", faite: s.profilComplet },
    { cle: "wiki", titre: "Lis le wiki d’accueil", href: "/wiki", faite: s.vues.includes("wiki") },
    { cle: "assistant", titre: "Pose une question à l’assistant", href: "/assistant", faite: s.aPoseQuestion },
    { cle: "calendrier", titre: "Regarde le calendrier", href: "/calendrier", faite: s.vues.includes("calendrier") },
    { cle: "document", titre: "Dépose un document", href: "/cloud", faite: s.aDeposeDocument },
  ];
}

/** Récemment arrivé, ou presque rien fait : la carte est utile. */
export function estDebutant(s: Signaux, faites: number, maintenant = Date.now()): boolean {
  if (faites <= 1) return true;
  if (!s.arrivee) return false;
  return maintenant - Date.parse(s.arrivee) < JOURS_RECENT * 86_400_000;
}

/** Étapes à afficher, ou null si la carte doit disparaître (masquée, tout fait, ou membre installé). */
export function premiersPas(s: Signaux, masque: boolean, maintenant = Date.now()) {
  if (masque) return null;
  const liste = etapes(s);
  const faites = liste.filter((e) => e.faite).length;
  if (faites === liste.length || !estDebutant(s, faites, maintenant)) return null;
  return { etapes: liste, faites };
}
