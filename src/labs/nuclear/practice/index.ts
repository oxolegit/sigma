import chapter4 from './chapter4.json';
import chapter5 from './chapter5.json';
import chapter6 from './chapter6.json';
import type { PracticeType } from './types';

export const practiceChapters: { n: number; title: string; items: PracticeType[] }[] = [
  { n: 4, title: 'Заряженные частицы в веществе', items: chapter4 },
  { n: 5, title: 'Взаимодействие γ-квантов с веществом', items: chapter5 },
  { n: 6, title: 'Радиоактивность', items: chapter6 },
];
