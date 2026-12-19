// IA SIMULÉE (mode "mock"). Aucune clé API nécessaire. Modifiez ici les questions et la logique de notation de la démo.
import type { Candidate, Job, QuestionItem, Category, Report } from '../types';
import { CATEGORY_LABEL, splitSkills } from '../utils/format';

export const mockQuestions = (c: Candidate, j: Job): QuestionItem[] => {
  const t = splitSkills(j.techSkills), s = splitSkills(j.softSkills);
  const raw: [Category, string][] = [
    ['adequation', `You are interviewing for the ${j.title} role. Based on your CV (${c.experience}), what best prepares you for this position?`],
    ['technique', `Describe a project where you used ${t[0] ?? 'your key technical skills'}. What challenges did you encounter?`],
    ['resolution', `How do you approach an unfamiliar technical problem related to ${t[1] ?? t[0] ?? 'your field'}? Please give an example.`],
    ['comportement', `Tell me about a situation where you demonstrated ${(s[0] ?? 'teamwork').toLowerCase()}.`],
  ];
  return raw.map(([category, text], i) => ({ id: `q${i + 1}`, category, text }));
};

// Ask for clarification only when the answer is short; the caller allows one follow-up per question.
export const mockFollowUp = (answer: string): string | null =>
  answer.trim().length < 200 ? 'Could you give a specific example to illustrate your answer?' : null;

export function mockEvaluate(q: QuestionItem, job: Job) {
  const text = `${q.answer ?? ''} ${q.followUp?.answer ?? ''}`.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean).length;
  const kw = splitSkills(`${job.techSkills},${job.softSkills}`).filter((k) => text.includes(k.toLowerCase())).length;
  const score = Math.round(Math.max(20, Math.min(95, 35 + Math.min(words, 80) * 0.7 + kw * 6)));
  return { score, justification: `Réponse de ${words} mots citant ${kw} compétence(s) de l'offre.` };
}

export function mockReport(questions: QuestionItem[]): Report {
  const avg = (l: QuestionItem[]) => Math.round(l.reduce((s, q) => s + (q.score ?? 0), 0) / (l.length || 1));
  const all = avg(questions);
  const cats: Category[] = ['technique', 'resolution', 'adequation', 'comportement'];
  const criteria = {} as Record<Category, number>;
  cats.forEach((c) => { const l = questions.filter((q) => q.category === c); criteria[c] = l.length ? avg(l) : all; });
  const overall = Math.round(cats.reduce((s, c) => s + criteria[c], 0) / 4);
  return {
    overall, criteria,
    strengths: cats.filter((c) => criteria[c] >= 65).map((c) => `${CATEGORY_LABEL[c]} : réponses détaillées (${criteria[c]}/100)`),
    improvements: cats.filter((c) => criteria[c] < 65).map((c) => `${CATEGORY_LABEL[c]} : réponses à approfondir (${criteria[c]}/100)`),
    summary: `Sur ${questions.length} questions, le candidat obtient ${overall}/100. Cet indicateur aide à la décision ; le recruteur reste seul décideur.`,
  };
}
