// Barre du haut : titre, fil d'Ariane, recherche (renvoie vers la page Candidats), notifications.
import { useLocation, useNavigate } from 'react-router-dom';
const TITLES: [string, string][] = [
  ['/offres', "Offres d'emploi"], ['/candidats', 'Candidats'], ['/entretiens', 'Entretiens'], ['/rapports', 'Rapports & analyses'],
  ['/comparaison', 'Comparaison des candidats'], ['/parametres', 'Paramètres'],
];
export default function Header({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const title = pathname === '/' ? "Vue d'ensemble" : TITLES.find(([p]) => pathname.startsWith(p))?.[1] ?? '';
  return (
    <header className="header">
      <button className="btn sm menu-btn" onClick={onMenu}>Menu</button>
      <div className="t"><div className="bc">Recruteur / {title}</div><h1>{title}</h1></div>
      <input placeholder="Rechercher un candidat (Entrée)" onKeyDown={(e) => e.key === 'Enter' && nav(`/candidats?q=${encodeURIComponent(e.currentTarget.value)}`)} />
      <button className="btn sm" onClick={() => alert('3 notifications : 1 rapport prêt, 1 entretien interrompu, 1 invitation en attente.')}>Alertes</button>
      <div className="avatar">SM</div>
    </header>
  );
}
