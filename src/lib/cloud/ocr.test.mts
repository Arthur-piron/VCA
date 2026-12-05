// Choix OCR / texte : node --test src/lib/cloud/ocr.test.mts
import assert from "node:assert/strict";
import { test } from "node:test";
import { choisirLecture, SEUIL_TEXTE_PDF, typeImage } from "./ocr.ts";

test("une image passe toujours par l'OCR, quelle que soit la casse", () => {
  for (const ext of ["jpg", "JPEG", "png"]) {
    assert.equal(choisirLecture(ext, null, true), "ocr", ext);
    assert.equal(choisirLecture(ext, null, false), "aucune", ext);
  }
});

test("un PDF avec du texte n'utilise pas l'OCR", () => {
  assert.equal(choisirLecture("pdf", "Compte rendu de l'assemblée générale du 12 janvier.", true), "texte");
  assert.equal(choisirLecture("pdf", "Compte rendu de l'assemblée générale du 12 janvier.", false), "texte");
});

test("un PDF sans texte ou presque est traité comme un scan", () => {
  for (const texte of ["", "   \n\n ", "1\n\n2", "x".repeat(SEUIL_TEXTE_PDF - 1)]) {
    assert.equal(choisirLecture("pdf", texte, true), "ocr", JSON.stringify(texte));
    assert.equal(choisirLecture("pdf", texte, false), "aucune", JSON.stringify(texte));
  }
  assert.equal(choisirLecture("pdf", "x".repeat(SEUIL_TEXTE_PDF), true), "texte");
  assert.equal(choisirLecture("pdf", null, true), "ocr");
});

test("les autres formats n'utilisent jamais l'OCR", () => {
  for (const ext of ["docx", "md", "txt", "json", "eml"]) assert.equal(choisirLecture(ext, "", true), "texte", ext);
});

test("le type d'image vient des premiers octets, pas de l'extension", () => {
  assert.equal(typeImage(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), "image/png");
  assert.equal(typeImage(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0])), "image/jpeg");
  assert.equal(typeImage(new TextEncoder().encode("GIF89a....")), null);
  assert.equal(typeImage(new Uint8Array(0)), null);
});
