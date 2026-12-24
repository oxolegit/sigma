import { expect, test } from 'vitest';
import { transmission, feedback, gallium, networkHeat, MW_PER_GCAL_H } from '../src/labs/npyat/applications';

test('Пора меняет первичный сигнал в одной пропорции при любой толщине', () => {
  expect(transmission('1', 40)).toBeCloseTo(0.1515, 3);
  expect(transmission('1', 38) / transmission('1', 40)).toBeCloseTo(transmission('1', 78) / transmission('1', 80), 9);
  expect(transmission('2', 80)).toBeGreaterThan(transmission('0.5', 80));
});
test('В мишени нет германия в начале, число оставшихся атомов проходит через максимум', () => {
  expect(gallium('Cr', 0).remaining).toBe(0);
  expect(gallium('Cr', 10, 27.7).remaining).toBeCloseTo(gallium('Cr', 10).remaining / 2);
  expect(gallium('Ar', 35.04).activity).toBeCloseTo(204.5);
  expect(gallium('Ar', 30).remaining).toBeGreaterThan(gallium('Ar', 90).remaining);
  expect(gallium('Cr', 10).produced).toBeGreaterThan(gallium('Cr', 10).remaining);
});
test('Знак температурного эффекта и тепловой баланс', () => {
  expect(feedback(100, -8)).toBe(-800);
  expect(networkHeat(500, 30)).toBeCloseTo(62.7);
  expect(networkHeat(500, 0)).toBe(0);
  expect(50 * MW_PER_GCAL_H).toBeCloseTo(58.15);
});
