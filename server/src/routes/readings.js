const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const { SLOTS, MAX_PER_DAY, isValidDateString, validateReading } = require('../validators/reading');

const router = express.Router();

// every route below needs a logged-in user
router.use(requireAuth);

const SELECT_FIELDS = 'id, reading_date AS date, slot, value';

// Rules that need the database: one reading per slot per day, max 4 per day.
// excludeId lets an edit ignore the reading being edited.
async function findConflict(userId, date, slot, excludeId = null) {
  const result = await pool.query(
    `SELECT slot FROM readings
     WHERE user_id = $1 AND reading_date = $2 AND ($3::int IS NULL OR id <> $3)`,
    [userId, date, excludeId]
  );

  if (result.rows.some((row) => row.slot === slot)) {
    return { field: 'slot', message: `You already have a "${SLOTS[slot]}" reading for this date.` };
  }
  if (result.rows.length >= MAX_PER_DAY) {
    return { field: 'general', message: 'You can add only 4 readings per day.' };
  }
  return null;
}

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: 'Invalid reading id.' });
    return null;
  }
  return id;
}

// GET /api/readings?date=YYYY-MM-DD   (date is optional)
router.get('/', async (req, res, next) => {
  try {
    const params = [req.user.id];
    let where = 'WHERE user_id = $1';

    if (req.query.date) {
      if (!isValidDateString(req.query.date)) {
        return res.status(400).json({ errors: { date: 'Please choose a valid date.' } });
      }
      params.push(req.query.date);
      where += ' AND reading_date = $2';
    }

    const result = await pool.query(
      `SELECT ${SELECT_FIELDS} FROM readings ${where}
       ORDER BY reading_date DESC,
         CASE slot WHEN 'morning' THEN 1 WHEN 'after_breakfast' THEN 2
                   WHEN 'after_lunch' THEN 3 ELSE 4 END`,
      params
    );
    res.json({ readings: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/readings
router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = validateReading(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    const conflict = await findConflict(req.user.id, data.date, data.slot);
    if (conflict) {
      return res.status(409).json({ errors: { [conflict.field]: conflict.message } });
    }

    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING ${SELECT_FIELDS}`,
      [req.user.id, data.date, data.slot, data.value]
    );
    res.status(201).json({ reading: result.rows[0] });
  } catch (err) {
    // two requests at the same time can slip past findConflict; the DB constraint still stops them
    if (err.code === '23505') {
      return res.status(409).json({ errors: { slot: 'You already have a reading for this slot and date.' } });
    }
    next(err);
  }
});

// PUT /api/readings/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;

    // user_id in the WHERE clause means nobody can touch someone else's reading
    const existing = await pool.query('SELECT id FROM readings WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    const { errors, data } = validateReading(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    const conflict = await findConflict(req.user.id, data.date, data.slot, id);
    if (conflict) {
      return res.status(409).json({ errors: { [conflict.field]: conflict.message } });
    }

    const result = await pool.query(
      `UPDATE readings SET reading_date = $1, slot = $2, value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING ${SELECT_FIELDS}`,
      [data.date, data.slot, data.value, id, req.user.id]
    );
    res.json({ reading: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ errors: { slot: 'You already have a reading for this slot and date.' } });
    }
    next(err);
  }
});

// DELETE /api/readings/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;

    const result = await pool.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
