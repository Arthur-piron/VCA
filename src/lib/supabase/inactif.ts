import { schemaAbsent } from "./absent";

/** Module pas encore migré : table ou colonne absente, d'après le code d'erreur Supabase. */
export const inactif = (code?: string) => schemaAbsent({ code });
