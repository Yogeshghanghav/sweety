require('dotenv').config();
const { Pool, types } = require('pg');

// 1082 = DATE type. Keep it as a 'YYYY-MM-DD' string so timezones can't shift the day.
types.setTypeParser(1082, (value) => value);

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = pool;
