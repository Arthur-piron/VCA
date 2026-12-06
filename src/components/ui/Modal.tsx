"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Card } from "./Card";

export function Modal({
  ouvert,
  onFermer,
  titre,
  children,
}: {
  ouvert: boolean;
  onFermer: () => void;
  titre: string;
  children: ReactNode;
}) {
  const fond = useRef<HTMLDivElement>(null);
  // Le focus entre dans la fenêtre à l'ouverture et revient au déclencheur à la fermeture.
  useEffect(() => {
    if (!ouvert) return;
    const avant = document.activeElement as HTMLElement | null;
    const premier = fond.current?.querySelector<HTMLElement>("input, select, textarea, button, [href]");
    (premier ?? fond.current?.querySelector<HTMLElement>("[role=dialog]"))?.focus();
    return () => avant?.focus?.();
  }, [ouvert]);

  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [ouvert, onFermer]);

  if (!ouvert) return null;
  return (
    <div
      ref={fond}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brun/60 p-4"
      onClick={onFermer}
    >
      <Card
        ombre
        role="dialog"
        aria-modal="true"
        aria-label={titre}
        tabIndex={-1}
        className="w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-3 text-2xl">{titre}</h2>
        {children}
      </Card>
    </div>
  );
}
