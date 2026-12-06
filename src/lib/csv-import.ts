/** Import CSV : parseur pur (séparateur « ; » ou « , », BOM, guillemets) et validation par type. */

export const IMPORT_MAX_LIGNES = 500;
export const IMPORT_MAX_OCTETS = 1_000_000;

export type TypeImport = "adhesions" | "materiel";

export type Adherent = { nom: string; email: string; cotisation: number; payee: boolean };
export type Materiel = { nom: string; quantite: number };

export type LigneAnalysee<T> = { numero: number; brute: string[]; valeur?: T; erreur?: string };
export type Analyse<T> = { lignes: LigneAnalysee<T>[]; erreurGlobale?: string };

/** Découpe un CSV en lignes de cellules. Guillemets doublés et retours à la ligne entre guillemets gérés. */
export function parserCsv(entree: string): string[][] {
  const texte = entree.replace(/^\uFEFF/, "");
  const premiere = texte.split(/\r?\n/, 1)[0] ?? "";
  const sep = (premiere.match(/;/g)?.length ?? 0) >= (premiere.match(/,/g)?.length ?? 0) && premiere.includes(";") ? ";" : ",";
  const lignes: string[][] = [];
  let ligne: string[] = [];
  let cell = "";
  let guillemets = false;
  const fermerLigne = () => {
    ligne.push(cell.trim());
    cell = "";
    if (ligne.some((c) => c !== "")) lignes.push(ligne);
    ligne = [];
  };
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guillemets) {
      if (c === '"') {
        if (texte[i + 1] === '"') {
          cell += '"';
          i++;
        } else guillemets = false;
      } else cell += c;
    } else if (c === '"' && cell === "") guillemets = true;
    else if (c === sep) {
      ligne.push(cell.trim());
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && texte[i + 1] === "\n") i++;
      fermerLigne();
    } else cell += c;
  }
  if (cell !== "" || ligne.length) fermerLigne();
  return lignes;
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function analyser<T>(texte: string, entetes: string[], valider: (c: string[]) => T | string): Analyse<T> {
  const toutes = parserCsv(texte);
  const aEntete = toutes.length > 0 && norm(toutes[0][0] ?? "") === entetes[0];
  const donnees = aEntete ? toutes.slice(1) : toutes;
  const decalage = aEntete ? 2 : 1;
  if (!donnees.length) return { lignes: [], erreurGlobale: "Le fichier ne contient aucune ligne." };
  if (donnees.length > IMPORT_MAX_LIGNES) return { lignes: [], erreurGlobale: `Trop de lignes (${IMPORT_MAX_LIGNES} maximum).` };
  const lignes = donnees.map((brute, i): LigneAnalysee<T> => {
    const r = valider(brute);
    return typeof r === "string" ? { numero: i + decalage, brute, erreur: r } : { numero: i + decalage, brute, valeur: r };
  });
  return { lignes };
}

/** Colonnes : Nom ; Email ; Cotisation ; Payée (comme l'export). Doublons d'email dans le fichier refusés. */
export function analyserAdhesions(texte: string): Analyse<Adherent> {
  const vus = new Set<string>();
  return analyser<Adherent>(texte, ["nom"], ([nom = "", email = "", montant = "", payee = ""]) => {
    const mail = email.toLowerCase();
    const cotisation = Number(montant.replace(/\s/g, "").replace(",", ".").replace("€", "") || 0);
    if (!nom) return "Nom manquant.";
    if (nom.length > 120) return "Nom trop long (120 caractères).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return "Email invalide.";
    if (!(cotisation >= 0 && cotisation < 100000)) return "Cotisation invalide.";
    if (vus.has(mail)) return "Email en double dans le fichier.";
    vus.add(mail);
    return { nom, email: mail, cotisation, payee: /^(oui|true|1|x|payee?)$/.test(norm(payee)) };
  });
}

/** Colonnes : Matériel ; Quantité (comme le formulaire : nom ≤ 200, entier ≥ 1). */
export function analyserMateriel(texte: string): Analyse<Materiel> {
  return analyser<Materiel>(texte, ["materiel", "nom"], ([nom = "", q = ""]) => {
    const quantite = Number(q.replace(/\s/g, ""));
    if (!nom) return "Nom manquant.";
    if (nom.length > 200) return "Nom trop long (200 caractères).";
    if (!Number.isInteger(quantite) || quantite < 1) return "Quantité invalide (entier ≥ 1).";
    return { nom, quantite };
  });
}
