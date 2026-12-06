import { askClaude } from "./claude";

export type EvenementExtrait = {
  titre: string;
  /** AAAA-MM-JJTHH:mm (heure de Paris), vide si inconnu. */
  debut: string;
  fin: string;
  lieu: string;
  description: string;
  capacite: number | null;
};

const DATE = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/;

function dateHeure(v: unknown): string {
  const m = typeof v === "string" ? DATE.exec(v.trim()) : null;
  if (!m) return "";
  const [, a, mo, j, h, mi] = m;
  if (+mo < 1 || +mo > 12 || +j < 1 || +j > 31 || +h > 23 || +mi > 59) return "";
  return `${a}-${mo}-${j}T${h}:${mi}`;
}

const chaine = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Parseur pur et tolérant : accepte du texte autour du JSON, renvoie null si rien d'exploitable. */
export function parserEvenementTexte(brut: string): EvenementExtrait | null {
  let json: unknown;
  try {
    json = JSON.parse(brut.slice(brut.indexOf("{"), brut.lastIndexOf("}") + 1));
  } catch {
    return null;
  }
  if (!json || typeof json !== "object" || Array.isArray(json)) return null;
  const o = json as Record<string, unknown>;
  const titre = chaine(o.titre, 120);
  if (!titre) return null;
  const debut = dateHeure(o.debut);
  let fin = dateHeure(o.fin);
  if (fin && debut && fin <= debut) fin = "";
  const cap = typeof o.capacite === "number" ? o.capacite : Number(o.capacite);
  return {
    titre,
    debut,
    fin,
    lieu: chaine(o.lieu, 160),
    description: chaine(o.description, 1000),
    capacite: Number.isFinite(cap) && cap > 0 && cap < 100000 ? Math.round(cap) : null,
  };
}

const SYSTEM = `Tu extrais les infos d'un événement d'association étudiante à partir d'un texte libre.
Réponds UNIQUEMENT par un objet JSON : {"titre": string, "debut": "AAAA-MM-JJTHH:mm", "fin": "AAAA-MM-JJTHH:mm", "lieu": string, "description": string, "capacite": number}.
Utilise la date de référence pour compléter l'année (prochaine occurrence). Si la fin n'est pas donnée, laisse "fin" vide. Laisse vide ("" ou 0) tout ce qui n'est pas dans le texte : n'invente rien.`;

/** Appelle l'IA (peut lever QuotaError). Serveur uniquement. */
export async function extraireEvenementTexte(texte: string, aujourdhui = new Date().toISOString().slice(0, 10)): Promise<EvenementExtrait | null> {
  const brut = await askClaude({
    system: SYSTEM,
    maxTokens: 500,
    messages: [{ role: "user", content: `Date de référence : ${aujourdhui}\n\n${texte.slice(0, 1500)}` }],
  });
  return parserEvenementTexte(brut);
}
