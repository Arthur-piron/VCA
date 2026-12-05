import { createAdminClient } from "@/lib/supabase/admin";
import { schemaAbsent } from "@/lib/supabase/absent";
import { askClaude } from "./claude";

const SYSTEM = `Tu résumes un document d'une association étudiante en 1 à 2 phrases en français (180 caractères environ).
Dis de quoi il parle et l'information clé (chiffre, date, décision). N'invente rien, ne recopie aucun mot de passe ni IBAN.
Réponds uniquement par le résumé.`;

/**
 * Résume un document (texte déjà masqué) et l'enregistre dans documents.resume. Serveur uniquement.
 * Renvoie null, sans appeler l'IA, si la colonne n'existe pas encore (migration pas appliquée) ou si le document est vide.
 */
export async function resumerDocument(documentId: string): Promise<string | null> {
  const supabase = createAdminClient();
  const sonde = await supabase.from("documents").select("resume").eq("id", documentId).maybeSingle();
  if (schemaAbsent(sonde.error)) return null;
  if (sonde.error) throw new Error(`documents.resume: ${sonde.error.message}`);

  const { data: doc } = await supabase.from("documents").select("titre, contenu").eq("id", documentId).maybeSingle();
  if (!doc?.contenu?.trim()) return null;
  const resume = (
    await askClaude({
      system: SYSTEM,
      maxTokens: 150,
      messages: [{ role: "user", content: `Titre : ${doc.titre}\n\n${doc.contenu.slice(0, 6000)}` }],
    })
  )
    .trim()
    .slice(0, 400);
  const { error } = await supabase.from("documents").update({ resume }).eq("id", documentId);
  if (schemaAbsent(error)) return null;
  if (error) throw new Error(`documents.resume: ${error.message}`);
  return resume;
}
