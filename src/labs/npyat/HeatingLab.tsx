import { useState } from 'react';
import { LabFrame, Slider } from '../../components';
import ComparisonPlot from './ComparisonPlot';
import { networkHeat, MW_PER_GCAL_H } from './applications';

export default function HeatingLab() {
  const [flow, setFlow] = useState(500);
  const [supply, setSupply] = useState(100);
  const [back, setBack] = useState(70);
  const heat = networkHeat(flow, supply-back);
  const target = 50 * MW_PER_GCAL_H;
  const result = supply === back ? 'Температуры равны. Даже при большом расходе вода не отдаёт тепла.' :
    'Для передачи 50 Гкал/ч при этом перепаде потребовалось бы ' + Math.round(target / networkHeat(1, supply-back)).toLocaleString('ru-RU') + ' кг/с.';
  return <LabFrame n="34.1" id="lab-heat" title="Баланс тепловой сети"
    legend={[{label:'мощность сети',color:'accent'}, {label:'ориентир 50 Гкал/ч',color:'signal',mark:'dash'}]}
    readout={[
      {label:'Перепад',value:supply-back,unit:'К'},
      {label:'Мощность',value:heat.toFixed(2),unit:'МВт'},
      {label:'Отпуск тепла',value:(heat/MW_PER_GCAL_H).toFixed(2),unit:'Гкал/ч'},
    ]}
    controls={<>
      <Slider label="Расход" value={flow} min={0} max={1200} step={1} unit="кг/с" onChange={setFlow} />
      <Slider label="Подача" value={supply} min={80} max={120} step={1} unit="°C" onChange={setSupply} />
      <Slider label="Обратная вода" value={back} min={40} max={80} step={1} unit="°C" onChange={setBack} />
    </>}
    status={{tone:supply === back ? 'warn':'ok',text:result}}
    caption="Горизонталь соответствует одному из режимов ПАТЭС. Параметры воды учебные. Модель не учитывает потери в сети и ограничения оборудования.">
    <ComparisonPlot xLabel="расход, кг/с" yLabel="тепловая мощность, МВт" xmax={1200}
      ymax={Math.max(80, Math.ceil(networkHeat(1200,supply-back)/40)*40)} selected={flow}
      primary={m=>networkHeat(m,supply-back)} secondary={()=>target} description={result} />
  </LabFrame>;
}
