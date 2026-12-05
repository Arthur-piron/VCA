/** Lien de téléchargement d'un export CSV (route /api/export/<type>). */
export function ExportCsv({ type, className = "" }: { type: string; className?: string }) {
  return (
    <a href={`/api/export/${type}`} download className={`self-start font-semibold underline ${className}`}>
      Exporter en CSV
    </a>
  );
}
