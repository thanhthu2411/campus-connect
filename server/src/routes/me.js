import { Router } from 'express';
import { listMyEvents } from '../controllers/eventController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/events', requireAuth, asyncHandler(listMyEvents));

export default router;
