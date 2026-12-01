import { describe, expect, it } from 'vitest';
import { renderToString } from 'katex';
import { practiceChapters } from '../src/labs/nuclear/practice';

describe('Тренировка к К/Р 2', () => {
  it('покрывает все задачи глав 4–6 без пропусков и дублей', () => {
    const expected = [30, 15, 26].flatMap((count, i) =>
      Array.from({ length: count }, (_, n) => (i + 4) + '.' + (n + 1)),
    );
    const items = practiceChapters.flatMap((chapter) => chapter.items);
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    expect(items.flatMap((item) => item.refs).sort()).toEqual(expected.sort());
  });

  it('содержит разобранный пример и отдельный аналог с проверяемым ответом на каждый тип', () => {
    for (const { items } of practiceChapters) {
      for (const item of items) {
        expect(item.recognize.trim()).not.toBe('');
        expect(item.example).not.toEqual(item.practice.question);
        expect(item.steps.length).toBeGreaterThanOrEqual(3);
        expect(item.practice.hint.trim()).not.toBe('');
        expect(item.practice.solution.trim()).not.toBe('');
        expect(item.practice.answers.length).toBeGreaterThan(0);
        for (const answer of item.practice.answers) expect(Number.isFinite(answer.value)).toBe(true);
        const text = [item.recognize, item.example, ...item.steps, item.practice.question,
          item.practice.hint, item.practice.solution, ...item.practice.answers.map((answer) => answer.label)];
        for (const line of text) {
          expect((line.match(/\$/g) ?? []).length % 2, line).toBe(0);
          for (const [, formula] of line.matchAll(/\$([^$]+)\$/g)) {
            expect(() => renderToString(formula!, { strict: 'error' }), formula).not.toThrow();
          }
        }
      }
    }
  });
});
