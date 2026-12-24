// Коэффициенты ослабления железа по NIST, см²/г. Все размеры образца в мм.
export const iron = { '0.5': 0.08414, '1': 0.05995, '2': 0.04265 };
export function transmission(energy: keyof typeof iron, thickness: number) {
  return Math.exp(-iron[energy] * 7.87 * thickness / 10);
}

export const sources = {
  Cr: { halfLife: 27.7, activity: 516.6, rate: 14 },
  Ar: { halfLife: 35.04, activity: 409, rate: 11 },
};
// Один непрерывный сеанс с пустой мишенью (по ⁷¹Ge), только вклад источника.
export function gallium(isotope: keyof typeof sources, days: number, delay = 0) {
  const { halfLife, activity, rate } = sources[isotope];
  const a = Math.LN2 / halfLife, b = Math.LN2 / 11.43;
  const initial = rate * Math.exp(-a * delay);
  return {
    activity: activity * Math.exp(-a * (delay + days)),
    produced: -initial * Math.expm1(-a * days) / a,
    remaining: initial * (Math.exp(-a * days) - Math.exp(-b * days)) / (b - a),
  };
}

// Линейное приближение с постоянным температурным коэффициентом, pcm и К.
export function feedback(deltaT: number, alpha: number) {
  return alpha * deltaT;
}

// Массовый расход в кг/с, перепад температур в К, мощность в МВт.
export function networkHeat(flow: number, deltaT: number) {
  return flow * 4.18 * deltaT / 1000;
}
export const MW_PER_GCAL_H = 4.1868 / 3.6;
