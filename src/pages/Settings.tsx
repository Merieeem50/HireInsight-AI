import { useState } from 'react';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { AI_MODE } from '../services/aiService';

// Paramètres (version 1 : formulaires non persistés, à relier au backend plus tard).
export default function Settings() {
  const [saved, setSaved] = useState(false);
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };
  return (
    <div className="grid g2">
      <div className="card"><h2 style={{ marginBottom: 8 }}>Profil du recruteur</h2><Input label="Nom complet" defaultValue="Sarah Mansouri" /><Input label="E-mail" defaultValue="sarah@atlastalent.com" /><Button variant="primary" onClick={save}>Enregistrer</Button> {saved && <span className="badge ok">Enregistré</span>}</div>
      <div className="card"><h2 style={{ marginBottom: 8 }}>Informations de l'entreprise</h2><Input label="Nom de l'entreprise" defaultValue="Atlas Talent Group" /><Input label="Secteur" defaultValue="Services de recrutement" /><Button variant="primary" onClick={save}>Enregistrer</Button></div>
      <div className="card"><h2 style={{ marginBottom: 8 }}>Compte</h2><Input type="password" label="Mot de passe actuel" /><Input type="password" label="Nouveau mot de passe" /><Button onClick={save}>Changer le mot de passe</Button></div>
      <div className="card"><h2>Configuration de l'IA</h2><p>Mode actuel : <span className="badge info">{AI_MODE === 'mock' ? 'Simulé (mock)' : 'Réel (OpenAI via backend)'}</span></p>
        <p className="mut">Pour changer de mode, modifiez <code>VITE_AI_MODE</code> dans le fichier <code>.env</code>. La clé OpenAI se place dans <code>backend/.env</code> (voir le README).</p></div>
    </div>
  );
}
