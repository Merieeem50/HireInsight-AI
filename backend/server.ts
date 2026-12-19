// Serveur Express : npm run server (port 3001).
import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import aiRoutes from './routes/aiRoutes';
const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/ai', aiRoutes);
app.listen(env.port, () => console.log(`Backend HireInsight sur http://localhost:${env.port} (clé OpenAI ${env.openaiKey ? 'présente' : 'ABSENTE'})`));
