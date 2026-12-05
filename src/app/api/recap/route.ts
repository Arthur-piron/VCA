import { envoyerRecaps } from "@/lib/recap/envoi";

/**
 * Cron Vercel du lundi 8 h (voir vercel.json) : récap des 7 prochains jours (événements, tâches, échéances)
 * sur Discord et par mail au bureau. Vercel envoie `Authorization: Bearer $CRON_SECRET`.
 * Pour tester : `?simulation=1` (rien n'est envoyé, aperçu des messages) et `&date=AAAA-MM-JJ` pour choisir le jour.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Non autorisé" }, { status: 401 });
  }
  const params = new URL(request.url).searchParams;
  const simulation = params.get("simulation") === "1";
  const date = params.get("date");
  // Une date choisie ne sert qu'à simuler : on n'envoie jamais un récap « comme si ».
  const maintenant = date ? new Date(`${date}T08:00:00Z`) : new Date();
  if ((date && !simulation) || Number.isNaN(maintenant.getTime())) {
    return Response.json({ error: "date=AAAA-MM-JJ s'utilise avec simulation=1" }, { status: 400 });
  }
  try {
    return Response.json({ data: await envoyerRecaps(maintenant, { simulation }) });
  } catch (erreur) {
    console.error(erreur);
    return Response.json({ error: "Échec du récap hebdomadaire" }, { status: 500 });
  }
}
