/** Comptes de démonstration : jamais supprimables depuis l'appli. */
const DEMO = /^(admin|sarah|mehdi|louise|hugo|tom|membre|foot|solidaire)@example\.org$/i;

export function compteDemo(email: string | null | undefined): boolean {
  return DEMO.test((email ?? "").trim());
}

/** L'e-mail retapé doit correspondre à celui du compte (casse et espaces ignorés). */
export function emailConfirme(saisi: string, email: string | null | undefined): boolean {
  const e = (email ?? "").trim().toLowerCase();
  return e !== "" && saisi.trim().toLowerCase() === e;
}
