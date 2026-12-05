import { createHash } from "node:crypto";

/** Document déjà en mémoire, réduit à ce qu'il faut pour le comparer. */
export type DocumentConnu = { id: string; titre: string; contenu: string | null };

/**
 * Texte réduit à l'essentiel : casse, accents, ponctuation, espaces et retours à la ligne
 * ne changent pas l'identité d'un document (un même CR exporté deux fois reste le même).
 */
export function normaliser(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** SHA-256 (hexadécimal) du texte normalisé. */
export function empreinte(texte: string): string {
  return createHash("sha256").update(normaliser(texte), "utf8").digest("hex");
}

/** Premier document dont le texte a la même empreinte ; null si le texte est vide ou inconnu. */
export function trouverDoublon(texte: string, documents: DocumentConnu[]): DocumentConnu | null {
  if (!normaliser(texte)) return null;
  const cible = empreinte(texte);
  return documents.find((doc) => doc.contenu && empreinte(doc.contenu) === cible) ?? null;
}

/** Message affiché à l'utilisateur quand le fichier existe déjà. */
export function messageDoublon(doc: Pick<DocumentConnu, "titre">): string {
  return `Ce fichier est déjà présent : ${doc.titre}`;
}
