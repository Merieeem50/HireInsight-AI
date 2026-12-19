// Tableau de bord. Les statistiques sont calculées ici (bloc "stats") ; les activités viennent de data/mockData.ts.
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useData } from '../hooks/useData';
import StatCard from '../components/dashboard/StatCard';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import { activities } from '../data/mockData';
import { fmtDate, interviewOf, statusLabel } from '../utils/format';

export default function Dashboard() {
  const { jobs, candidates, interviews } = useData();
  const stats = {
    activeJobs: jobs.filter((j) => j.status === 'active').length,
    candidates: candidates.length,
    done: interviews.filter((i) => i.status === 'termine').length,
    pending: interviews.filter((i) => i.status === 'invite' || i.status === 'en_cours').length,
  };
  const perJob = jobs.filter((j) => j.status !== 'archived').map((j) => ({ poste: j.title.slice(0, 16), Candidats: candidates.filter((c) => c.jobId === j.id).length }));
  const bands = [['0-59', 0, 59], ['60-69', 60, 69], ['70-79', 70, 79], ['80-100', 80, 100]] as const;
  const scores = interviews.flatMap((i) => (i.report ? [i.report.overall] : []));
  const dist = bands.map(([n, a, b]) => ({ tranche: n, Candidats: scores.filter((s) => s >= a && s <= b).length }));
  const recent = [...candidates].sort((a, b) => b.appliedAt.localeCompare(a.appliedAt)).slice(0, 5);
  return (
    <div className="grid">
      <div><h1>Bonjour Sarah</h1><div className="mut">Voici l'état de vos recrutements.</div></div>
      <div className="grid g4">
        <StatCard label="Offres actives" value={stats.activeJobs} />
        <StatCard label="Candidats" value={stats.candidates} />
        <StatCard label="Entretiens terminés" value={stats.done} />
        <StatCard label="Entretiens en attente" value={stats.pending} />
      </div>
      <div className="grid g21">
        <div className="card"><h2>Candidatures par offre</h2><div className="chart"><ResponsiveContainer><BarChart data={perJob}><CartesianGrid vertical={false} stroke="#e3e9f2" /><XAxis dataKey="poste" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={24} /><Tooltip /><Bar dataKey="Candidats" fill="#4a9df0" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
        <div className="card"><h2>Répartition des scores</h2><div className="chart"><ResponsiveContainer><BarChart data={dist}><CartesianGrid vertical={false} stroke="#e3e9f2" /><XAxis dataKey="tranche" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} width={24} /><Tooltip /><Bar dataKey="Candidats" fill="#2f86e0" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
      </div>
      <div className="grid g21">
        <div className="card"><div className="row sp"><h2>Candidats récents</h2><Link className="btn sm" to="/candidats">Tout voir</Link></div>
          <DataTable rows={recent} rowKey={(c) => c.id} columns={[
            { header: 'Candidat', render: (c) => <b>{c.name}</b> },
            { header: 'Poste', render: (c) => jobs.find((j) => j.id === c.jobId)?.title },
            { header: 'Date', render: (c) => fmtDate(c.appliedAt) },
            { header: 'Statut', render: (c) => <StatusBadge label={statusLabel(interviewOf(interviews, c))} /> },
            { header: 'Score IA', render: (c) => interviewOf(interviews, c)?.report?.overall ?? '—' },
            { header: '', render: (c) => <Link className="btn sm" to={`/candidats/${c.id}`}>Profil</Link> },
          ]} />
        </div>
        <div className="card"><h2>Activité récente</h2>{activities.map((a) => <div className="act" key={a.text}><i className="dot" /><div>{a.text}<div className="mut" style={{ fontSize: 11 }}>{a.time}</div></div></div>)}</div>
      </div>
    </div>
  );
}
