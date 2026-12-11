import { Router } from 'express';
import { bookTickets } from '../controllers/bookingController';
import {
  addSeats,
  createEvent,
  deleteEvent,
  listUpcomingEvents,
  searchEvents,
  seedEvents,
  updateEvent,
} from '../controllers/eventController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', listUpcomingEvents);
router.get('/search', searchEvents);
router.post('/seed', requireAdmin, seedEvents);
router.post('/', requireAdmin, createEvent);
router.put('/:id', requireAdmin, updateEvent);
router.delete('/:id', requireAdmin, deleteEvent);
router.post('/:id/add-seats', requireAdmin, addSeats);
router.post('/:id/book', bookTickets);

export default router;
