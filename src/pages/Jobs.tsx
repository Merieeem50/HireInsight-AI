import { useState } from 'react';
import { useData } from '../hooks/useData';
import type { Job } from '../types';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import JobForm from '../components/jobs/JobForm';
import { fmtDate, jobStatusLabel } from '../utils/format';

// Gestion des offres : recherche, filtre, création, modification, (dés)activation, archivage, suppression.
export default function Jobs() {
  const { jobs, candidates, saveJob, deleteJob } = useData();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState<Job | 'new' | null>(null);
  const list = jobs.filter((j) => (!status || j.status === status) && `${j.title} ${j.department}`.toLowerCase().includes(q.toLowerCase()));
  function remove(j: Job) {
    if (candidates.some((c) => c.jobId === j.id)) return alert('Cette offre a des candidatures : archivez-la plutôt que de la supprimer.');
    if (confirm(`Supprimer l'offre « ${j.title} » ?`)) deleteJob(j.id);
  }
  return (
    <div>
      <div className="page-head"><div className="filters" style={{ margin: 0 }}>
        <input placeholder="Rechercher une offre" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Tous les statuts</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="archived">Archivée</option></select>
      </div><Button variant="primary" onClick={() => setEditing('new')}>Créer une offre</Button></div>
      <div className="card"><DataTable rows={list} rowKey={(j) => j.id} empty="Aucune offre. Créez-en une pour recevoir des candidatures." columns={[
        { header: 'Poste', render: (j) => <><b>{j.title}</b><div className="mut">{candidates.filter((c) => c.jobId === j.id).length} candidat(s)</div></> },
        { header: 'Département', render: (j) => j.department },
        { header: 'Lieu', render: (j) => j.location },
        { header: 'Contrat', render: (j) => j.type },
        { header: 'Niveau', render: (j) => j.level },
        { header: 'Statut', render: (j) => <StatusBadge label={jobStatusLabel[j.status]} /> },
        { header: 'Créée le', render: (j) => fmtDate(j.createdAt) },
        { header: 'Actions', render: (j) => (
          <div className="row" style={{ gap: 4 }}>
            <Button small onClick={() => setEditing(j)}>Modifier</Button>
            {j.status !== 'archived' && <Button small onClick={() => saveJob({ ...j, status: j.status === 'active' ? 'inactive' : 'active' })}>{j.status === 'active' ? 'Désactiver' : 'Activer'}</Button>}
            {j.status !== 'archived' && <Button small onClick={() => saveJob({ ...j, status: 'archived' })}>Archiver</Button>}
            <Button small variant="danger" onClick={() => remove(j)}>Supprimer</Button>
          </div>) },
      ]} /></div>
      <Modal open={!!editing} title={editing === 'new' ? 'Créer une offre' : "Modifier l'offre"} onClose={() => setEditing(null)}>
        {editing && <JobForm initial={editing === 'new' ? undefined : editing} onCancel={() => setEditing(null)} onSave={(j) => { saveJob(j); setEditing(null); }} />}
      </Modal>
    </div>
  );
}
