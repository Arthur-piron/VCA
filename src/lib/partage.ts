import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Durées proposées pour un lien de partage temporaire. */
export const DUREES_PARTAGE = {
  "24h": 24 * 3600 * 1000,
  "7j": 7 * 24 * 3600 * 1000,
} as const;
export type DureePartage = keyof typeof DUREES_PARTAGE;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SIGNATURE = /^[A-Za-z0-9_-]{43}$/;

export function estDuree(valeur: unknown): valeur is DureePartage {
  return typeof valeur === "string" && Object.hasOwn(DUREES_PARTAGE, valeur);
}

/**
 * Secret de signature : PARTAGE_SECRET, sinon dérivé de la clé service role (jamais utilisée telle quelle).
 * Lève une erreur claire si rien n'est configuré.
 */
export function secretPartage(env: Record<string, string | undefined> = process.env): string {
  const dedie = env.PARTAGE_SECRET?.trim();
  if (dedie) return dedie;
  const base = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!base) throw new Error("Partage indisponible : définis PARTAGE_SECRET dans les variables d'environnement.");
  return createHash("sha256").update(`partage:${base}`).digest("hex");
}

function signer(docId: string, exp: number, secret: string): string {
  return createHmac("sha256", secret).update(`${docId}.${exp}`).digest("base64url");
}

/** Jeton sans état `<doc_id>.<expiration en base 36>.<signature HMAC-SHA256>`. */
export function creerJeton(docId: string, duree: DureePartage, secret: string, maintenant = Date.now()): string {
  if (!UUID.test(docId)) throw new Error("Identifiant de document invalide.");
  if (!secret) throw new Error("Secret de partage vide.");
  const exp = Math.floor((maintenant + DUREES_PARTAGE[duree]) / 1000);
  return `${docId.toLowerCase()}.${exp.toString(36)}.${signer(docId.toLowerCase(), exp, secret)}`;
}

/** Renvoie le document et l'expiration (secondes) si le jeton est authentique et non expiré, sinon null. */
export function verifierJeton(
  jeton: string,
  secret: string,
  maintenant = Date.now(),
): { docId: string; exp: number } | null {
  if (!secret || typeof jeton !== "string" || jeton.length > 200) return null;
  const parties = jeton.split(".");
  if (parties.length !== 3) return null;
  const [docId, expBase36, signature] = parties;
  if (!UUID.test(docId) || !/^[0-9a-z]{1,10}$/.test(expBase36) || !SIGNATURE.test(signature)) return null;
  const exp = parseInt(expBase36, 36);
  if (!Number.isSafeInteger(exp)) return null;

  const attendu = Buffer.from(signer(docId, exp, secret));
  const recu = Buffer.from(signature);
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu)) return null;
  if (exp * 1000 <= maintenant) return null;
  return { docId, exp };
}
