// Menu latéral : modifiez le tableau LINKS pour ajouter ou renommer des entrées.
import { NavLink } from 'react-router-dom';
const LINKS = [
  ['/', "Vue d'ensemble"], ['/offres', "Offres d'emploi"], ['/candidats', 'Candidats'], ['/entretiens', 'Entretiens'],
  ['/rapports', 'Rapports & analyses'], ['/comparaison', 'Comparaison'], ['/parametres', 'Paramètres'],
];
export default function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="logo"><img src="/logo.svg" alt="" />HireInsight AI</div>
      <nav>{LINKS.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={onNavigate}>{label}</NavLink>)}</nav>
      <div className="me">
        <div className="avatar">SM</div>
        <div style={{ flex: 1, minWidth: 0 }}><b>Sarah Mansouri</b><div className="mut" style={{ fontSize: 11 }}>Atlas Talent Group</div></div>
        <button className="btn sm" onClick={() => alert('Déconnexion (démo : pas de compte pour le moment)')}>Quitter</button>
      </div>
    </aside>
  );
}
