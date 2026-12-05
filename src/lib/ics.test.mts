// Flux iCalendar public : node --test src/lib/ics.test.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import { genererIcs, SLUG_ESPACE, urlAbonnement, type EvenementPublic } from "./ics.ts";

const evt = (o: Partial<EvenementPublic> = {}): EvenementPublic => ({
  id: "abc",
  titre: "Soirée, jeux\; et plus",
  description: "Ligne 1\nLigne 2",
  lieu: "Bât. A, salle 2",
  debut: "2026-12-10T18:00:00.000Z",
  fin: "2026-12-10T21:30:00.000Z",
  asso: "BDE",
  ...o,
});
const maintenant = new Date("2026-12-05T10:00:00Z");

test("calendrier valide : enveloppe, CRLF, dates UTC", () => {
  const ics = genererIcs([evt()], "Mon espace", maintenant);
  assert.match(ics, /^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(!/[^\r]\n/.test(ics), "chaque fin de ligne est CRLF");
  assert.match(ics, /DTSTART:20261210T180000Z\r\n/);
  assert.match(ics, /DTEND:20261210T213000Z\r\n/);
  assert.match(ics, /DTSTAMP:20261205T100000Z\r\n/);
  assert.match(ics, /UID:abc@assohub-public\r\n/);
  assert.match(ics, /X-WR-CALNAME:Mon espace\r\n/);
});

test("échappement des virgules, points-virgules et retours à la ligne", () => {
  const ics = genererIcs([evt()], "x", maintenant);
  assert.match(ics, /SUMMARY:Soirée\\, jeux\\; et plus \(BDE\)/);
  assert.match(ics, /DESCRIPTION:Ligne 1\\nLigne 2/);
  assert.match(ics, /LOCATION:Bât\. A\\, salle 2/);
});

test("lieu et description absents : lignes omises ; aucun événement : calendrier vide", () => {
  const ics = genererIcs([evt({ lieu: null, description: null, asso: null })], "x", maintenant);
  assert.ok(!ics.includes("LOCATION") && !ics.includes("DESCRIPTION"));
  assert.match(ics, /SUMMARY:Soirée/);
  assert.ok(!genererIcs([], "x", maintenant).includes("BEGIN:VEVENT"));
});

test("les lignes longues sont pliées à 75 octets", () => {
  const ics = genererIcs([evt({ description: "é".repeat(200) })], "x", maintenant);
  for (const ligne of ics.split("\r\n")) assert.ok(new TextEncoder().encode(ligne).length <= 75, ligne);
});

test("urlAbonnement et slug", () => {
  assert.equal(urlAbonnement("mon-espace"), "/api/public/evenements?espace=mon-espace&format=ics");
  assert.equal(urlAbonnement("a b"), "/api/public/evenements?espace=a%20b&format=ics");
  assert.equal(urlAbonnement("x", "https://assohub.fr/"), "https://assohub.fr/api/public/evenements?espace=x&format=ics");
  assert.ok(SLUG_ESPACE.test("mon-espace-2"));
  assert.ok(!SLUG_ESPACE.test("../etc") && !SLUG_ESPACE.test("") && !SLUG_ESPACE.test("A B"));
});
