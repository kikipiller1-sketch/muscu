import { nearestIndex, niceTicks } from '../chartMath';

test('niceTicks returns clean numbers covering the range', () => {
  expect(niceTicks(62, 87)).toEqual([60, 70, 80, 90]);
  expect(niceTicks(0, 3)).toEqual([0, 1, 2, 3]);
  expect(niceTicks(70, 70)).toEqual([69, 70, 71]);
  expect(niceTicks(0, 0)).toEqual([0, 1]);
});

test('nearestIndex finds the closest x', () => {
  expect(nearestIndex([0, 10, 20], 14)).toBe(1);
  expect(nearestIndex([0, 10, 20], 16)).toBe(2);
  expect(nearestIndex([], 5)).toBe(-1);
});
