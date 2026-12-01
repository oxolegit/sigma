import { useEffect, useState } from 'react';
import { Rich } from '../Rich';
import SrTask from './SrTask';
import type { PracticeType } from '../../labs/nuclear/practice/types';

const STORAGE_KEY = 'sigma:nuclear:practice:solved';

function readSolved(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function PracticeCard({ item, done, onSolved }: { item: PracticeType; done: boolean; onSolved: () => void }) {
  return (
    <details className="sg-practice-card">
      <summary>
        <span className="sg-practice-refs">{item.refs.join(', ')}</span>
        <span>{item.title}</span>
        {done && <span className="sg-practice-done">✓ решена</span>}
      </summary>
      <div className="sg-practice-content">
        <p><strong>Как узнать тип.</strong> <Rich>{item.recognize}</Rich></p>
        <h3>Разобранный пример</h3>
        <p><Rich>{item.example}</Rich></p>
        <ol>
          {item.steps.map((step, index) => <li key={index}><Rich>{step}</Rich></li>)}
        </ol>
        <details className="sg-practice-attempt">
          <summary>Решить аналог самостоятельно</summary>
          <SrTask
            n={item.refs[0]!}
            q={item.practice.question}
            answers={item.practice.answers}
            hint={item.practice.hint}
            answer={item.practice.solution}
            onSolved={onSolved}
          />
        </details>
      </div>
    </details>
  );
}

export default function NuclearPractice({ items }: { items: PracticeType[] }) {
  const [solved, setSolved] = useState<string[]>([]);
  useEffect(() => { setSolved(readSolved()); }, []);

  const onSolved = (id: string) => {
    const next = [...new Set([...readSolved(), ...solved, id])];
    setSolved(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch { /* Progress remains visible for this visit. */ }
  };
  const count = items.filter((item) => solved.includes(item.id)).length;

  return (
    <section className="sg-practice-list" data-inline-formulas aria-label="Типы задач">
      <p className="sg-practice-progress" role="status">Самостоятельно решено {count} из {items.length}</p>
      {items.map((item) => (
        <PracticeCard key={item.id} item={item} done={solved.includes(item.id)} onSolved={() => onSolved(item.id)} />
      ))}
    </section>
  );
}
