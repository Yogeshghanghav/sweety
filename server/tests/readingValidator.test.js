const { validateReading, todayString } = require('../src/validators/reading');

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

describe('validateReading', () => {
  const valid = { date: '2026-10-15', slot: 'after_lunch', value: 120 };

  test('accepts a valid reading', () => {
    const { errors, data } = validateReading(valid);
    expect(errors).toEqual({});
    expect(data.value).toBe(120);
  });

  test('value is required', () => {
    expect(validateReading({ ...valid, value: '' }).errors.value).toBe('Please enter a glucose value.');
    expect(validateReading({ ...valid, value: undefined }).errors.value).toBe('Please enter a glucose value.');
  });

  test.each([39, 601, 120.5, 'abc'])('rejects value %p', (value) => {
    expect(validateReading({ ...valid, value }).errors.value).toBe('Value must be between 40 and 600 mg/dl.');
  });

  test.each([40, 600])('accepts boundary value %p', (value) => {
    expect(validateReading({ ...valid, value }).errors.value).toBeUndefined();
  });

  test('rejects a date in the future', () => {
    expect(validateReading({ ...valid, date: tomorrow() }).errors.date).toBe('Date cannot be in the future.');
  });

  test('accepts today', () => {
    expect(validateReading({ ...valid, date: todayString() }).errors.date).toBeUndefined();
  });

  test('rejects impossible dates and bad formats', () => {
    expect(validateReading({ ...valid, date: '2026-02-31' }).errors.date).toBeDefined();
    expect(validateReading({ ...valid, date: '15-10-2026' }).errors.date).toBeDefined();
  });

  test('rejects an unknown slot', () => {
    expect(validateReading({ ...valid, slot: 'midnight' }).errors.slot).toBeDefined();
  });
});
