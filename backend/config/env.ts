// Lit backend/.env (clé OpenAI, modèle, port). Ce fichier n'est jamais envoyé au navigateur.
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });
export const env = { port: Number(process.env.PORT ?? 3001), openaiKey: process.env.OPENAI_API_KEY ?? '', model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini' };
