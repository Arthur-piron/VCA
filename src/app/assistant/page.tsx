import { Onglets, Titre } from "@/components/ui";
import { requireMember } from "@/lib/auth";
import { getAssoActive } from "@/lib/espaces";
import { Chat } from "./Chat";
import { ongletsAssistant } from "./onglets";

export default async function Assistant({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const membre = await requireMember((await getAssoActive())?.id);
  return (
    <>
      <Titre icone="message" sousTitre="Pose une question : la réponse cite les documents de l'asso.">
        Assistant
      </Titre>
      <Onglets onglets={ongletsAssistant(membre.role)} actif="/assistant" label="Sections de l'assistant" />
      <Chat key={membre.assoId} questionInitiale={(q ?? "").slice(0, 300)} />
    </>
  );
}
