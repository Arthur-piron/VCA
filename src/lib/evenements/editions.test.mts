// Éditions précédentes d'un événement : node --test src/lib/evenements/editions.test.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import { motsDuTitre, proximiteTitres, trouverEditionsPrecedentes } from "./editions.ts";

const ev = (id: string, titre: string, debut: string, asso_id = "a1") => ({ id, titre, asso_id, debut });
const maintenant = new Date("2026-12-05T12:00:00Z");
const courant = ev("c", "Gala de printemps 2027", "2027-04-10T19:00:00Z");

test("motsDuTitre ignore année, numéro d'édition, accents et mots vides", () => {
  assert.deepEqual(motsDuTitre("Gala de l'ESN — 3e édition 2025"), ["gala", "esn"]);
  assert.deepEqual(motsDuTitre("Soirée d'Intégration IV"), ["soiree", "integration"]);
  assert.deepEqual(motsDuTitre("2025"), []);
});

test("proximiteTitres : même événement d'une année à l'autre, pas deux événements différents", () => {
  assert.equal(proximiteTitres("Gala 2025", "Gala 2026"), 1);
  assert.ok(proximiteTitres("Gala de printemps 2026", "Gala de printemps 2027") >= 0.5);
  assert.ok(proximiteTitres("Soirée jeux", "Soirée cinéma") < 0.5);
  assert.equal(proximiteTitres("2025", "2026"), 0);
});

test("trouve les éditions passées de la même asso, de la plus récente à la plus ancienne", () => {
  const candidats = [
    ev("1", "Gala de printemps 2025", "2025-04-12T19:00:00Z"),
    ev("2", "Gala de printemps 2026", "2026-04-11T19:00:00Z"),
    ev("3", "Gala de printemps 2024", "2024-04-13T19:00:00Z"),
  ];
  assert.deepEqual(trouverEditionsPrecedentes(courant, candidats, maintenant).map((e) => e.id), ["2", "1", "3"]);
});

test("exclut autre asso, titre éloigné, l'événement lui-même et les dates à venir", () => {
  const candidats = [
    courant,
    ev("autre-asso", "Gala de printemps 2026", "2026-04-11T19:00:00Z", "a2"),
    ev("autre-titre", "Tournoi de jeux 2026", "2026-04-11T19:00:00Z"),
    ev("avenir", "Gala de printemps 2026b", "2027-01-05T19:00:00Z"), // pas encore passé à `maintenant`
    ev("apres", "Gala de printemps 2028", "2028-04-10T19:00:00Z"),
  ];
  assert.deepEqual(trouverEditionsPrecedentes(courant, candidats, maintenant), []);
});

test("un événement courant déjà passé ne retient que ce qui l'a précédé", () => {
  const passe = ev("p", "Gala 2026", "2026-04-11T19:00:00Z");
  const candidats = [ev("avant", "Gala 2025", "2025-04-12T19:00:00Z"), ev("apres", "Gala 2026 bis", "2026-09-01T19:00:00Z")];
  assert.deepEqual(trouverEditionsPrecedentes(passe, candidats, maintenant).map((e) => e.id), ["avant"]);
});

test("respecte la limite max", () => {
  const candidats = [2021, 2022, 2023, 2024, 2025].map((a) => ev(String(a), `Gala ${a}`, `${a}-04-10T19:00:00Z`));
  assert.deepEqual(trouverEditionsPrecedentes(courant, candidats, maintenant, 2).map((e) => e.id), ["2025", "2024"]);
});
