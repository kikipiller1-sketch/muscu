import { emptyProgram } from '../program';
import { addBlock, addDay, moveBlock, moveBlockTo, moveDay, removeBlock, removeDay, renameDay, updateBlock } from '../programEdit';

const base = () => emptyProgram('P', 2);

test('addBlock appends manual defaults to the right day', () => {
  const p = base();
  const q = addBlock(p, p.days[1].id, 'squat');
  expect(q.days[1].blocks).toHaveLength(1);
  expect(q.days[1].blocks[0]).toMatchObject({ exerciseId: 'squat', sets: 3, repsMin: 8, repsMax: 12, restSec: 90 });
  expect(p.days[1].blocks).toHaveLength(0);
});

test('addBlock uses the program goal defaults when it has one', () => {
  const p = { ...base(), goal: 'force' as const };
  expect(addBlock(p, p.days[0].id, 'squat').days[0].blocks[0]).toMatchObject({ sets: 4, repsMin: 3, repsMax: 6, restSec: 180 });
});

test('updateBlock keeps repsMax >= repsMin and sets >= 1', () => {
  let p = base();
  p = addBlock(p, p.days[0].id, 'squat');
  const id = p.days[0].blocks[0].id;
  p = updateBlock(p, p.days[0].id, id, { repsMin: 15, sets: 0 });
  expect(p.days[0].blocks[0]).toMatchObject({ repsMin: 15, repsMax: 15, sets: 1 });
});

test('moveBlock and removeBlock', () => {
  let p = base();
  const d = p.days[0].id;
  p = addBlock(addBlock(p, d, 'squat'), d, 'curl-barre');
  p = moveBlock(p, d, p.days[0].blocks[1].id, -1);
  expect(p.days[0].blocks.map((b) => b.exerciseId)).toEqual(['curl-barre', 'squat']);
  expect(moveBlock(p, d, p.days[0].blocks[0].id, -1)).toEqual(p);
  p = removeBlock(p, d, p.days[0].blocks[0].id);
  expect(p.days[0].blocks.map((b) => b.exerciseId)).toEqual(['squat']);
});

test('day operations', () => {
  let p = addDay(base());
  expect(p.days.map((d) => d.name)).toEqual(['Jour 1', 'Jour 2', 'Jour 3']);
  p = renameDay(p, p.days[2].id, '  Bras  ');
  expect(p.days[2].name).toBe('Bras');
  expect(renameDay(p, p.days[2].id, '   ').days[2].name).toBe('Bras');
  p = moveDay(p, p.days[2].id, -1);
  expect(p.days.map((d) => d.name)).toEqual(['Jour 1', 'Bras', 'Jour 2']);
  p = removeDay(p, p.days[0].id);
  expect(p.days.map((d) => d.name)).toEqual(['Bras', 'Jour 2']);
});

test('moveBlockTo drops a block at a position, clamped to the list', () => {
  let p = base();
  const d = p.days[0].id;
  p = addBlock(addBlock(addBlock(p, d, 'squat'), d, 'curl-barre'), d, 'leg-extension');
  const ids = () => p.days[0].blocks.map((b) => b.exerciseId);
  const [squat, , ext] = p.days[0].blocks.map((b) => b.id);
  p = moveBlockTo(p, d, squat, 2);
  expect(ids()).toEqual(['curl-barre', 'leg-extension', 'squat']);
  p = moveBlockTo(p, d, ext, -5);
  expect(ids()).toEqual(['leg-extension', 'curl-barre', 'squat']);
  expect(moveBlockTo(p, d, ext, 0)).toBe(p);
});
