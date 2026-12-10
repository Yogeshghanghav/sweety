require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

app.listen(PORT, () => console.log(`Sweety API running on port ${PORT}`));
