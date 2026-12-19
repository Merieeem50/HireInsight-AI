import { useState, type FormEvent } from 'react';
import type { Job } from '../../types';
import Input from '../common/Input';
import Button from '../common/Button';
import { today, uid } from '../../utils/format';

// Formulaire de création / modification d'offre, avec validation.
export default function JobForm({ initial, onSave, onCancel }: { initial?: Job; onSave: (j: Job) => void; onCancel: () => void }) {
  const [f, setF] = useState<Job>(initial ?? { id: '', title: '', department: '', location: '', type: 'CDI', level: 'Confirmé', description: '', techSkills: '', softSkills: '', status: 'active', createdAt: today() });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof Job) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value } as Job);
  function submit(e: FormEvent) {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (f.title.trim().length < 3) x.title = 'Intitulé requis (3 caractères minimum).';
    if (!f.department.trim()) x.department = 'Département requis.';
    if (!f.location.trim()) x.location = 'Lieu requis.';
    if (f.description.trim().length < 30) x.description = 'Décrivez le poste (30 caractères minimum).';
    if (!f.techSkills.trim()) x.techSkills = 'Indiquez au moins une compétence technique.';
    if (!f.softSkills.trim()) x.softSkills = 'Indiquez au moins une compétence comportementale.';
    setErr(x);
    if (!Object.keys(x).length) onSave({ ...f, id: f.id || uid() });
  }
  return (
    <form onSubmit={submit}>
      <Input label="Intitulé du poste" value={f.title} onChange={set('title')} error={err.title} />
      <div className="grid g2">
        <Input label="Département" value={f.department} onChange={set('department')} error={err.department} />
        <Input label="Lieu" value={f.location} onChange={set('location')} error={err.location} />
        <Input as="select" label="Type de contrat" value={f.type} onChange={set('type')}>{['CDI', 'CDD', 'Stage', 'Temps partiel'].map((o) => <option key={o}>{o}</option>)}</Input>
        <Input as="select" label="Niveau d'expérience" value={f.level} onChange={set('level')}>{['Junior', 'Confirmé', 'Senior'].map((o) => <option key={o}>{o}</option>)}</Input>
      </div>
      <Input as="textarea" rows={3} label="Description du poste" value={f.description} onChange={set('description')} error={err.description} />
      <Input label="Compétences techniques (séparées par des virgules)" value={f.techSkills} onChange={set('techSkills')} error={err.techSkills} />
      <Input label="Compétences comportementales" value={f.softSkills} onChange={set('softSkills')} error={err.softSkills} />
      <div className="row sp"><Button type="button" onClick={onCancel}>Annuler</Button><Button variant="primary" type="submit">{initial ? 'Enregistrer' : "Créer l'offre"}</Button></div>
    </form>
  );
}
