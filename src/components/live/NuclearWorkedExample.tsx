import { Steps, type StepsProps } from '../Steps';
import type { PracticeType } from '../../labs/nuclear/practice/types';

function formatStep(text: string): StepsProps['steps'][number] {
  const match = /^(.*?)\s+\$([^$]+)\$\.?$/.exec(text);
  if (!match?.[2] || match[2].length < 20 || !match[2].includes('=')) return { note: text };
  return { note: match[1], tex: match[2] };
}

export default function NuclearWorkedExample({ item, title = item.title }: { item: PracticeType; title?: string }) {
  const steps = [{ note: '**Как узнать тип.** ' + item.recognize }, ...item.steps.map(formatStep)];
  return <Steps title={title} lead={item.example} steps={steps} initial={0} />;
}
