import { useEffect, useState } from 'react';
import NuclearWorkedExample from './NuclearWorkedExample';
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

function PracticeCard({ item, done, selected, onSolved }: { item: PracticeType; done: boolean; selected: boolean; onSolved: () => void }) {
  return (
    <details className="sg-practice-card" id={'type-' + item.id} open={selected || undefined}>
      <summary>
        <span className="sg-practice-refs">{item.refs.join(', ')}</span>
        <span>{item.title}</span>
        {done && <span className="sg-practice-done">✓ решена</span>}
      </summary>
      <div className="sg-practice-content">
        <h3>Разобранный пример</h3>
        <NuclearWorkedExample item={item} title="От условия к ответу" />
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
  const [selected, setSelected] = useState('');
  useEffect(() => {
    setSolved(readSolved());
    const fromHash = () => setSelected(location.hash.slice(1));
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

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
        <PracticeCard key={item.id} item={item} done={solved.includes(item.id)} selected={selected === 'type-' + item.id} onSolved={() => onSolved(item.id)} />
      ))}
    </section>
  );
}
