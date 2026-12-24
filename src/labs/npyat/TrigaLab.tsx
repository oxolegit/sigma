import { useState } from 'react';
import { LabFrame, Slider } from '../../components';
import ComparisonPlot from './ComparisonPlot';
import { feedback } from './applications';

export default function TrigaLab() {
  const [temp, setTemp] = useState(100);
  const [strength, setStrength] = useState(8);
  const rho = feedback(temp, -strength);
  const result = strength === 0 ? 'Температурная обратная связь отключена в модели. Нагрев не меняет реактивность.' :
    'Каждые дополнительные 10 К снижают реактивность на ' + strength*10 + ' pcm. Это изменение реактивности, а не процент падения мощности.';
  return <LabFrame n="33.1" id="lab-feedback" title="Отклик топлива на нагрев"
    legend={[{label:'выбранный коэффициент',color:'accent'}, {label:'для сравнения −4 pcm/К',color:'signal',mark:'dash'}]}
    readout={[
      {label:'Коэффициент',value:-strength,unit:'pcm/К'},
      {label:'Изменение',value:rho,unit:'pcm'},
      {label:'В долях единицы',value:(rho/100000).toFixed(4)},
    ]}
    controls={<>
      <Slider label="Нагрев топлива" value={temp} min={0} max={200} step={5} unit="К" onChange={setTemp} />
      <Slider label="Модуль коэффициента" value={strength} min={0} max={12} step={1} unit="pcm/К" onChange={setStrength} />
    </>}
    status={{tone:strength ? 'ok' : 'warn',text:result}}
    caption="Учебное линейное приближение при неизменных прочих параметрах. Коэффициенты условные. Для расчёта мощности во времени нужны уравнения кинетики и теплоотвода.">
    <ComparisonPlot xLabel="нагрев, К" yLabel="изменение реактивности, pcm" xmax={200} ymin={-2500} ymax={100}
      selected={temp} primary={t=>feedback(t,-strength)} secondary={t=>feedback(t,-4)} description={result} />
  </LabFrame>;
}
