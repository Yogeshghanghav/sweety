const { monthToDateRange, previousMonthRange } = require('../src/utils/dateRange');

describe('monthToDateRange', () => {
  test('15 Oct 2026 -> 1 Oct to 15 Oct', () => {
    expect(monthToDateRange('2026-10-15')).toEqual({ from: '2026-10-01', to: '2026-10-15' });
  });

  test('1st of the month is a one-day range', () => {
    expect(monthToDateRange('2026-10-01')).toEqual({ from: '2026-10-01', to: '2026-10-01' });
  });
});

describe('previousMonthRange', () => {
  test('15 Oct 2026 -> 1 Sep to 30 Sep', () => {
    expect(previousMonthRange('2026-10-15')).toEqual({ from: '2026-09-01', to: '2026-09-30' });
  });

  test('January goes back to December of the previous year', () => {
    expect(previousMonthRange('2026-01-10')).toEqual({ from: '2025-12-01', to: '2025-12-31' });
  });

  test('March handles a non-leap February', () => {
    expect(previousMonthRange('2026-03-05')).toEqual({ from: '2026-02-01', to: '2026-02-28' });
  });

  test('March handles a leap February', () => {
    expect(previousMonthRange('2028-03-05')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });
});
