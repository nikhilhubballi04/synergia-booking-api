// index.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json()); // parse JSON body

// In-memory data store
let bookings = [
  // sample booking (optional)
  // {
  //   id: 'uuid-1',
  //   name: 'Alice Sharma',
  //   email: 'alice@example.com',
  //   phone: '9876543210',
  //   event: 'Hackathon',
  //   createdAt: '2025-10-29T12:00:00.000Z'
  // }
];

// Helper: validate booking payload
function validateBookingPayload(payload) {
  const { name, email, phone } = payload;
  const errors = [];
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('name (string, min 2 chars) is required');
  }
  if (
    !email ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.push('valid email is required');
  }
  if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
    errors.push('phone (string) is required');
  }
  return errors;
}

/**
 * 1. GET /api/bookings - Get all event bookings
 */
app.get('/api/bookings', (req, res) => {
  res.json({
    ok: true,
    count: bookings.length,
    data: bookings,
  });
});

/**
 * 2. POST /api/bookings - Create a new booking
 * expected body: { name, email, phone, event? }
 */
app.post('/api/bookings', (req, res) => {
  const payload = req.body;
  const errors = validateBookingPayload(payload);
  if (errors.length) {
    return res.status(400).json({ ok: false, errors });
  }

  // ensure email+event uniqueness optional (simple check)
  // const duplicate = bookings.find(b => b.email === payload.email && b.event === payload.event);
  // if (duplicate) return res.status(409).json({ ok:false, message: "Booking already exists for this email & event" });

  const newBooking = {
    id: uuidv4(),
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    event: payload.event ? payload.event.trim() : 'General',
    createdAt: new Date().toISOString(),
  };

  bookings.push(newBooking);
  res.status(201).json({ ok: true, data: newBooking });
});

/**
 * 3. GET /api/bookings/:id - Get booking by ID
 */
app.get('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  const booking = bookings.find((b) => b.id === id);
  if (!booking) {
    return res.status(404).json({ ok: false, message: 'Booking not found' });
  }
  res.json({ ok: true, data: booking });
});

/**
 * 4. PUT /api/bookings/:id - Update participant details
 * Accepts partial or full update: { name?, email?, phone?, event? }
 */
app.put('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ ok: false, message: 'Booking not found' });
  }

  const updatedFields = req.body;
  // optional: validate if provided values are valid
  if (updatedFields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updatedFields.email)) {
    return res.status(400).json({ ok: false, message: 'Invalid email format' });
  }

  // merge updates (only provided fields)
  bookings[bookingIndex] = {
    ...bookings[bookingIndex],
    ...Object.fromEntries(
      Object.entries(updatedFields).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    ),
    updatedAt: new Date().toISOString(),
  };

  res.json({ ok: true, data: bookings[bookingIndex] });
});

/**
 * 5. DELETE /api/bookings/:id - Cancel a booking (delete)
 */
app.delete('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ ok: false, message: 'Booking not found' });
  }

  const [deleted] = bookings.splice(bookingIndex, 1);
  res.json({ ok: true, message: 'Booking canceled', data: deleted });
});

app.get('/', (req, res) => {
  res.send('Synergia Event Booking API — is running. Use /api/bookings');
});

app.listen(PORT, () => {
  console.log('Synergia booking API listening on http://localhost:${PORT}');
});