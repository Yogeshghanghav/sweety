export const SLOTS = [
  { value: 'morning', label: 'Morning (fasting)' },
  { value: 'after_breakfast', label: 'After breakfast' },
  { value: 'after_lunch', label: 'After lunch' },
  { value: 'after_dinner', label: 'After dinner' },
];

export const SLOT_LABELS = Object.fromEntries(SLOTS.map((slot) => [slot.value, slot.label]));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Today as 'YYYY-MM-DD' in the browser's local time
export function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// '2026-10-15' -> '15 Oct 2026' (done with string parts so timezones can't shift the day)
export function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}
