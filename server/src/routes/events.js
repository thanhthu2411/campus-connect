import { Router } from 'express';
import { getEvent, joinEvent, leaveEvent, listUpcoming } from '../controllers/eventController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, listUpcoming);
router.get('/:id', optionalAuth, getEvent);
router.post('/:id/join', requireAuth, joinEvent);
router.delete('/:id/join', requireAuth, leaveEvent);

export default router;
