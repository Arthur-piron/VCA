// Jeton de partage temporaire : node --test src/lib/partage.test.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import { creerJeton, DUREES_PARTAGE, estDuree, secretPartage, verifierJeton } from "./partage.ts";

const DOC = "123e4567-e89b-42d3-a456-426614174000";
const SECRET = "secret-de-test";
const T0 = Date.parse("2026-12-05T10:00:00Z");

test("un jeton valide est relu avec son document", () => {
  const jeton = creerJeton(DOC, "24h", SECRET, T0);
  const lu = verifierJeton(jeton, SECRET, T0 + 3600 * 1000);
  assert.equal(lu?.docId, DOC);
  assert.equal(lu?.exp, Math.floor((T0 + DUREES_PARTAGE["24h"]) / 1000));
});

test("le jeton expire à la durée choisie", () => {
  const court = creerJeton(DOC, "24h", SECRET, T0);
  const long = creerJeton(DOC, "7j", SECRET, T0);
  const apres25h = T0 + 25 * 3600 * 1000;
  assert.equal(verifierJeton(court, SECRET, apres25h), null);
  assert.notEqual(verifierJeton(long, SECRET, apres25h), null);
  assert.equal(verifierJeton(long, SECRET, T0 + 7 * 24 * 3600 * 1000), null);
});

test("un jeton modifié ou signé avec un autre secret est refusé", () => {
  const jeton = creerJeton(DOC, "24h", SECRET, T0);
  const [doc, exp, sig] = jeton.split(".");
  const autreDoc = "123e4567-e89b-42d3-a456-426614174999";
  assert.equal(verifierJeton(`${autreDoc}.${exp}.${sig}`, SECRET, T0), null);
  assert.equal(verifierJeton(`${doc}.${(parseInt(exp, 36) + 86400).toString(36)}.${sig}`, SECRET, T0), null);
  assert.equal(verifierJeton(`${doc}.${exp}.${sig.slice(0, -1)}${sig.endsWith("A") ? "B" : "A"}`, SECRET, T0), null);
  assert.equal(verifierJeton(jeton, "autre-secret", T0), null);
});

test("les jetons mal formés sont refusés sans lever d'erreur", () => {
  for (const mauvais of ["", "abc", "a.b", "a.b.c.d", `${DOC}..x`, `${DOC}.zzzzzzzzzzzzzz.${"A".repeat(43)}`, "x".repeat(500)]) {
    assert.equal(verifierJeton(mauvais, SECRET, T0), null, mauvais);
  }
  assert.equal(verifierJeton(creerJeton(DOC, "7j", SECRET, T0), "", T0), null);
});

test("creerJeton refuse un identifiant invalide ou un secret vide", () => {
  assert.throws(() => creerJeton("pas-un-uuid", "24h", SECRET));
  assert.throws(() => creerJeton(DOC, "24h", ""));
});

test("secretPartage : PARTAGE_SECRET d'abord, sinon dérivé de la clé service role", () => {
  assert.equal(secretPartage({ PARTAGE_SECRET: " dédié ", SUPABASE_SERVICE_ROLE_KEY: "k" }), "dédié");
  const derive = secretPartage({ SUPABASE_SERVICE_ROLE_KEY: "clé-service" });
  assert.notEqual(derive, "clé-service");
  assert.equal(derive, secretPartage({ SUPABASE_SERVICE_ROLE_KEY: "clé-service" }));
  assert.throws(() => secretPartage({}), /PARTAGE_SECRET/);
});

test("estDuree n'accepte que les durées connues", () => {
  assert.ok(estDuree("24h") && estDuree("7j"));
  assert.ok(!estDuree("30j") && !estDuree("toString") && !estDuree(undefined));
});
