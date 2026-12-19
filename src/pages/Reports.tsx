import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useData } from '../hooks/useData';
import DataTable from '../components/common/DataTable';
import { CATEGORY_LABEL } from '../utils/format';
import type { Category } from '../types';

// Rapports individuels + moyenne par critère.
export default function Reports() {
  const { interviews, candidates, jobs } = useData();
  const done = interviews.filter((i) => i.report);
  const cats = Object.keys(CATEGORY_LABEL) as Category[];
  const avg = cats.map((k) => ({ critere: CATEGORY_LABEL[k].replace('Compétences ', ''), Moyenne: Math.round(done.reduce((s, i) => s + i.report!.criteria[k], 0) / (done.length || 1)) }));
  return (
    <div className="grid g21">
      <div className="card"><h2>Rapports d'évaluation</h2>
        <DataTable rows={done} rowKey={(i) => i.id} empty="Aucun rapport pour le moment." columns={[
          { header: 'Candidat', render: (i) => <b>{candidates.find((c) => c.id === i.candidateId)?.name}</b> },
          { header: 'Poste', render: (i) => jobs.find((j) => j.id === i.jobId)?.title },
          { header: 'Score', render: (i) => <b>{i.report!.overall}/100</b> },
          { header: 'Actions', render: (i) => <div className="row" style={{ gap: 4 }}><Link className="btn sm" to={`/entretiens/${i.id}/resultat`}>Ouvrir</Link><Link className="btn sm" to={`/entretiens/${i.id}/resultat?pdf=1`}>Exporter en PDF</Link></div> },
        ]} />
      </div>
      <div className="card"><h2>Moyenne par critère</h2><div className="chart"><ResponsiveContainer><BarChart data={avg} layout="vertical"><CartesianGrid horizontal={false} stroke="#e3e9f2" /><XAxis type="number" domain={[0, 100]} fontSize={11} /><YAxis type="category" dataKey="critere" width={110} fontSize={11} /><Tooltip /><Bar dataKey="Moyenne" fill="#4a9df0" radius={[0, 3, 3, 0]} /></BarChart></ResponsiveContainer></div>
        <p className="mut"><Link to="/comparaison" className="btn sm">Comparer des candidats</Link></p></div>
    </div>
  );
}
