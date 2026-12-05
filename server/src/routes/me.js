import { Router } from 'express';
import { listMyEvents } from '../controllers/eventController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/events', requireAuth, listMyEvents);

export default router;
