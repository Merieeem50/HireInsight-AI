// Les 4 actions IA. Modifiez les consignes (prompts) ici pour changer le comportement de l'IA réelle.
import type { Request, Response } from 'express';
import { askJson } from '../services/openaiService';

const EN = 'Reply only in English and valid JSON.';
const FR = 'Réponds uniquement en français et en JSON valide.';
const wrap = (fn: (b: any) => Promise<unknown>) => async (req: Request, res: Response) => {
  try { res.json(await fn(req.body)); } catch (e) { res.status(500).json({ error: (e as Error).message }); }
};

export const questions = wrap((b) => askJson(
  `You are a recruitment interviewer. Generate 4 interview questions tailored to the candidate's CV and the job description. Use one category per question, chosen from these exact values: technique, resolution, adequation, comportement. ${EN} Format: {"questions":[{"text":"...","category":"..."}]}`,
  `CV: ${b.cvText}\nJob: ${JSON.stringify(b.job)}`));

export const followUp = wrap((b) => askJson(
  `If the answer needs clarification, ask at most ONE concise follow-up question; otherwise return null. ${EN} Format: {"followUp":"..."|null}`,
  `Question: ${b.question}\nAnswer: ${b.answer}`));

export const evaluate = wrap((b) => askJson(
  `Évalue la réponse du candidat sur 100 par rapport à l'offre, avec une justification basée uniquement sur la réponse. ${FR} Format : {"score":0,"justification":"..."}`,
  `Offre : ${JSON.stringify(b.job)}\nQuestion : ${JSON.stringify(b.question)}`));

export const report = wrap((b) => askJson(
  `Produis le rapport final à partir des questions notées. ${FR} Format : {"overall":0,"criteria":{"technique":0,"resolution":0,"adequation":0,"comportement":0},"strengths":["..."],"improvements":["..."],"summary":"..."}. Le score est une aide à la décision, jamais une décision.`,
  JSON.stringify(b.questions)));
