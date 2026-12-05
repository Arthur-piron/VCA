import Link from "next/link";
import { Badge, Card, Titre } from "@/components/ui";
import { contexte } from "./commun";

type Guide = { question: string; reponse: string; href: string; roles: string[] };
const TOUS = ["admin_espace", "bureau", "ancien", "membre"];

const GUIDES: Guide[] = [
  { question: "Retrouver une information", reponse: "Pose la question à l’assistant : la réponse cite ses documents. Vérifie la source avant d’agir.", href: "/assistant", roles: TOUS },
  { question: "Lire les procédures", reponse: "Le wiki regroupe les fiches par thème, avec une recherche.", href: "/wiki", roles: TOUS },
  { question: "Voir ou créer un événement", reponse: "Un conflit de salle ou de soirée est signalé avant l’enregistrement.", href: "/evenements", roles: TOUS },
  { question: "Déposer un document", reponse: "Dans le Cloud, choisis un dossier puis un fichier. IBAN, téléphones et e-mails sont masqués.", href: "/cloud", roles: ["bureau"] },
  { question: "Préparer la passation", reponse: "Lance la passation de ton poste, coche la checklist et réponds à l’entretien guidé.", href: "/passation", roles: ["bureau", "ancien"] },
  { question: "Transmettre les accès", reponse: "Liste qui détient quoi. Aucun mot de passe n’est stocké.", href: "/cloud/acces", roles: ["bureau", "ancien"] },
  { question: "Suivre les obligations", reponse: "AG, préfecture, assurance : coche ce qui est fait avant l’échéance.", href: "/calendrier/obligations", roles: ["bureau", "admin_espace"] },
  { question: "Clôturer une passation", reponse: "Quand la checklist est terminée, le bureau désigne l’entrant et clôture.", href: "/passation/cloture", roles: ["bureau", "admin_espace"] },
];

const ROLES: Record<string, string> = { admin_espace: "admin d’espace", bureau: "membre du bureau", ancien: "ancien", membre: "membre" };

export default async function PageAide() {
  const { role } = await contexte();
  return (
    <div className="flex flex-col gap-4">
      <Titre
        icone="livre"
        sousTitre={
          <>
            Guide pour ton rôle : <Badge ton="sauge">{ROLES[role]}</Badge>
          </>
        }
      >
        Comment faire
      </Titre>
      {GUIDES.filter((g) => g.roles.includes(role)).map((g) => (
        <Card key={g.question} className="flex flex-col gap-2">
          <h2 className="text-xl">{g.question}</h2>
          <p>{g.reponse}</p>
          <Link href={g.href} className="font-semibold underline">
            Ouvrir : {g.question.toLowerCase()}
          </Link>
        </Card>
      ))}
    </div>
  );
}
