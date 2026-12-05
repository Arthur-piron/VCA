export type Cellule = string | number | boolean | null | undefined;

/** Cellule CSV : guillemets doublés, apostrophe devant ce qu'un tableur lirait comme une formule. */
export function cellule(valeur: Cellule): string {
  if (valeur === null || valeur === undefined) return "";
  if (typeof valeur === "number") return Number.isFinite(valeur) ? String(valeur).replace(".", ",") : "";
  const texte = typeof valeur === "boolean" ? (valeur ? "oui" : "non") : valeur;
  const sur = /^[=+\-@\t\r]/.test(texte) ? `'${texte}` : texte;
  return /[";\r\n]/.test(sur) || sur !== texte ? `"${sur.replace(/"/g, '""')}"` : sur;
}

/** CSV UTF-8 avec BOM, séparateur « ; » (Excel FR), lignes en CRLF. */
export const versCsv = (lignes: Cellule[][]): string =>
  "\uFEFF" + lignes.map((l) => l.map(cellule).join(";")).join("\r\n") + "\r\n";
