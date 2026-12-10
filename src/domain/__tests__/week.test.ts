import { emptyProgram } from '../program';
import type { Session } from '../types';
import { weekStrip } from '../week';

const program = { ...emptyProgram('PPL', 3), id: 'p1' };
const [a, b, c] = program.days;
const done = (dayId: string, endedAt: number, programId = 'p1'): Session => ({ id: `${dayId}${endedAt}`, programId, dayId, name: '', startedAt: endedAt - 3600e3, endedAt, exercises: [] });

// Mercredi 9 décembre 2026, 12 h.
const now = new Date(2026, 11, 9, 12).getTime();
const monday = new Date(2026, 11, 7, 9).getTime();
const lastWeek = new Date(2026, 11, 4, 9).getTime();

test('marks days done since Monday and the next day in the rotation', () => {
  const strip = weekStrip(program, [done(a.id, monday), done(c.id, lastWeek)], now);
  expect(strip.map((d) => [d.day.id, d.done, d.next])).toEqual([
    [a.id, true, false],
    [b.id, false, true],
    [c.id, false, false],
  ]);
});

test('ignores unfinished sessions and other programs', () => {
  const open: Session = { ...done(a.id, monday), endedAt: undefined };
  const strip = weekStrip(program, [open, done(b.id, monday, 'other')], now);
  expect(strip.map((d) => d.done)).toEqual([false, false, false]);
  expect(strip[0].next).toBe(true);
});
