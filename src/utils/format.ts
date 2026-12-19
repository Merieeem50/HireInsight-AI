import type { Category, Candidate, Interview } from '../types';
export const uid = () => Math.random().toString(36).slice(2, 8);
export const today = () => new Date().toISOString().slice(0, 10);
export const fmtDate = (d: string) => new Date(d).toLocaleDateString('fr-FR');
export const CATEGORY_LABEL: Record<Category, string> = {
  technique: 'Compétences techniques', resolution: 'Résolution de problèmes',
  adequation: "Adéquation au poste", comportement: 'Compétences comportementales',
};
export const jobStatusLabel = { active: 'Active', inactive: 'Inactive', archived: 'Archivée' };
const IV_LABEL = { invite: 'Invité', en_cours: 'En cours', termine: 'Terminé', interrompu: 'Interrompu' };
export const interviewOf = (list: Interview[], c: Candidate) => list.find((i) => i.candidateId === c.id);
export const statusLabel = (i?: Interview) => (i ? IV_LABEL[i.status] : 'CV reçu');
export const splitSkills = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
