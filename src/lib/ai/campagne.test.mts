// Campagne J-14/J-7/J-1 : node --test src/lib/ai/campagne.test.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import { decouperCampagne, jalonsAVenir, separateur } from "./campagne.ts";

test("seuls les jalons non passés sont proposés", () => {
  const debut = "2026-12-20T18:00:00Z";
  assert.deepEqual(jalonsAVenir(debut, new Date("2026-12-01T10:00:00Z")).map((j) => j.jalon), [14, 7, 1]);
  assert.deepEqual(jalonsAVenir(debut, new Date("2026-12-10T10:00:00Z")).map((j) => j.jalon), [7, 1]);
  assert.deepEqual(jalonsAVenir(debut, new Date("2026-12-19T23:00:00Z")).map((j) => j.jalon), [1]);
  assert.deepEqual(jalonsAVenir(debut, new Date("2026-12-20T10:00:00Z")), []);
  assert.deepEqual(jalonsAVenir("pas une date"), []);
});

test("la réponse est découpée par jalon", () => {
  const texte = `${separateur(7)}\nPost sept\n${separateur(1)}\n  Post un \n`;
  assert.deepEqual(decouperCampagne(texte, [7, 1]), { 7: "Post sept", 1: "Post un" });
});

test("un jalon manquant ou vide invalide la réponse", () => {
  assert.equal(decouperCampagne(`${separateur(7)}\nSeul`, [7, 1]), null);
  assert.equal(decouperCampagne(`${separateur(7)}\n${separateur(1)}\nA`, [7, 1]), null);
});
