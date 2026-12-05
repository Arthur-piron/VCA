/** Collecte et envoi du récap hebdomadaire (serveur uniquement, lancé par le cron du lundi). */

import { envoyerWebhook, webhookAsso } from "@/lib/discord";
import { schemaAbsent } from "@/lib/supabase/absent";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  composerRecap,
  JOURS_RECAP,
  jourParis,
  plusJours,
  type EntreesRecap,
  type Recap,
} from "./index";

export type LigneRecap = {
  asso: string;
  canal: "discord" | "email";
  statut: "envoyé" | "à envoyer" | "vide" | "non configuré" | "échec";
  erreur?: string;
  /** Aperçu du message, seulement en simulation. */
  apercu?: string;
};

type Ligne<T> = { asso_id: string } & T;

/** Lecture d'une table : absente (schéma pas migré) = aucune ligne ; autre erreur = on la remonte. */
async function lire<T>(nom: string, requete: PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }>) {
  const { data, error } = await requete;
  if (error) {
    if (schemaAbsent(error)) return [] as Ligne<T>[];
    throw new Error(`${nom}: ${error.message}`);
  }
  return (data ?? []) as Ligne<T>[];
}

const parAsso = <T>(lignes: Ligne<T>[], id: string) => lignes.filter((l) => l.asso_id === id);

async function envoyerEmails(destinataires: string[], sujet: string, texte: string) {
  const cle = process.env.RESEND_API_KEY;
  if (!cle) throw new Error("RESEND_API_KEY manquante");
  // Même expéditeur que les rappels J-7 / J-1.
  const from = process.env.RESEND_FROM || "AssoHUB <onboarding@resend.dev>";
  for (let i = 0; i < destinataires.length; i += 100) {
    const reponse = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify(destinataires.slice(i, i + 100).map((to) => ({ from, to: [to], subject: sujet, text: texte }))),
      signal: AbortSignal.timeout(10_000),
    });
    if (!reponse.ok) throw new Error(`Resend ${reponse.status}: ${(await reponse.text()).slice(0, 200)}`);
  }
}

/** Ce qui arrive dans les 7 prochains jours, pour chaque asso. */
export async function collecterRecaps(maintenant: Date): Promise<(EntreesRecap & { assoId: string; emails: string[] })[]> {
  const supabase = createAdminClient();
  const horizon = plusJours(maintenant, JOURS_RECAP);
  const fin = new Date(maintenant.getTime() + JOURS_RECAP * 86_400_000).toISOString();

  const { data: assos, error } = await supabase.from("assos").select("id, nom").order("nom");
  if (error) throw new Error(`assos: ${error.message}`);

  const [evenements, taches, echeances, bureaux] = await Promise.all([
    lire<{ titre: string; debut: string; lieu: string | null }>(
      "evenements",
      supabase.from("evenements").select("asso_id, titre, debut, lieu").gte("debut", maintenant.toISOString()).lt("debut", fin),
    ),
    lire<{ titre: string; echeance: string; profiles: { nom: string } | null }>(
      "taches",
      supabase
        .from("taches")
        .select("asso_id, titre, echeance, profiles!responsable_id(nom)")
        .neq("statut", "fait")
        .not("echeance", "is", null)
        .lte("echeance", horizon),
    ),
    lire<{ titre: string; echeance: string }>(
      "obligations_asso",
      supabase.from("obligations_asso").select("asso_id, titre, echeance").eq("fait", false).lte("echeance", horizon),
    ),
    // Le récap contient des tâches : il va au bureau, pas à tous les membres.
    lire<{ profiles: { email: string | null } | null }>(
      "membres",
      supabase.from("membres").select("asso_id, profiles(email)").eq("role", "bureau"),
    ),
  ]);

  return assos.map((a) => ({
    assoId: a.id,
    asso: a.nom,
    evenements: parAsso(evenements, a.id),
    taches: parAsso(taches, a.id).map((t) => ({ titre: t.titre, echeance: t.echeance, responsable: t.profiles?.nom ?? null })),
    echeances: parAsso(echeances, a.id),
    emails: [...new Set(parAsso(bureaux, a.id).flatMap((m) => m.profiles?.email ?? []))],
  }));
}

const message = (e: unknown) => (e instanceof Error ? e.message : "erreur inconnue").slice(0, 200);

/** Envoie le récap de chaque asso (Discord + mail au bureau). En simulation, rien ne part. */
export async function envoyerRecaps(maintenant = new Date(), { simulation = false } = {}) {
  const aujourdhui = jourParis(maintenant);
  const journal: LigneRecap[] = [];

  for (const entrees of await collecterRecaps(maintenant)) {
    const recap: Recap = composerRecap(entrees, aujourdhui);
    const ligne = (canal: LigneRecap["canal"], statut: LigneRecap["statut"], extra: Partial<LigneRecap> = {}) =>
      journal.push({ asso: entrees.asso, canal, statut, ...extra });

    if (recap.vide) {
      ligne("discord", "vide");
      continue;
    }

    // Discord : webhook de l'asso, sinon celui de la plateforme.
    try {
      const webhook = await webhookAsso(entrees.assoId);
      if (!webhook && !process.env.DISCORD_WEBHOOK_URL) ligne("discord", "non configuré");
      else if (simulation) ligne("discord", "à envoyer", { apercu: recap.discord });
      else {
        await envoyerWebhook(recap.discord, webhook);
        ligne("discord", "envoyé");
      }
    } catch (e) {
      console.error(`recap discord ${entrees.asso}:`, e);
      ligne("discord", "échec", { erreur: message(e) });
    }

    // Mail au bureau.
    try {
      if (!process.env.RESEND_API_KEY || entrees.emails.length === 0) ligne("email", "non configuré");
      else if (simulation) ligne("email", "à envoyer", { apercu: `${recap.objet} → ${entrees.emails.length} destinataire(s)` });
      else {
        await envoyerEmails(entrees.emails, recap.objet, recap.texte);
        ligne("email", "envoyé");
      }
    } catch (e) {
      console.error(`recap email ${entrees.asso}:`, e);
      ligne("email", "échec", { erreur: message(e) });
    }
  }

  const compter = (statut: LigneRecap["statut"]) => journal.filter((l) => l.statut === statut).length;
  return { simulation, envoyes: compter("envoyé"), echecs: compter("échec"), journal };
}
