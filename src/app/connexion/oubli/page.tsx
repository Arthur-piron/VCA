import Link from "next/link";
import { Alerte, Card, Envoyer, Input } from "@/components/ui";
import { demanderReinitialisation } from "@/lib/auth/compte";
import { Coquille } from "../Coquille";

export const metadata = { title: "Mot de passe oublié" };

const MESSAGES: Record<string, { ton: "succes" | "erreur"; texte: string }> = {
  envoye: { ton: "succes", texte: "Si un compte existe avec cet email, un lien vient d'être envoyé. Ouvre-le dans ce navigateur." },
  limite: { ton: "erreur", texte: "Trop de demandes pour le moment. Réessaie dans une heure." },
  expire: { ton: "erreur", texte: "Ce lien n'est plus valable. Demandes-en un nouveau ci-dessous." },
};

export default async function Oubli({ searchParams }: { searchParams: Promise<{ etat?: string }> }) {
  const { etat } = await searchParams;
  const message = etat ? MESSAGES[etat] : undefined;
  return (
    <Coquille>
      <h1 className="text-3xl sm:text-4xl">
        <span className="surligne">Mot de passe oublié</span>
      </h1>
      <p>Indique l&apos;email de ton compte : on t&apos;envoie un lien pour choisir un nouveau mot de passe.</p>
      {message && <Alerte ton={message.ton}>{message.texte}</Alerte>}
      <Card ombre>
        <form action={demanderReinitialisation} className="flex flex-col gap-4">
          <Input id="email" name="email" type="email" label="Email" required autoComplete="email" />
          <Envoyer enCours="Envoi…">Recevoir un lien</Envoyer>
        </form>
      </Card>
      <Link href="/connexion" className="font-semibold underline underline-offset-4 hover:text-terracotta">
        Retour à la connexion
      </Link>
    </Coquille>
  );
}
