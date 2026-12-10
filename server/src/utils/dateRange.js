// All dates are 'YYYY-MM-DD' strings. UTC math is used only to do calendar arithmetic safely.

function format(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 15 Oct 2026 -> 1 Oct 2026 to 15 Oct 2026
function monthToDateRange(dateStr) {
  const [y, m] = dateStr.split('-').map(Number);
  return { from: format(new Date(Date.UTC(y, m - 1, 1))), to: dateStr };
}

// 15 Oct 2026 -> 1 Sep 2026 to 30 Sep 2026 (the whole previous month)
function previousMonthRange(dateStr) {
  const [y, m] = dateStr.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 2, 1)); // month index m-2 is the previous month
  const last = new Date(Date.UTC(y, m - 1, 0)); // day 0 of this month = last day of previous month
  return { from: format(first), to: format(last) };
}

module.exports = { monthToDateRange, previousMonthRange };
