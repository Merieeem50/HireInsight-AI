// Seul endroit qui parle à OpenAI. Demande une réponse JSON.
import { env } from '../config/env';
export async function askJson(system: string, user: string): Promise<any> {
  if (!env.openaiKey) throw new Error('OpenAI is not configured. Set OPENAI_API_KEY in backend/.env.');
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.openaiKey}` },
    body: JSON.stringify({ model: env.model, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
  });
  if (!r.ok) throw new Error(`OpenAI returned an error (${r.status}).`);
  const d: any = await r.json();
  return JSON.parse(d.choices[0].message.content);
}
