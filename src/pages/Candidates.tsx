import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../hooks/useData';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import CandidateForm from '../components/candidates/CandidateForm';
import { fmtDate, interviewOf, statusLabel } from '../utils/format';

// Liste des candidats : recherche (aussi via la barre du haut), filtres par offre et statut, ajout manuel.
export default function Candidates() {
  const { jobs, candidates, interviews, saveCandidate } = useData();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [jobId, setJobId] = useState('');
  const [status, setStatus] = useState('');
  const [adding, setAdding] = useState(false);
  const list = candidates.filter((c) => (!jobId || c.jobId === jobId) && (!status || statusLabel(interviewOf(interviews, c)) === status)
    && `${c.name} ${c.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="page-head"><div className="filters" style={{ margin: 0 }}>
        <input placeholder="Rechercher (nom, e-mail)" value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})} />
        <select value={jobId} onChange={(e) => setJobId(e.target.value)}><option value="">Toutes les offres</option>{jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Tous les statuts</option>{['CV reçu', 'Invité', 'En cours', 'Terminé', 'Interrompu'].map((s) => <option key={s}>{s}</option>)}</select>
      </div><Button variant="primary" onClick={() => setAdding(true)}>Ajouter un candidat</Button></div>
      <div className="card"><DataTable rows={list} rowKey={(c) => c.id} empty="Aucun candidat ne correspond. Modifiez les filtres ou ajoutez un candidat." columns={[
        { header: 'Candidat', render: (c) => <b>{c.name}</b> },
        { header: 'E-mail', render: (c) => <span className="mut">{c.email}</span> },
        { header: 'Poste', render: (c) => jobs.find((j) => j.id === c.jobId)?.title },
        { header: 'CV', render: (c) => <Link className="btn sm" to={`/candidats/${c.id}`}>Voir le CV</Link> },
        { header: 'Candidature', render: (c) => fmtDate(c.appliedAt) },
        { header: 'Entretien', render: (c) => <StatusBadge label={statusLabel(interviewOf(interviews, c))} /> },
        { header: 'Score IA', render: (c) => interviewOf(interviews, c)?.report?.overall ?? '—' },
        { header: '', render: (c) => <Link className="btn sm" to={`/candidats/${c.id}`}>Profil</Link> },
      ]} /></div>
      <Modal open={adding} title="Ajouter un candidat" onClose={() => setAdding(false)}>
        <CandidateForm jobs={jobs.filter((j) => j.status === 'active')} onCancel={() => setAdding(false)} onSave={(c) => { saveCandidate(c); setAdding(false); }} />
      </Modal>
    </div>
  );
}
