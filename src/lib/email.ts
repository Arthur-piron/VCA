/** Envoi d'emails via Resend (serveur uniquement). */

/** Un email par personne : les adresses ne sont pas partagées. 100 max par lot. */
export async function envoyerEmails(destinataires: string[], sujet: string, texte: string) {
  const cle = process.env.RESEND_API_KEY;
  if (!cle) throw new Error("RESEND_API_KEY manquante");
  const from = process.env.RESEND_FROM || "AssoHUB <onboarding@resend.dev>";
  for (let i = 0; i < destinataires.length; i += 100) {
    const reponse = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify(
        destinataires.slice(i, i + 100).map((to) => ({ from, to: [to], subject: sujet, text: texte })),
      ),
      signal: AbortSignal.timeout(10_000),
    });
    if (!reponse.ok) throw new Error(`Resend ${reponse.status}: ${(await reponse.text()).slice(0, 200)}`);
  }
}
