import { useState } from 'react';
import { LabFrame, Segmented, Slider } from '../../components';
import ComparisonPlot from './ComparisonPlot';
import { gallium, type sources } from './applications';

export default function SageLab() {
  const [isotope, setIsotope] = useState<keyof typeof sources>('Cr');
  const [days, setDays] = useState(10);
  const [delay, setDelay] = useState(0);
  const model = (t: number) => gallium(isotope, t, delay);
  const {activity, produced, remaining} = model(days);
  const result = 'К извлечению останется ' + (100*remaining/produced).toFixed(1) + ' % образовавшихся атомов германия. Остальные успеют распасться.';
  return <LabFrame n="32.1" id="lab-sage" title="Сколько германия останется?"
    legend={[{label:'осталось ⁷¹Ge',color:'accent'}, {label:'образовалось всего',color:'signal',mark:'dash'}]}
    readout={[
      {label:'Активность в конце',value:activity.toFixed(1),unit:'кКи'},
      {label:'Образовалось',value:produced.toFixed(1)},
      {label:'Осталось',value:remaining.toFixed(1)},
    ]}
    controls={<>
      <Segmented label="Источник" value={isotope} onChange={v => setIsotope(v as keyof typeof sources)} options={[{value:'Cr',label:'⁵¹Cr'},{value:'Ar',label:'³⁷Ar'}]} />
      <Slider label="До начала опыта" value={delay} min={0} max={60} step={1} unit="сут" onChange={setDelay} />
      <Slider label="Экспозиция" value={days} min={1} max={90} step={1} unit="сут" onChange={setDays} />
    </>}
    status={{tone:'ok',text:result}}
    caption="Математическое ожидание для одного непрерывного облучения. Начальные скорости взяты из измерений SAGE. В реальном опыте германий извлекали несколько раз.">
    <ComparisonPlot xLabel="экспозиция, сут" yLabel="атомов ⁷¹Ge" xmax={90} ymax={550} selected={days}
      primary={t=>model(t).remaining} secondary={t=>model(t).produced} description={result} />
  </LabFrame>;
}
