// Choix entre lecture du texte et OCR (Gemini) : logique pure, testée sans réseau.

export type TypeImage = "image/jpeg" | "image/png";

/** Extensions d'images lues par OCR. */
export const IMAGES: Record<string, TypeImage> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };

/** Un PDF dont la couche de texte porte moins de caractères que cela est traité comme un scan. */
export const SEUIL_TEXTE_PDF = 20;

export type Lecture = "texte" | "ocr" | "aucune";

const sansEspaces = (texte: string) => texte.replace(/\s/g, "").length;

/**
 * Comment lire un fichier : `texte` (extraction normale), `ocr` (envoi à Gemini) ou `aucune` (OCR nécessaire
 * mais indisponible). `texteExtrait` n'est utile que pour les PDF.
 */
export function choisirLecture(extension: string, texteExtrait: string | null, ocrDispo: boolean): Lecture {
  const ext = extension.toLowerCase();
  const besoinOcr = Object.hasOwn(IMAGES, ext) || (ext === "pdf" && sansEspaces(texteExtrait ?? "") < SEUIL_TEXTE_PDF);
  if (!besoinOcr) return "texte";
  return ocrDispo ? "ocr" : "aucune";
}

/** Type réel d'une image d'après ses premiers octets (une extension ne prouve rien), ou null. */
export function typeImage(data: Uint8Array): TypeImage | null {
  if (data.length > 8 && data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47) return "image/png";
  if (data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  return null;
}

/** L'OCR passe par la clé Gemini du serveur. */
export const ocrDisponible = () => Boolean(process.env.GEMINI_API_KEY);
