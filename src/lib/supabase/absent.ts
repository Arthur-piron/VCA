/** Codes Supabase/Postgres d'une table (42P01, PGRST205) ou colonne (42703, PGRST204) absente. */
const CODES_ABSENTS = new Set(["42P01", "PGRST205", "42703", "PGRST204"]);

/** Vrai si l'erreur vient d'un schéma pas encore migré : la fonctionnalité doit se masquer ou afficher un état vide. */
export function schemaAbsent(e: { code?: string } | null | undefined): boolean {
  return !!e?.code && CODES_ABSENTS.has(e.code);
}
