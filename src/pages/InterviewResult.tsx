import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useData } from '../hooks/useData';
import ReportView from '../components/reports/ReportView';
import StatusBadge from '../components/common/StatusBadge';
import { statusLabel } from '../utils/format';

// Résultat d'un entretien (rapport complet si terminé, sinon progression). ?pdf=1 ouvre directement l'impression/PDF.
export default function InterviewResult() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { interviews, candidates, jobs } = useData();
  const iv = interviews.find((i) => i.id === id);
  const cand = candidates.find((c) => c.id === iv?.candidateId);
  const job = jobs.find((j) => j.id === iv?.jobId);
  useEffect(() => { if (params.get('pdf') && iv?.report) setTimeout(() => window.print(), 400); }, []);
  if (!iv || !cand || !job) return <div className="card">Entretien introuvable. <Link to="/entretiens">Retour</Link></div>;
  const done = iv.questions.filter((q) => q.answer && (!q.followUp || q.followUp.answer)).length;
  return (
    <div className="grid">
      <Link to="/entretiens" className="mut no-print">← Retour aux entretiens</Link>
      {iv.report ? <ReportView interview={iv} candidate={cand} job={job} /> : (
        <div className="card">
          <div className="row sp"><h1>{cand.name} — {job.title}</h1><StatusBadge label={statusLabel(iv)} /></div>
          <p className="mut">Pas de rapport : l'entretien n'est pas terminé. Progression : {done}/{iv.questions.length || '—'} questions.</p>
          {iv.questions.filter((q) => q.answer).map((q) => <div className="qa" key={q.id}><b>{q.text}</b><p>« {q.answer} »</p></div>)}
        </div>
      )}
    </div>
  );
}
