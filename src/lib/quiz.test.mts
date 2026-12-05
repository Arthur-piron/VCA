// Quiz de prise de poste : node --test src/lib/quiz.test.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import { lireQuiz, type FicheQuiz } from "./quiz.ts";

const fiches: FicheQuiz[] = [{ titre: "Fiche de poste — Trésorier", contenu: "…" }, { titre: "Fiche wiki — Remboursements", contenu: "…" }];
const q = (o: Record<string, unknown> = {}) => ({ question: "Qui signe ?", choix: ["A", "B", "C", "D"], bonne: 1, explication: "Parce que.", source: 2, ...o });
const sansMelange = () => 0.999999; // Fisher-Yates : j = i à chaque pas, ordre inchangé

test("question valide : source nommée, bonne réponse conservée", () => {
  const [r] = lireQuiz(`Voici : ${JSON.stringify([q()])}`, fiches, 5, sansMelange);
  assert.equal(r.source, "Fiche wiki — Remboursements");
  assert.equal(r.choix[r.bonne], "B");
});

test("le mélange garde la bonne réponse associée au bon libellé", () => {
  for (let i = 0; i < 20; i++) {
    const [r] = lireQuiz(JSON.stringify([q()]), fiches);
    assert.equal(r.choix[r.bonne], "B");
    assert.deepEqual([...r.choix].sort(), ["A", "B", "C", "D"]);
  }
});

test("questions invalides écartées", () => {
  const brut = JSON.stringify([
    q({ choix: ["A", "B", "C"] }), // 3 choix
    q({ choix: ["A", "A", "C", "D"] }), // doublon
    q({ bonne: 4 }),
    q({ bonne: "1" }),
    q({ source: 9 }), // fiche inexistante (plusieurs fiches)
    q({ question: "  " }),
    null,
    q({ question: "Bonne" }),
  ]);
  const r = lireQuiz(brut, fiches);
  assert.deepEqual(r.map((x) => x.question), ["Bonne"]);
});

test("une seule fiche : source déduite quand l'IA l'omet", () => {
  const [r] = lireQuiz(JSON.stringify([q({ source: undefined })]), [fiches[0]]);
  assert.equal(r.source, fiches[0].titre);
});

test("plafond du nombre de questions", () => {
  assert.equal(lireQuiz(JSON.stringify(Array.from({ length: 8 }, () => q())), fiches, 5).length, 5);
});

test("réponse illisible ou vide : erreur", () => {
  assert.throws(() => lireQuiz("désolé, je ne peux pas", fiches));
  assert.throws(() => lireQuiz("[pas du json]", fiches));
  assert.throws(() => lireQuiz("[]", fiches));
});
