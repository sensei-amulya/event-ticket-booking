import { Router } from 'express';
import { cancelBooking, getUserBookings } from '../controllers/bookingController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/me', getUserBookings);
router.post('/:id/cancel', cancelBooking);

export default router;
