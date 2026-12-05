import type { ReactNode } from "react";
import { Palette } from "@/app/recherche/Palette";
import { AppLayout } from "@/components/ui";
import { VisiteGuidee } from "@/components/visite/VisiteGuidee";
import { LIENS } from "../wiki/liens";
import { Entete } from "./Entete";

/** Cadre des pages connectées : navigation et en-tête. Serveur seulement (error.tsx garde AppLayout). */
export function Cadre({ children }: { children: ReactNode }) {
  return (
    <AppLayout liens={LIENS} entete={<Entete />}>
      <Palette />
      <VisiteGuidee />
      {children}
    </AppLayout>
  );
}
