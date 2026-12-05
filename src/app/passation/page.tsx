import Link from "next/link";
import { EtatVide, Onglets, Titre } from "@/components/ui";
import { requireMember } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAssoActive } from "@/lib/espaces";
import { Passation, type PassationData } from "./Passation";
import { Demarrer } from "./Demarrer";
import { ONGLETS_PASSATION } from "./onglets";

const LIEN = "rounded-bouton border border-brun bg-papier px-4 py-2 font-semibold hover:bg-sable";

export default async function PagePassation() {
  const asso = await getAssoActive();
  const m = await requireMember(asso?.id);
  const supabase = await createClient();
  const { data } = m.assoId
    ? await supabase.from("passations").select("id, poste, statut, checklist, entretien, fiche_poste, infos_a_transmettre").eq("asso_id", m.assoId).order("created_at", { ascending: false })
    : { data: [] };
  const passations = (data ?? []) as PassationData[];
  const peut = m.role === "bureau" || m.role === "ancien";
  return (
    <>
      <Titre
        icone="fleche"
        sousTitre="Checklist par poste, entretien guidé avec le sortant, fiche de poste."
        actions={m.role !== "membre" ? <Link className={LIEN} href="/passation/export">Exporter le guide en PDF</Link> : undefined}
      >
        Passation
      </Titre>
      <Onglets onglets={ONGLETS_PASSATION} actif="/passation" label="Passation" />
      {!peut ? (
        <EtatVide>Réservé au bureau et aux anciens.</EtatVide>
      ) : (
        <div className="flex max-w-3xl flex-col gap-6">
          <Demarrer />
          {passations.length === 0 && <EtatVide>Aucune passation en cours : choisis un poste pour commencer.</EtatVide>}
          {passations.map((p) => <Passation key={p.id} p={p} />)}
        </div>
      )}
    </>
  );
}
