import { NextResponse } from "next/server";
import { schemaAbsent } from "@/lib/supabase/absent";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Tables lisibles via la RLS, filtrées sur l'utilisateur courant.
const TABLES: [string, string][] = [
  ["membres", "user_id"],
  ["taches_assignees", "responsable_id"],
  ["assistant_conversations", "user_id"],
  ["adherents", "user_id"],
  ["benevoles", "user_id"],
  ["votes", "user_id"],
  ["contacts_anciens", "user_id"],
];

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ erreur: "Non connecté" }, { status: 401 });

  const { data: profil } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const donnees: Record<string, unknown> = {};
  for (const [nom, colonne] of TABLES) {
    const table = nom === "taches_assignees" ? "taches" : nom;
    const { data, error } = await supabase.from(table).select("*").eq(colonne, user.id);
    if (error) {
      if (!schemaAbsent(error)) donnees[nom] = { erreur: "lecture impossible" };
      continue;
    }
    donnees[nom] = data;
  }

  const corps = JSON.stringify(
    { exporte_le: new Date().toISOString(), compte: { id: user.id, email: user.email, cree_le: user.created_at }, profil, donnees },
    null,
    2,
  );
  return new NextResponse(corps, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mes-donnees.json"',
      "Cache-Control": "no-store",
    },
  });
}
