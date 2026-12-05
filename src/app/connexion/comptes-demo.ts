// Comptes de démonstration (données fictives). `login` = partie locale de login@example.org.
export const COMPTES_DEMO = [
  { login: "sarah", nom: "Sarah Lemaire", titre: "Ancienne présidente", detail: "BDE · transmet sa mémoire" },
  { login: "mehdi", nom: "Mehdi Carpentier", titre: "Nouveau président", detail: "BDE · reprend le bureau" },
  { login: "louise", nom: "Louise Vandamme", titre: "Trésorière", detail: "BDE · budgets et justificatifs" },
  { login: "admin", nom: "Claire Dubois", titre: "Admin de l'espace", detail: "Campus Lille · vue globale" },
  { login: "foot", nom: "Karim Benali", titre: "Président du club de foot", detail: "AS Campus Lille Foot" },
  { login: "membre", nom: "Inès Martin", titre: "Membre", detail: "BDE · accès limité" },
] as const;

/** Les cartes affichées sur la page de connexion (le compte « membre » reste accepté côté serveur). */
export const CARTES_DEMO = COMPTES_DEMO.filter((c) => c.login !== "membre");
