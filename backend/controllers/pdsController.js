const db = require('../config/db');

// --- PDS ITEMS ---

// Get all PDS items
const getItems = async (req, res) => {
  try {
    const [items] = await db.query('SELECT * FROM pds_items');
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update a PDS item (Dealer Only)
const updateItem = async (req, res) => {
  const { id } = req.params;
  const { quantity, price, availability } = req.body;

  try {
    await db.query(
      'UPDATE pds_items SET quantity = ?, price = ?, availability = ? WHERE id = ?',
      [quantity, price, availability, id]
    );
    res.json({ message: 'Item updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// --- BOOKINGS ---

// Create a booking
const createBooking = async (req, res) => {
  const { userId, item, quantity, date, timeSlot } = req.body;
  
  if (!userId || !item || !quantity || !date || !timeSlot) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const bookingId = "PDS" + Math.floor(Math.random() * 100000);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const qrData = `${userId}-${item}-${date}-${timeSlot}`;

    await db.query(
      `INSERT INTO pds_bookings 
      (id, user_id, item, quantity, date, time_slot, status, otp, qr_data) 
      VALUES (?, ?, ?, ?, ?, ?, 'BOOKED', ?, ?)`,
      [bookingId, userId, item, quantity, date, timeSlot, otp, qrData]
    );

    res.status(201).json({ message: 'Slot booked successfully', bookingId, otp, qrData });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get bookings (If userId provided, only theirs. Otherwise, all - for dealer)
const getBookings = async (req, res) => {
  const { userId } = req.query;

  try {
    if (userId) {
      // Villager fetching their own bookings
      const [bookings] = await db.query(
        'SELECT * FROM pds_bookings WHERE user_id = ? ORDER BY created_at DESC', 
        [userId]
      );
      res.json(bookings);
    } else {
      // Dealer fetching all bookings with user details
      const [bookings] = await db.query(`
        SELECT pb.*, u.name as user_name 
        FROM pds_bookings pb 
        JOIN users u ON pb.user_id = u.id 
        ORDER BY pb.date DESC, pb.time_slot ASC
      `);
      res.json(bookings);
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Cancel booking
const cancelBooking = async (req, res) => {
  const { id } = req.params;

  try {
    await db.query("UPDATE pds_bookings SET status = 'CANCELLED' WHERE id = ?", [id]);
    res.json({ message: 'Booking cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = {
  getItems,
  updateItem,
  createBooking,
  getBookings,
  cancelBooking
};
