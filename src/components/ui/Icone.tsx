const TRACES = {
  accueil: "M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5",
  recherche: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l5 5",
  dossier: "M3 6h6l2 2h10v12H3Z",
  document: "M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6",
  livre: "M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1Zm0 0v14",
  message: "M4 4h16v12H9l-5 4Z",
  calendrier: "M4 6h16v15H4ZM4 10h16M8 3v5M16 3v5",
  personnes: "M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 6a3 3 0 0 1 0 6M17 14c2.5.5 4 3 4 6",
  euro: "M18 6a7 7 0 1 0 0 12M4 10h9M4 14h9",
  cle: "M8 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM11.5 11.5 20 3M16 7l3 3",
  coche: "m4 12 5 5L20 6",
  alerte: "M12 3 2 21h20ZM12 10v5M12 18h.01",
  horloge: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 3",
  plus: "M12 5v14M5 12h14",
  fleche: "M4 12h16m-6-6 6 6-6 6",
  boite: "M3 8l9-5 9 5v10l-9 5-9-5ZM3 8l9 5 9-5M12 13v10",
  poignee: "M2 11l5-4 4 1 4-2 7 6M7 17l3 2 3-1 3 1 2-3M9 13l3 2 2-2",
  coeur: "M12 20S4 15 4 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20Z",
  megaphone: "M4 9v6h3l8 4V5L7 9ZM18 9a4 4 0 0 1 0 6M7 15l1 5h3l-1-4",
  tampon: "M9 3h6v6l3 3v3H6v-3l3-3ZM5 20h14",
  carte: "M3 6h18v12H3ZM3 10h18M7 15h4",
  reglage: "M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6",
  bouclier: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z",
  cloche: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4",
};

export type NomIcone = keyof typeof TRACES;

/** Icône au trait, de la couleur du texte. Décorative : le libellé à côté porte le sens. */
export function Icone({ nom, className = "size-5" }: { nom: NomIcone; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={TRACES[nom]} />
    </svg>
  );
}
