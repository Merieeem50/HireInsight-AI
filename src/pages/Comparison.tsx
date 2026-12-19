import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useData } from '../hooks/useData';
import DataTable from '../components/common/DataTable';
import { CATEGORY_LABEL } from '../utils/format';
import type { Category } from '../types';

const COLORS = ['#4a9df0', '#14213d', '#9cc9f7', '#2f86e0'];
// Comparaison limitée à UNE offre : le menu ne permet pas de mélanger des offres différentes.
export default function Comparison() {
  const { jobs, interviews, candidates } = useData();
  const [jobId, setJobId] = useState(jobs.find((j) => j.status === 'active')?.id ?? '');
  const pool = interviews.filter((i) => i.jobId === jobId && i.report).map((i) => ({ i, name: candidates.find((c) => c.id === i.candidateId)?.name ?? '?' })).sort((a, b) => b.i.report!.overall - a.i.report!.overall);
  const cats = Object.keys(CATEGORY_LABEL) as Category[];
  const data = cats.map((k) => ({ critere: CATEGORY_LABEL[k].replace('Compétences ', ''), ...Object.fromEntries(pool.map((p) => [p.name, p.i.report!.criteria[k]])) }));
  return (
    <div className="grid">
      <div className="note">Outil d'aide à la décision : les scores sont indicatifs. Seul le recruteur accepte ou refuse un candidat.</div>
      <div className="filters" style={{ margin: 0 }}><select value={jobId} onChange={(e) => setJobId(e.target.value)}>{jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select></div>
      {pool.length < 2 ? <div className="card">Il faut au moins deux entretiens terminés pour cette offre (actuellement {pool.length}).</div> : (
        <>
          <div className="grid g2">
            <div className="card"><h2>Classement</h2><DataTable rows={pool} rowKey={(p) => p.i.id} columns={[
              { header: 'Rang', render: (p) => pool.indexOf(p) + 1 }, { header: 'Candidat', render: (p) => <b>{p.name}</b> }, { header: 'Score', render: (p) => <b>{p.i.report!.overall}</b> },
              ...cats.map((k) => ({ header: CATEGORY_LABEL[k].replace('Compétences ', '').slice(0, 12), render: (p: (typeof pool)[number]) => p.i.report!.criteria[k] })),
            ]} /></div>
            <div className="card"><h2>Scores par critère</h2><div className="chart"><ResponsiveContainer><BarChart data={data}><CartesianGrid vertical={false} stroke="#e3e9f2" /><XAxis dataKey="critere" fontSize={11} /><YAxis domain={[0, 100]} fontSize={11} width={26} /><Tooltip /><Legend />{pool.map((p, n) => <Bar key={p.name} dataKey={p.name} fill={COLORS[n % COLORS.length]} radius={[3, 3, 0, 0]} />)}</BarChart></ResponsiveContainer></div></div>
          </div>
          <div className="grid g3">{pool.map((p) => <div className="card" key={p.i.id}><h2>{p.name}</h2><span className="mut">Points forts</span><ul className="l">{p.i.report!.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div>)}</div>
        </>
      )}
    </div>
  );
}
