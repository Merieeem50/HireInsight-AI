// POINT D'ENTRÉE UNIQUE DE L'IA. Les pages appellent uniquement ces 4 fonctions.
// Mode choisi par VITE_AI_MODE dans le fichier .env : "mock" (simulé) ou "real" (backend -> OpenAI).
// La clé OpenAI n'est JAMAIS ici : elle se trouve dans backend/.env.
import type { Candidate, Job, QuestionItem, Report } from '../types';
import { mockQuestions, mockFollowUp, mockEvaluate, mockReport } from './mockAI';

export const AI_MODE: 'mock' | 'real' = import.meta.env.VITE_AI_MODE === 'real' ? 'real' : 'mock';
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${API}/ai/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('The AI service is unavailable.');
  return r.json() as Promise<T>;
}

export async function generateInterviewQuestions(c: Candidate, j: Job): Promise<QuestionItem[]> {
  if (AI_MODE === 'mock') return mockQuestions(c, j);
  const res = await post<{ questions: Pick<QuestionItem, 'text' | 'category'>[] }>('questions', { cvText: c.cvText, job: j });
  return res.questions.map((q, i) => ({ ...q, id: `q${i + 1}` }));
}

// Retourne null si aucune relance n'est nécessaire.
export async function generateFollowUpQuestion(question: string, answer: string): Promise<string | null> {
  if (AI_MODE === 'mock') return mockFollowUp(answer);
  return (await post<{ followUp: string | null }>('followup', { question, answer })).followUp;
}

export async function evaluateCandidateAnswer(q: QuestionItem, j: Job): Promise<{ score: number; justification: string }> {
  if (AI_MODE === 'mock') return mockEvaluate(q, j);
  return post('evaluate', { question: q, job: j });
}

export async function generateFinalReport(questions: QuestionItem[]): Promise<Report> {
  if (AI_MODE === 'mock') return mockReport(questions);
  return post<Report>('report', { questions });
}
