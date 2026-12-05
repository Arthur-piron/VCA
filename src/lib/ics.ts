// Logique pure : flux iCalendar (RFC 5545) des événements publics, et lien d'abonnement.

export type EvenementPublic = {
  id: string;
  titre: string;
  description: string | null;
  lieu: string | null;
  debut: string;
  fin: string;
  asso: string | null;
};

const horodatage = (iso: string | Date) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");

const echapper = (texte: string) =>
  texte.replace(/\\/g, "\\\\").replace(/([;,])/g, "\\$1").replace(/\r\n|\r|\n/g, "\\n");

/** Lignes limitées à 75 octets, la suite commençant par une espace. */
function plier(ligne: string) {
  const morceaux = [""];
  let octets = 0;
  const encodeur = new TextEncoder();
  for (const c of ligne) {
    const taille = encodeur.encode(c).length;
    if (octets + taille > 75) {
      morceaux.push(" ");
      octets = 1;
    }
    morceaux[morceaux.length - 1] += c;
    octets += taille;
  }
  return morceaux.join("\r\n");
}

/** Flux .ics (fins de ligne CRLF). Les dates sont écrites en UTC. */
export function genererIcs(evenements: EvenementPublic[], nom = "AssoHUB", maintenant = new Date()): string {
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AssoHUB//Evenements publics//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${echapper(nom)}`,
    ...evenements.flatMap((e) => [
      "BEGIN:VEVENT",
      `UID:${e.id}@assohub-public`,
      `DTSTAMP:${horodatage(maintenant)}`,
      `DTSTART:${horodatage(e.debut)}`,
      `DTEND:${horodatage(e.fin)}`,
      `SUMMARY:${echapper(e.asso ? `${e.titre} (${e.asso})` : e.titre)}`,
      ...(e.lieu ? [`LOCATION:${echapper(e.lieu)}`] : []),
      ...(e.description ? [`DESCRIPTION:${echapper(e.description)}`] : []),
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return lignes.map(plier).join("\r\n") + "\r\n";
}

/** Slug d'espace accepté dans l'URL : minuscules, chiffres et tirets. */
export const SLUG_ESPACE = /^[a-z0-9][a-z0-9-]{0,63}$/;

/**
 * Lien d'abonnement au calendrier public d'un espace. Chemin relatif ; avec `origine` (ex. `window.location.origin`)
 * on obtient une URL absolue, à passer en `webcal://` pour ouvrir l'appli agenda.
 */
export function urlAbonnement(espaceSlug: string, origine = ""): string {
  return `${origine.replace(/\/$/, "")}/api/public/evenements?espace=${encodeURIComponent(espaceSlug)}&format=ics`;
}
