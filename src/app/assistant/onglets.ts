/** Onglets de l'assistant. Les questions sans réponse ne s'adressent qu'au bureau et aux anciens. */
export function ongletsAssistant(role: string) {
  const onglets = [{ href: "/assistant", label: "Discuter" }];
  if (role === "bureau" || role === "ancien") onglets.push({ href: "/assistant/questions", label: "Questions sans réponse" });
  onglets.push({ href: "/assistant/modeles", label: "Modèles" });
  return onglets;
}
