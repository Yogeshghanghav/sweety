const SLOTS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const MIN_VALUE = 40;
const MAX_VALUE = 600;
const MAX_PER_DAY = 4;

// Today as 'YYYY-MM-DD' using the server's local time
function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// True only for real calendar dates in 'YYYY-MM-DD' format (rejects 2026-02-31)
function isValidDateString(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

// Checks the rules that don't need the database.
// Returns { errors, data }. errors is empty when the input is valid.
function validateReading(input) {
  const errors = {};

  const date = String(input.date || '').trim();
  const slot = String(input.slot || '').trim();
  const rawValue = input.value === null || input.value === undefined ? '' : String(input.value).trim();

  if (!isValidDateString(date)) {
    errors.date = 'Please choose a valid date.';
  } else if (date > todayString()) {
    // same-format date strings compare correctly as plain strings
    errors.date = 'Date cannot be in the future.';
  }

  if (!SLOTS[slot]) {
    errors.slot = 'Please choose a time slot.';
  }

  let value = null;
  if (rawValue === '') {
    errors.value = 'Please enter a glucose value.';
  } else {
    value = Number(rawValue);
    if (!Number.isInteger(value) || value < MIN_VALUE || value > MAX_VALUE) {
      errors.value = `Value must be between ${MIN_VALUE} and ${MAX_VALUE} mg/dl.`;
    }
  }

  return { errors, data: { date, slot, value } };
}

module.exports = { SLOTS, MIN_VALUE, MAX_VALUE, MAX_PER_DAY, todayString, isValidDateString, validateReading };
