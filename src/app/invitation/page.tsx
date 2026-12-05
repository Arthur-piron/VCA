import Link from "next/link";
import { Alerte, Card, Envoyer, Input } from "@/components/ui";
import { Coquille } from "../connexion/Coquille";
import { accepterInvitation } from "./actions";

export const metadata = { title: "Rejoindre une asso" };

export default async function Invitation({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  return (
    <Coquille>
      <h1 className="text-3xl sm:text-4xl">
        <span className="surligne">Rejoindre une asso</span>
      </h1>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Le bureau t’a invité·e et t’a transmis un mot de passe provisoire.</li>
        <li>Saisis ton email et ce mot de passe ci-dessous.</li>
        <li>Choisis ensuite ton propre mot de passe depuis ton compte.</li>
      </ol>
      {erreur && (
        <Alerte ton="erreur">Email ou mot de passe provisoire incorrect. Demande au bureau de te renvoyer l’invitation.</Alerte>
      )}
      <Card ombre>
        <form action={accepterInvitation} className="flex flex-col gap-4">
          <Input id="email" name="email" type="email" label="Email de l'invitation" required autoComplete="email" />
          <Input id="provisoire" name="provisoire" type="password" label="Mot de passe provisoire" required autoComplete="current-password" />
          <Envoyer enCours="Connexion…">Rejoindre l’asso</Envoyer>
        </form>
      </Card>
      <p className="text-sm">
        Déjà un compte ?{" "}
        <Link href="/connexion" className="font-semibold underline underline-offset-4 hover:text-terracotta">
          Te connecter
        </Link>
      </p>
    </Coquille>
  );
}
