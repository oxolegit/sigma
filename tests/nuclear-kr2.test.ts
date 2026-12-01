import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/lib/answer';
import { generators, makeVariant } from '../src/labs/variants';

describe('Ядерная физика: К/Р 2', () => {
  it('генерирует пять разных тем с конечными числовыми ответами и покрывает все типы задач', () => {
    const slots = generators('nuclear', 2);
    const seen = slots.map(() => new Set<string>());
    for (let variant = 1; variant <= 100; variant++) {
      const tasks = makeVariant('nuclear', 2, variant);
      expect(tasks).toHaveLength(5);
      expect(new Set(tasks.map((task) => task.topic)).size).toBe(5);
      for (const [i, task] of tasks.entries()) {
        seen[i]!.add(task.meta.kind);
        expect(task.answers.length).toBeGreaterThan(0);
        for (const answer of task.answers) {
          expect(Number.isFinite(answer.value)).toBe(true);
          expect(checkAnswer(String(answer.value), answer.value, answer.tol, answer.abs)).toBe('ok');
        }
      }
    }
    expect(seen.map((types) => types.size)).toEqual([5, 5, 4, 4, 3]);
  });

  it('проверяет проценты как долю и принимает только целые коды в задачах на баланс', () => {
    const tasks = Array.from({ length: 60 }, (_, i) => makeVariant('nuclear', 2, i + 1)).flat();
    const percentage = tasks.find((task) => task.meta.kind === 'alpha-layer')!.answers[0]!;
    expect(checkAnswer(String(100 * percentage.value) + '%', percentage.value)).toBe('ok');
    const balance = tasks.find((task) => task.meta.kind === 'conservation' && task.answers[0]!.value === 1)!.answers[0]!;
    expect(checkAnswer('0.99', balance.value, balance.tol, balance.abs)).toBe('close');
  });
});
