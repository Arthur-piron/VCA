import { MODULES } from "@/lib/modules";

/** Liste plate de toutes les entrées du registre : pour les pages qui passent encore `liens` à AppLayout. */
export const LIENS = MODULES.map((m) => ({ href: m.routes[0], label: m.nom, icone: m.icone, aussi: m.routes.slice(1) }));
