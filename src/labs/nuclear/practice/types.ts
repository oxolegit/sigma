import type { VariantAnswer } from '../../../lib/variants';

export interface PracticeType {
  id: string;
  refs: string[];
  title: string;
  recognize: string;
  example: string;
  steps: string[];
  practice: {
    question: string;
    hint: string;
    answers: VariantAnswer[];
    solution: string;
  };
}
