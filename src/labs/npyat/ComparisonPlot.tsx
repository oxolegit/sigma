import { useCanvas } from '../../lib/canvas';
import { drawFrame, niceTicks, strokeCurve, tickFormat } from '../../lib/plot';
import { token } from '../../lib/theme';
import { dot } from '../stats/draw';

interface Props {
  xLabel: string; yLabel: string; xmax: number; ymin?: number; ymax: number;
  selected: number; description: string;
  primary: (x: number) => number; secondary: (x: number) => number;
}

export default function ComparisonPlot({ xLabel, yLabel, xmax, ymin = 0, ymax, selected, description, primary, secondary }: Props) {
  const ref = useCanvas((g, w, h) => {
    const xt = niceTicks(0, xmax, 6), yt = niceTicks(ymin, ymax, 6);
    const f = drawFrame(g, w, h,
      { min: 0, max: xmax, label: xLabel, ticks: xt, format: tickFormat(xt) },
      { min: ymin, max: ymax, label: yLabel, ticks: yt, format: tickFormat(yt) });
    f.clip(() => {
      g.strokeStyle = token('ink-muted');
      g.beginPath();
      g.moveTo(f.X(selected), f.top);
      g.lineTo(f.X(selected), f.top + f.height);
      g.stroke();
      [primary, secondary].forEach((fn, i) => {
        const color = token(i ? 'signal' : 'accent');
        const points = Array.from({ length: 241 }, (_, j): [number, number] => {
          const x = xmax * j / 240;
          return [f.X(x), f.Y(fn(x))];
        });
        strokeCurve(g, points, color, 2.4, i ? [6, 4] : []);
      });
    });
    dot(g, f.X(selected), f.Y(primary(selected)), 5, token('accent'));
    dot(g, f.X(selected), f.Y(secondary(selected)), 4, token('signal'));
  }, [xLabel, yLabel, xmax, ymin, ymax, selected, primary, secondary]);
  return <canvas ref={ref} role="img" aria-label={description} />;
}
