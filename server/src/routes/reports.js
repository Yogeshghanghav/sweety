const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const { isValidDateString, todayString } = require('../validators/reading');
const { monthToDateRange, previousMonthRange } = require('../utils/dateRange');

const router = express.Router();

router.use(requireAuth);

// highest, lowest, average (1 decimal) and count for one user between two dates (inclusive)
async function getSummary(userId, from, to) {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS count,
            MAX(value) AS highest,
            MIN(value) AS lowest,
            ROUND(AVG(value), 1) AS average
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to]
  );
  const row = result.rows[0];

  if (row.count === 0) {
    return { empty: true, count: 0, highest: null, lowest: null, average: null };
  }
  // ROUND() on a numeric column comes back from pg as a string, so convert it
  return { empty: false, count: row.count, highest: row.highest, lowest: row.lowest, average: Number(row.average) };
}

// Reads ?date=YYYY-MM-DD (defaults to today). Sends the error itself and returns null if invalid.
function getSelectedDate(req, res) {
  const date = req.query.date || todayString();
  if (!isValidDateString(date)) {
    res.status(400).json({ errors: { date: 'Please choose a valid date.' } });
    return null;
  }
  return date;
}

// GET /api/reports/daily?date=2026-10-15
router.get('/daily', async (req, res, next) => {
  try {
    const date = getSelectedDate(req, res);
    if (!date) return;

    const summary = await getSummary(req.user.id, date, date);
    // the daily report also lists each reading with its slot
    const readings = await pool.query(
      `SELECT id, reading_date AS date, slot, value FROM readings
       WHERE user_id = $1 AND reading_date = $2
       ORDER BY CASE slot WHEN 'morning' THEN 1 WHEN 'after_breakfast' THEN 2
                          WHEN 'after_lunch' THEN 3 ELSE 4 END`,
      [req.user.id, date]
    );

    res.json({ type: 'daily', from: date, to: date, summary, readings: readings.rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/month-to-date?date=2026-10-15  ->  1 Oct to 15 Oct
router.get('/month-to-date', async (req, res, next) => {
  try {
    const date = getSelectedDate(req, res);
    if (!date) return;

    const { from, to } = monthToDateRange(date);
    const summary = await getSummary(req.user.id, from, to);
    res.json({ type: 'month-to-date', from, to, summary });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/monthly?date=2026-10-15  ->  1 Sep to 30 Sep (the previous month)
router.get('/monthly', async (req, res, next) => {
  try {
    const date = getSelectedDate(req, res);
    if (!date) return;

    const { from, to } = previousMonthRange(date);
    const summary = await getSummary(req.user.id, from, to);
    res.json({ type: 'monthly', from, to, summary });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
