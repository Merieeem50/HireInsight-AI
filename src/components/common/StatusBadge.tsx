// Pastille de statut colorée. Ajoutez un libellé dans COLORS pour lui donner une couleur.
const COLORS: Record<string, string> = {
  Active: 'ok', Terminé: 'ok', Invité: 'info', 'En cours': 'wa', Interrompu: 'er', Archivée: 'er', Inactive: 'wa',
};
export default function StatusBadge({ label }: { label: string }) {
  return <span className={`badge ${COLORS[label] ?? ''}`}>{label}</span>;
}
