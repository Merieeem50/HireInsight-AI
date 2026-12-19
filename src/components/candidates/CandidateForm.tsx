import { useState, type FormEvent } from 'react';
import type { Candidate, Job } from '../../types';
import Input from '../common/Input';
import Button from '../common/Button';
import { today, uid } from '../../utils/format';

// Ajout manuel d'un candidat : le CV est collé sous forme de texte (version 1).
export default function CandidateForm({ jobs, onSave, onCancel }: { jobs: Job[]; onSave: (c: Candidate) => void; onCancel: () => void }) {
  const [f, setF] = useState({ name: '', email: '', phone: '', jobId: jobs[0]?.id ?? '', cvText: '', skills: '', education: '', experience: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  function submit(e: FormEvent) {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = 'Nom requis.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Adresse e-mail invalide.';
    if (!f.jobId) x.jobId = 'Choisissez une offre.';
    if (f.cvText.trim().length < 30) x.cvText = 'Collez le texte du CV (30 caractères minimum).';
    setErr(x);
    if (!Object.keys(x).length) onSave({ ...f, id: uid(), appliedAt: today(), skills: f.skills || 'À compléter', education: f.education || 'À compléter', experience: f.experience || 'À compléter' });
  }
  return (
    <form onSubmit={submit}>
      <div className="grid g2">
        <Input label="Nom complet" value={f.name} onChange={set('name')} error={err.name} />
        <Input label="E-mail" value={f.email} onChange={set('email')} error={err.email} />
        <Input label="Téléphone" value={f.phone} onChange={set('phone')} />
        <Input as="select" label="Offre d'emploi" value={f.jobId} onChange={set('jobId')} error={err.jobId}>{jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</Input>
      </div>
      <Input label="Compétences (virgules)" value={f.skills} onChange={set('skills')} />
      <Input label="Formation" value={f.education} onChange={set('education')} />
      <Input label="Expérience" value={f.experience} onChange={set('experience')} />
      <Input as="textarea" rows={5} label="CV (texte collé)" value={f.cvText} onChange={set('cvText')} error={err.cvText} />
      <div className="row sp"><Button type="button" onClick={onCancel}>Annuler</Button><Button variant="primary" type="submit">Ajouter le candidat</Button></div>
    </form>
  );
}
