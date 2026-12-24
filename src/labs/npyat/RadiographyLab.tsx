import { useState } from 'react';
import { LabFrame, Segmented, Slider } from '../../components';
import { transmission, type iron } from './applications';
import { useCanvas } from '../../lib/canvas';
import { drawFrame, strokeCurve } from '../../lib/plot';
import { token } from '../../lib/theme';

export default function RadiographyLab() {
  const [energy, setEnergy] = useState<keyof typeof iron>('1');
  const [thickness, setThickness] = useState(40);
  const [diameter, setDiameter] = useState(2);
  const base = transmission(energy, thickness);
  const peak = transmission(energy, thickness - diameter);
  const contrast = (100 * (peak / base - 1)).toFixed(1);
  const ref = useCanvas((g, w, h) => {
    const r = diameter / 2;
    const chord = (x: number) => 2 * Math.sqrt(Math.max(0, r*r - x*x));
    // Полоса негатива с фиксированным усилением относительно фона.
    const left = 44, right = 18, width = w - left - right, height = h * 0.31;
    const bg = token('surface-1');
    g.fillStyle = bg;
    g.fillRect(left, 6, width, height);
    g.fillStyle = token('ink');
    g.globalAlpha = 0.22;
    g.fillRect(left, 6, width, height);
    const scale = width / 24;
    for (let i = 100; i > 0; i--) {
      const x = r * i / 100;
      const weight = (transmission(energy, thickness - chord(x)) - transmission(energy, thickness - chord(x + r/100))) / base;
      g.globalAlpha = Math.min(1, weight * 2);
      g.beginPath();
      g.arc(left + width/2, 6 + height/2, scale*x, 0, 2*Math.PI);
      g.fill();
    }
    g.globalAlpha = 1;
    const f = drawFrame(g, w, h,
      { min: -12, max: 12, ticks: [-12,-6,0,6,12], label: 'x, мм' },
      { min: 0, max: 105, ticks: [0,25,50,75,100], label: 'прошло, %' },
      { l: left, r: right, t: height + 35, b: 34 });
    const path = Array.from({length: 481}, (_, i): [number,number] => {
      const x = i / 20 - 12;
      return [f.X(x), f.Y(100 * transmission(energy, thickness - chord(x)))];
    });
    strokeCurve(g, path, token('accent'), 2.4);
  }, [diameter, energy, thickness, base]);
  return <LabFrame n="31.1" id="lab-pore" title="Пора в железной пластине"
    readout={[
      {label: 'Фон', value: (100*base).toFixed(2), unit: '%'},
      {label: 'Центр поры', value: (100*peak).toFixed(2), unit: '%'},
      {label: 'Контраст', value: contrast, unit: '%'},
    ]}
    controls={<>
      <Segmented label="Энергия, МэВ" value={energy} onChange={v => setEnergy(v as keyof typeof iron)} options={[{value:'0.5',label:'0,5'},{value:'1',label:'1'},{value:'2',label:'2'}]} />
      <Slider label="Толщина" value={thickness} min={10} max={90} step={1} unit="мм" onChange={setThickness} />
      <Slider label="Диаметр поры" value={diameter} min={0} max={6} step={0.5} unit="мм" onChange={setDiameter} />
    </>}
    status={{tone: 'ok', text: diameter === 0 ? 'Пора исчезла. У всех лучей один и тот же путь в железе.' : 'В центре поры детектор получает на ' + contrast + ' % больше фотонов. При той же энергии и диаметре измените толщину и сравните фон.'}}
    caption="Сверху показан условный негатив с усилением контраста, снизу — профиль первичного пучка через центр поры. Рассеяние, шум детектора и размытие не учитываются.">
    <canvas ref={ref} role="img" aria-label={'Профиль пропускания с контрастом ' + contrast + ' %'} />
  </LabFrame>;
}
