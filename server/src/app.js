const express = require('express');
const cors = require('cors');
const requireAuth = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const readingRoutes = require('./routes/readings');
const reportRoutes = require('./routes/reports');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/readings', readingRoutes);
app.use('/api/reports', reportRoutes);

// quick protected route to confirm the token works
app.get('/api/me', requireAuth, (req, res) => res.json({ id: req.user.id }));

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

// last-resort error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

module.exports = app;
