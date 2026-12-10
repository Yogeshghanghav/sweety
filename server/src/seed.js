const bcrypt = require('bcrypt');
const pool = require('./db');
const { SLOTS } = require('./validators/reading');

const DEMO_USER = { name: 'Yogesh', email: 'yogeshghanghav@gmail.com', password: 'Yogesh1234' };
const DAYS_BACK = 45;

function formatLocal(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seed() {
  // re-running the seed starts fresh (readings are removed too: ON DELETE CASCADE)
  await pool.query('DELETE FROM users WHERE email = $1', [DEMO_USER.email]);

  const passwordHash = await bcrypt.hash(DEMO_USER.password, 10);
  const userResult = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
    [DEMO_USER.name, DEMO_USER.email, passwordHash]
  );
  const userId = userResult.rows[0].id;

  let total = 0;
  for (let i = 0; i < DAYS_BACK; i++) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    const date = formatLocal(day);

    for (const slot of Object.keys(SLOTS)) {
      // skip some slots so the data looks like a real person's log
      if (Math.random() < 0.2) continue;

      const value = slot === 'morning' ? randomBetween(80, 130) : randomBetween(110, 200);
      await pool.query(
        'INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)',
        [userId, date, slot, value]
      );
      total++;
    }
  }

  console.log(`Seeded ${total} readings.`);
  console.log(`Login with ${DEMO_USER.email} / ${DEMO_USER.password}`);
  await pool.end();
}

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
