// Rapport d'évaluation complet (utilisé par la page InterviewResult). Pour changer la mise en page du résultat, modifiez ce fichier.
import type { Candidate, Interview, Job } from '../../types';
import { CATEGORY_LABEL } from '../../utils/format';
import ScoreRing from './ScoreRing';
import Button from '../common/Button';

export default function ReportView({ interview, candidate, job }: { interview: Interview; candidate: Candidate; job: Job }) {
  const r = interview.report;
  if (!r) return null;
  return (
    <div className="grid">
      <div className="card row sp">
        <div className="row" style={{ gap: 14 }}>
          <ScoreRing value={r.overall} size={96} />
          <div><h1>{candidate.name}</h1><div className="mut">{job.title}</div><p style={{ maxWidth: 520 }}>{r.summary}</p></div>
        </div>
        <Button variant="primary" className="no-print" onClick={() => window.print()}>Exporter en PDF</Button>
      </div>
      <div className="grid g2">
        <div className="card"><h2 style={{ marginBottom: 8 }}>Critères d'évaluation</h2>
          {(Object.keys(r.criteria) as (keyof typeof r.criteria)[]).map((k) => (
            <div className="crit" key={k}><div className="row"><span>{CATEGORY_LABEL[k]}</span><b>{r.criteria[k]}/100</b></div><div className="bar"><i style={{ width: `${r.criteria[k]}%` }} /></div></div>
          ))}
        </div>
        <div className="card">
          <h2>Points forts</h2><ul className="l">{r.strengths.length ? r.strengths.map((s) => <li key={s}>{s}</li>) : <li className="mut">Aucun point fort marqué.</li>}</ul>
          <h2 style={{ marginTop: 10 }}>Points à améliorer</h2><ul className="l">{r.improvements.length ? r.improvements.map((s) => <li key={s}>{s}</li>) : <li className="mut">Aucun point faible marqué.</li>}</ul>
        </div>
      </div>
      <div className="card">
        <h2>Questions, réponses du candidat et justifications</h2>
        {interview.questions.map((q, i) => (
          <div className="qa" key={q.id}>
            <b>Q{i + 1}. {q.text}</b> <span className="badge">{CATEGORY_LABEL[q.category]}</span>
            <p>« {q.answer} »</p>
            {q.followUp && <p className="mut"><b>Relance :</b> {q.followUp.text} — {q.followUp.answer ? `« ${q.followUp.answer} »` : 'sans réponse'}</p>}
            <p className="mut">Note : <b>{q.score}/100</b> — {q.justification}</p>
          </div>
        ))}
      </div>
      <div className="note"><b>Évaluation finale :</b> indicateur d'aide à la décision uniquement. L'IA n'accepte ni ne refuse aucun candidat ; la décision appartient au recruteur.</div>
    </div>
  );
}
