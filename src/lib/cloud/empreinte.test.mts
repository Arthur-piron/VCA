import assert from "node:assert/strict";
import { test } from "node:test";
import { empreinte, messageDoublon, normaliser, trouverDoublon } from "./empreinte.ts";

test("la normalisation ignore casse, accents, ponctuation et espaces", () => {
  assert.equal(normaliser("  Compte-rendu  de l'AG,\n\nÉté 2024 !"), "compte rendu de l ag ete 2024");
});

test("deux textes équivalents ont la même empreinte, deux textes différents non", () => {
  assert.equal(empreinte("Budget 2024\r\nvoté"), empreinte("budget 2024 voté."));
  assert.notEqual(empreinte("Budget 2024"), empreinte("Budget 2025"));
  assert.match(empreinte("x"), /^[0-9a-f]{64}$/);
});

test("trouverDoublon retrouve le document existant", () => {
  const docs = [
    { id: "1", titre: "CR janvier", contenu: "Réunion du 12 janvier." },
    { id: "2", titre: "CR AG", contenu: "Assemblée générale : budget voté." },
    { id: "3", titre: "Vide", contenu: null },
  ];
  assert.equal(trouverDoublon("assemblée générale - budget voté", docs)?.titre, "CR AG");
  assert.equal(trouverDoublon("Autre texte", docs), null);
});

test("un texte vide n'est jamais un doublon", () => {
  assert.equal(trouverDoublon(" \n ", [{ id: "1", titre: "Vide", contenu: "" }]), null);
});

test("le message nomme le document déjà présent", () => {
  assert.match(messageDoublon({ titre: "CR AG" }), /déjà présent : CR AG/);
});
