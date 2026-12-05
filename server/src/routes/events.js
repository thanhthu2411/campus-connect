import { Router } from 'express';
import { getEvent, joinEvent, leaveEvent, listUpcoming } from '../controllers/eventController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', optionalAuth, asyncHandler(listUpcoming));
router.get('/:id', optionalAuth, asyncHandler(getEvent));
router.post('/:id/join', requireAuth, asyncHandler(joinEvent));
router.delete('/:id/join', requireAuth, asyncHandler(leaveEvent));

export default router;
