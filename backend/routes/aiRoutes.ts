import { Router } from 'express';
import { questions, followUp, evaluate, report } from '../controllers/aiController';
const router = Router();
router.post('/questions', questions);
router.post('/followup', followUp);
router.post('/evaluate', evaluate);
router.post('/report', report);
export default router;
