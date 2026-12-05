import assert from "node:assert/strict";
import { test } from "node:test";
import { alertesPassation, dansLePreavis, joursRestants, parUrgence } from "./regles.ts";

const maintenant = new Date("2026-12-05T23:30:00Z"); // déjà le 6 à Paris

test("compte les jours à l'heure de Paris", () => {
  assert.equal(joursRestants("2026-12-08", maintenant), 2);
  assert.equal(joursRestants("2026-12-01", maintenant), -5);
});

test("signale un contrat dans son préavis et trie par urgence", () => {
  assert.equal(dansLePreavis("2027-01-05", 30, maintenant), true);
  assert.equal(dansLePreavis("2027-03-01", 30, maintenant), false);
  assert.deepEqual(parUrgence([{ reste: 3 }, { reste: -1 }]), [{ reste: -1 }, { reste: 3 }]);
});

const base = { mandats: [], passations: [], acces: [] };

test("mandat qui finit sous 30 jours sans passation : alerte ; avec passation : rien", () => {
  const mandats = [{ poste: "Président", personne: "Léa", fin: "2026-12-26" }];
  const [a, ...reste] = alertesPassation({ ...base, mandats }, maintenant);
  assert.equal(reste.length, 0);
  assert.equal(a.type, "Passation");
  assert.equal(a.reste, 20);
  assert.match(a.detail, /dans 20 jours/);
  const avec = alertesPassation(
    { ...base, mandats, passations: [{ poste: "president", statut: "terminee", fiche_poste: "x" }] },
    maintenant,
  );
  assert.deepEqual(avec, []);
});

test("mandat lointain, sans fin ou fini depuis longtemps : pas d'alerte ; fini récemment : alerte", () => {
  const mandats = [
    { poste: "Trésorier", personne: "A", fin: "2027-06-30" },
    { poste: "Secrétaire", personne: "B", fin: null },
    { poste: "Respo événements", personne: "C", fin: "2025-06-30" },
    { poste: "Vice-président", personne: "D", fin: "2026-11-20" },
  ];
  const alertes = alertesPassation({ ...base, mandats }, maintenant);
  assert.deepEqual(alertes.map((a) => a.titre), ["Vice-président (D)"]);
  assert.match(alertes[0].detail, /fini depuis 16 jours/);
});

test("accès non transmis : poste en fin de mandat ou en passation, accès transmis ignorés", () => {
  const acces = [
    { poste: "Trésorier", transfere_a: null },
    { poste: "tresorier", transfere_a: null },
    { poste: "Trésorier", transfere_a: "u1" },
    { poste: "Président", transfere_a: null },
    { poste: null, transfere_a: null },
  ];
  const passations = [{ poste: "Trésorier", statut: "en_cours" as const, fiche_poste: "ok" }];
  const alertes = alertesPassation({ ...base, passations, acces }, maintenant);
  assert.equal(alertes.length, 1);
  assert.equal(alertes[0].type, "Accès");
  assert.equal(alertes[0].detail, "2 accès non transmis");
});

test("fiche de poste vide : seulement pour une passation en cours", () => {
  const passations = [
    { poste: "Président", statut: "en_cours" as const, fiche_poste: "  \n" },
    { poste: "Trésorier", statut: "en_cours" as const, fiche_poste: null },
    { poste: "Secrétaire", statut: "en_cours" as const, fiche_poste: "Rôle : ..." },
    { poste: "Respo événements", statut: "terminee" as const, fiche_poste: null },
  ];
  const alertes = alertesPassation({ ...base, passations }, maintenant);
  assert.deepEqual(alertes.map((a) => [a.type, a.titre]), [["Fiche de poste", "Président"], ["Fiche de poste", "Trésorier"]]);
});
