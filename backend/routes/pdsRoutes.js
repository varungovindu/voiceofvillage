const express = require('express');
const router = express.Router();
const { 
  getItems, 
  updateItem, 
  createBooking, 
  getBookings, 
  cancelBooking 
} = require('../controllers/pdsController');

// Items
router.get('/', getItems);
router.put('/:id', updateItem);

// Bookings
router.post('/book', createBooking);
router.get('/bookings', getBookings);
router.put('/bookings/:id/cancel', cancelBooking);

module.exports = router;
