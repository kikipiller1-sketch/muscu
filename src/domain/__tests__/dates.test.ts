import { addDays, dayKey, formatDayFr, weekStart } from '../dates';

test('dayKey uses local calendar day', () => {
  expect(dayKey(new Date(2026, 11, 8, 23, 30))).toBe('2026-12-08');
  expect(dayKey(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
});

test('addDays crosses months and years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
});

test('weekStart returns Monday 00:00', () => {
  expect(dayKey(weekStart(new Date(2026, 11, 8, 15)))).toBe('2026-12-07');
  expect(dayKey(weekStart(new Date(2026, 11, 13, 22)))).toBe('2026-12-07');
  expect(weekStart(new Date(2026, 11, 8, 15)).getHours()).toBe(0);
});

test('formatDayFr names nearby days', () => {
  expect(formatDayFr('2026-12-08', '2026-12-08')).toBe("Aujourd'hui");
  expect(formatDayFr('2026-12-07', '2026-12-08')).toBe('Hier');
  expect(formatDayFr('2026-12-09', '2026-12-08')).toBe('Demain');
  expect(formatDayFr('2026-12-01', '2026-12-08')).toBe('mar. 1 déc.');
});
