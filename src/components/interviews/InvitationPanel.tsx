import { useState } from 'react';
import { useData } from '../../hooks/useData';
import Button from '../common/Button';
import { today, uid } from '../../utils/format';

// Création d'une invitation : on choisit l'offre, puis un candidat de CETTE offre. L'envoi d'e-mail n'est pas branché : on copie le lien.
export default function InvitationPanel() {
  const { jobs, candidates, interviews, saveInterview } = useData();
  const [jobId, setJobId] = useState('');
  const [candId, setCandId] = useState('');
  const [link, setLink] = useState('');
  const available = candidates.filter((c) => c.jobId === jobId && !interviews.some((i) => i.candidateId === c.id));
  const cand = candidates.find((c) => c.id === candId);
  function create() {
    if (!cand) return;
    const id = uid();
    saveInterview({ id, candidateId: cand.id, jobId: cand.jobId, date: today(), status: 'invite', questions: [] });
    setLink(`${window.location.origin}/entretien/${id}`);
    setCandId('');
  }
  return (
    <div className="card" style={{ marginBottom: 10 }}>
      <h2>Inviter un candidat à l'entretien</h2>
      <div className="filters" style={{ marginTop: 8, marginBottom: 0 }}>
        <select value={jobId} onChange={(e) => { setJobId(e.target.value); setCandId(''); }}><option value="">Choisir l'offre</option>{jobs.filter((j) => j.status === 'active').map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select>
        <select value={candId} onChange={(e) => setCandId(e.target.value)}><option value="">Choisir le candidat</option>{available.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <input readOnly value={cand?.email ?? ''} placeholder="E-mail du candidat" />
        <Button variant="primary" disabled={!cand} onClick={create}>Créer l'invitation</Button>
      </div>
      {link && <div className="note" style={{ marginTop: 8, marginBottom: 0 }}>Lien personnel créé : <a href={link} target="_blank" rel="noreferrer"><b>{link}</b></a> (l'envoi par e-mail n'est pas encore branché).</div>}
    </div>
  );
}
