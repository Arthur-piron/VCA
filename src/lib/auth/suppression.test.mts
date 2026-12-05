import assert from "node:assert/strict";
import { test } from "node:test";
import { compteDemo, emailConfirme } from "./suppression.ts";

test("les comptes de démo sont protégés", () => {
  for (const p of ["admin", "sarah", "mehdi", "louise", "hugo", "tom", "membre", "foot", "solidaire"]) {
    assert.equal(compteDemo(`${p}@example.org`), true);
  }
  assert.equal(compteDemo(" Admin@Example.org "), true);
});

test("les autres comptes ne sont pas protégés", () => {
  assert.equal(compteDemo("jean@example.org"), false);
  assert.equal(compteDemo("admin@example.com"), false);
  assert.equal(compteDemo("xadmin@example.org"), false);
  assert.equal(compteDemo(null), false);
});

test("confirmation par e-mail", () => {
  assert.equal(emailConfirme(" Jean@x.fr ", "jean@x.fr"), true);
  assert.equal(emailConfirme("autre@x.fr", "jean@x.fr"), false);
  assert.equal(emailConfirme("", ""), false);
});
