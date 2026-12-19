import { Link, useParams } from 'react-router-dom';
import { useData } from '../hooks/useData';
import StatusBadge from '../components/common/StatusBadge';
import ScoreRing from '../components/reports/ScoreRing';
import { fmtDate, interviewOf, splitSkills, statusLabel } from '../utils/format';

// Fiche candidat : informations, CV écrit, compétences, historique d'entretien, synthèse IA.
export default function CandidateProfile() {
  const { id } = useParams();
  const { candidates, jobs, interviews } = useData();
  const c = candidates.find((x) => x.id === id);
  if (!c) return <div className="card">Candidat introuvable. <Link to="/candidats">Retour à la liste</Link></div>;
  const job = jobs.find((j) => j.id === c.jobId);
  const iv = interviewOf(interviews, c);
  return (
    <div className="grid">
      <Link to="/candidats" className="mut">← Retour aux candidats</Link>
      <div className="card row sp"><div className="row"><div className="avatar" style={{ width: 40, height: 40 }}>{c.name.split(' ').map((p) => p[0]).join('').slice(0, 2)}</div>
        <div><h1>{c.name}</h1><div className="mut">{c.email} · {c.phone} · Candidature du {fmtDate(c.appliedAt)}</div></div></div><StatusBadge label={statusLabel(iv)} /></div>
      <div className="grid g21">
        <div className="grid">
          <div className="card"><h2>CV (texte)</h2><p>{c.cvText}</p></div>
          <div className="card grid g2">
            <div><h2>Compétences</h2><div className="chips" style={{ marginTop: 4 }}>{splitSkills(c.skills).map((s) => <span className="badge info" key={s}>{s}</span>)}</div></div>
            <div><h2>Poste visé</h2><p>{job?.title} — {job?.department}, {job?.location}</p></div>
            <div><h2>Formation</h2><p>{c.education}</p></div>
            <div><h2>Expérience</h2><p>{c.experience}</p></div>
          </div>
        </div>
        <div className="grid" style={{ alignContent: 'start' }}>
          <div className="card"><h2>Historique d'entretien</h2>
            {iv ? <div className="act"><i className="dot" /><div>Entretien du {fmtDate(iv.date)} — <StatusBadge label={statusLabel(iv)} /><div style={{ marginTop: 4 }}><Link className="btn sm" to={`/entretiens/${iv.id}/resultat`}>Voir le détail</Link></div></div></div>
              : <p className="mut">Aucune invitation envoyée. <Link to="/entretiens" className="btn sm">Inviter</Link></p>}
          </div>
          <div className="card"><h2>Synthèse d'évaluation IA</h2>
            {iv?.report ? <div className="row" style={{ marginTop: 6 }}><ScoreRing value={iv.report.overall} size={72} /><p style={{ flex: 1 }}>{iv.report.strengths[0] ?? iv.report.summary}</p></div> : <p className="mut">La synthèse apparaît à la fin de l'entretien.</p>}
            {iv?.report && <Link className="btn primary" style={{ marginTop: 6 }} to={`/entretiens/${iv.id}/resultat`}>Voir le rapport d'évaluation</Link>}
          </div>
        </div>
      </div>
    </div>
  );
}
