import { fmt, pick, ri, type Gen, type Slot, type VariantAnswer } from '../../lib/variants';
import { AMU, C_LIGHT, E_CHARGE, ME, NA } from './physics';


const J_PER_MEV = E_CHARGE * 1e6;
const LN2 = Math.LN2;
const value = (label: string, result: number, unit?: string): VariantAnswer => ({ label, value: result, unit });
const integer = (label: string, result: number): VariantAnswer => ({ label, value: result, tol: 0, abs: 0.001 });
const problem = (kind: string, q: string, hint: string, answers: VariantAnswer[], answer: string) => ({
  topic: '', q, hint, answers, answer, meta: { kind },
});

const alphaLayer: Gen = (rng) => {
  const T = pick(rng, [6.5, 7, 7.5, 7.8]);
  const x = pick(rng, [0.8, 1.2, 1.6, 2]);
  const R = 0.318 * T ** 1.5;
  const exit = ((R - x) / 0.318) ** (2 / 3);
  const loss = 100 * (1 - exit / T);
  return problem('alpha-layer',
    `α-частица с энергией ${T} МэВ проходит ${x} см воздуха. Какой процент энергии она теряет? Примените закон пробега $R=0.318T^{3/2}$ для $T$ в МэВ и $R$ в см.`,
    'После слоя уменьшается остаточный пробег. Сначала вычти толщину из пробега, затем вернись к энергии.',
    [value('Доля потерь (можно с %)', loss / 100)],
    `$R_0=0.318T_0^{3/2}=${fmt(R)}$ см. $R_1=R_0-x$, откуда $T_1=(R_1/0.318)^{2/3}=${fmt(exit)}$ МэВ. Потеря $100(1-T_1/T_0)=${fmt(loss)}$%.`);
};

const alphaFoil: Gen = (rng) => {
  const x = ri(rng, 8, 14);
  const R = 0.1 * 7.8 * x;
  const air = R / (0.56 * Math.cbrt(56));
  const T = (air / 0.318) ** (2 / 3);
  return problem('alpha-foil',
    `В железе ($A=56$, $\\rho=7.8$ г/см³) средний пробег α-частиц равен ${x} мкм. Какова их кинетическая энергия?`,
    'Массовый пробег в веществе для формулы 4.6 выражают в мг/см². Затем получи эквивалентный пробег в воздухе.',
    [value('$T$', T, 'МэВ')],
    `$R_m=0.1\\rho x_{\\rm мкм}=${fmt(R)}$ мг/см². $R^{\\prime}=R_m/(0.56\\sqrt[3]{56})=${fmt(air)}$ см. $T=(R^{\\prime}/0.318)^{2/3}=${fmt(T)}$ МэВ.`);
};

const electronRange: Gen = (rng) => {
  const R = ri(rng, 21, 29) * 10;
  const T = (R / 1000 / 0.407) ** (1 / 1.38);
  return problem('electron-range',
    `Средний массовый пробег электронов в алюминии равен ${R} мг/см². Найдите энергию по формуле 4.7 сборника.`,
    'Переведи массу слоя в г/см². На границе 0.8 МэВ пробег около 0.30 г/см².',
    [value('$T$', T, 'МэВ')],
    `$R=${R / 1000}$ г/см², применима ветвь $R=0.407T^{1.38}$. $T=(R/0.407)^{1/1.38}=${fmt(T)}$ МэВ.`);
};

const ionPairs: Gen = (rng) => {
  const T = pick(rng, [6.5, 7, 7.5]);
  const x = pick(rng, [0.8, 1.2, 1.6, 2]);
  const exit = ((0.318 * T ** 1.5 - x) / 0.318) ** (2 / 3);
  const pairs = (T - exit) * 1e6 / 34;
  return problem('ion-pairs',
    `α-частица с энергией ${T} МэВ прошла ${x} см воздуха. Сколько пар ионов она в среднем образовала, если на пару уходит 34 эВ? Используйте $R=0.318T^{3/2}$ в сантиметрах.`,
    'Найди энергию на выходе через остаточный пробег. Раздели потерю энергии в эВ на 34 эВ.',
    [value('Число пар', pairs)],
    `$T_1=(T_0^{3/2}-x/0.318)^{2/3}=${fmt(exit)}$ МэВ. $N=(T_0-T_1)10^6/34=${fmt(pairs)}$.`);
};

const rutherford: Gen = (rng) => {
  const b = ri(rng, 4, 8);
  const r = ri(rng, b + 1, b + 4);
  const T = ri(rng, 4, 9);
  const closest = T * (b / r) ** 2;
  return problem('closest-approach',
    `Вдали от неподвижного отталкивающего центра α-частица имеет энергию ${T} МэВ. Прицельный параметр ${b} пм, минимальное расстояние ${r} пм. Найдите кинетическую и потенциальную энергии в точке сближения. Считайте движение нерелятивистским.`,
    'В точке сближения скорость направлена по касательной. Сохраняются момент импульса и полная энергия.',
    [value('$T_{\\min}$', closest, 'МэВ'), value('$U_{\\max}$', T - closest, 'МэВ')],
    `$v_1/v_0=b/r_{\\min}$, поэтому $T_1=T_0(b/r_{\\min})^2=${fmt(closest)}$ МэВ. $U=T_0-T_1=${fmt(T - closest)}$ МэВ.`);
};

const radLength: Gen = (rng) => {
  const x = pick(rng, [0.3, 0.45, 0.6, 0.75]);
  const loss = ri(rng, 15, 45);
  const L = -x / Math.log1p(-loss / 100);
  return problem('radiation-length',
    `При прохождении ${x} см материала быстрые электроны теряют ${loss}% кинетической энергии. Потери преимущественно радиационные. Найдите геометрическую радиационную длину.`,
    'После пластинки осталась доля 1 − p/100. Возьми натуральный логарифм.',
    [value('$\\ell_{\\rm rad}$', L, 'см')],
    `$T/T_0=1-${loss}/100$. $\\ell_{\\rm rad}=-x/\\ln(T/T_0)=${fmt(L)}$ см.`);
};

const radEntrance: Gen = (rng) => {
  const x = ri(rng, 9, 25);
  const T = ri(rng, 40, 100);
  const input = T * Math.exp(x / 5.2);
  return problem('radiation-entrance',
    `После прохождения ${x} мм свинца электроны имеют среднюю энергию ${T} МэВ. Оцените начальную энергию в приближении радиационных потерь, $\\ell_{\\rm rad}=0.52$ см.`,
    'Начальная энергия больше конечной. Согласуй миллиметры с сантиметрами.',
    [value('$T_0$', input, 'МэВ')],
    `$T_0=T e^{x/\\ell_{\\rm rad}}=${T}e^{${x / 10}/0.52}=${fmt(input)}$ МэВ.`);
};

const radShare: Gen = (rng) => {
  const [name, Z] = pick(rng, [['в меди', 29], ['в свинце', 82], ['в алюминии', 13]] as const);
  const p = ri(rng, 25, 75);
  const T = 800 / Z * p / (100 - p);
  return problem('radiation-share',
    `При какой энергии электрона ${name} ($Z=${Z}$) радиационные потери составляют ${p}% всех потерь? Используйте приближение $S_{\\rm rad}/S_{\\rm ion}\\approx TZ/800$.`,
    'Переведи долю от суммы в отношение двух каналов.',
    [value('$T$', T, 'МэВ')],
    `$S_{\\rm rad}/S_{\\rm ion}=${p}/${100 - p}$, поэтому $T=(800/${Z})(${p}/${100 - p})=${fmt(T)}$ МэВ.`);
};

const radRatio: Gen = () => {
  const rhoFe = 7.8;
  const rhoAl = 2.7;
  const LFe = 13.9;
  const LAl = 24.4;
  return problem('radiation-materials',
    'Электроны одинаковой энергии проходят железо и алюминий. Массовые радиационные длины 13.9 и 24.4 г/см² соответственно, плотности 7.8 и 2.7 г/см³. Во сколько раз радиационные потери в железе больше в расчёте на г/см² и на сантиметр пути?',
    'Потери на массовый слой пропорциональны 1/X₀. Для потерь на сантиметр добавь множитель ρ.',
    [value('Отношение для массового слоя', LAl / LFe), value('Отношение для сантиметра пути', (rhoFe / LFe) / (rhoAl / LAl))],
    'По массе $S_{\\rm Fe}/S_{\\rm Al}=24.4/13.9=1.755$. По длине $S_{\\rm Fe}/S_{\\rm Al}=(7.8/13.9)/(2.7/24.4)=5.071$.');
};

const betaFlux: Gen = (rng) => {
  const T = pick(rng, [1.4, 1.6, 1.9, 2.2]);
  const x = ri(rng, 1, 2);
  const mu = 2.7 * 22 * T ** (-4 / 3);
  const f = Math.exp(-mu * x / 10);
  return problem('beta-flux',
    `У β-спектра максимальная энергия ${T} МэВ. Какой процент начального потока останется после ${x} мм Al ($\\rho=2.7$ г/см³)? Примените приближение 4.15 сборника.`,
    'Здесь меняется число электронов в потоке. Коэффициент μₑ вычисляется из максимальной энергии спектра.',
    [value('Остаток потока (можно с %)', f)],
    `$\\mu_e=22\\rho T_{\\max}^{-4/3}=${fmt(mu)}$ см⁻¹, $100J/J_0=100e^{-\\mu_e x}=${fmt(100 * f)}$%.`);
};

const gammaFe = [[0.5, 0.08414], [1.5, 0.04883], [2, 0.04265], [5, 0.03146]] as const;
const gammaPb = [[0.8, 0.0887], [2, 0.04606], [3, 0.04234], [4, 0.04197]] as const;

const gammaChange: Gen = (rng) => {
  const [E, k] = pick(rng, gammaFe);
  const x = ri(rng, 2, 7);
  const change = pick(rng, [-1, 1]) * x;
  const f = Math.exp(-7.8 * k * change / 10);
  return problem('gamma-change',
    `Толщину железной пластинки ${change < 0 ? 'уменьшили' : 'увеличили'} на ${x} мм. Каково отношение нового потока γ-квантов к прежнему? $E_\\gamma=${E}$ МэВ, $\\mu/\\rho=${k}$ см²/г, $\\rho=7.8$ г/см³.`,
    'В формуле отношения остаётся только разность толщин с её знаком.',
    [value('$I_2/I_1$', f)],
    `$I_2/I_1=e^{-(\\mu/\\rho)\\rho\\Delta x}$, $\\Delta x=${change / 10}$ см. Ответ $${fmt(f)}$.`);
};

const gammaSection: Gen = (rng) => {
  const [E, k] = pick(rng, gammaPb);
  const sigma = k * 206 / NA * 1e24;
  return problem('gamma-section',
    `Для γ-квантов ${E} МэВ в Pb-206 табличное $\\mu/\\rho=${k}$ см²/г. Найдите полное микроскопическое сечение в барнах на атом.`,
    'Сократи ρ в равенстве μ = (ρNₐ/M)σ. Переведи см² в барны.',
    [value('$\\sigma$', sigma, 'б/атом')],
    `$\\sigma=(\\mu/\\rho)M/N_A=${fmt(sigma)}$ б/атом при $M\\approx206$ г/моль.`);
};

const gammaPaths: Gen = (rng) => {
  const [E, k] = pick(rng, gammaFe);
  const L = 1 / (7.8 * k);
  return problem('gamma-paths',
    `У γ-квантов с энергией ${E} МэВ в железе $\\mu/\\rho=${k}$ см²/г. Найдите свободный пробег и длину половинного ослабления, если $\\rho=7.8$ г/см³.`,
    'Переведи массовый коэффициент в линейный. Полуслой короче среднего пути.',
    [value('$\\ell$', L, 'см'), value('$x_{1/2}$', L * LN2, 'см')],
    `$\\ell=1/(\\rho(\\mu/\\rho))=${fmt(L)}$ см. $x_{1/2}=\\ell\\ln2=${fmt(L * LN2)}$ см.`);
};

const gammaChannel: Gen = (rng) => {
  const x = ri(rng, 3, 9) / 10;
  const mu = 0.5;
  const partial = 0.12;
  const p = partial / mu * -Math.expm1(-mu * x);
  return problem('gamma-channel',
    `Узкий пучок γ-квантов падает на слой ${x} см. Полный коэффициент ослабления 0.50 см⁻¹, фотоэффекта 0.12 см⁻¹. Какой процент фотонов испытает фотоэффект как первое взаимодействие?`,
    'Сначала вычисли долю фотонов с любым первым взаимодействием. Доля фотоэффекта среди них постоянна.',
    [value('Вероятность (можно с %)', p)],
    `$P_{\\rm Ф}=(\\mu_{\\rm Ф}/\\mu)(1-e^{-\\mu x})=${fmt(100 * p)}$%.`);
};

const activityTime: Gen = (rng) => {
  const fall = ri(rng, 15, 45);
  const years = -30 * Math.log1p(-fall / 100) / LN2;
  return problem('activity-time',
    `За сколько лет активность Cs-137 упадёт на ${fall}%, если период полураспада равен 30 годам?`,
    'Для логарифма нужна доля оставшейся активности.',
    [value('$t$', years, 'лет')],
    `$\\mathcal A/\\mathcal A_0=1-${fall}/100=2^{-t/30}$, откуда $t=${fmt(years)}$ лет.`);
};

const activityHeat: Gen = (rng) => {
  const mg = ri(rng, 2, 8);
  const periods = ri(rng, 1, 4);
  const decays = (mg / 1000 / 222) * NA * (1 - 2 ** -periods);
  const heat = 5.49 * decays * J_PER_MEV / 1e6;
  return problem('decay-heat',
    `Изначально в образце ${mg} мг Rn-222. За каждый распад в образце остаётся 5.49 МэВ. Какое тепло выделится за ${periods} периода полураспада? Считайте вклад дочерних распадов нулевым.`,
    'Вычисли число распавшихся ядер, а затем переведи энергию из МэВ в МДж.',
    [value('$W$', heat, 'МДж')],
    `$N_{\\text{расп}}=(mN_A/M)(1-2^{-${periods}})=${fmt(decays)}$. $W=5.49N_{\\text{расп}}\\cdot 1.602\\cdot10^{-19}=${fmt(heat)}$ МДж.`);
};

const activityMass: Gen = (rng) => {
  const activity = ri(rng, 50, 180) * 1e4;
  const half = 87.4 * 86400;
  const mass = activity * half / LN2 * 35 / NA;
  return problem('activity-mass',
    `Активность S-35 составляет $${fmt(activity)}$ Бк. Найдите массу изотопа в граммах. Период полураспада 87.4 сут.`,
    'Из Бк и λ в с⁻¹ получи число ядер. Ещё нужны молярная масса и число Авогадро.',
    [value('$m$', mass, 'г')],
    `$N=\\mathcal A/\\lambda$, $\\lambda=\\ln2/(87.4\\cdot86400)$. $m=35N/N_A=${fmt(mass)}$ г.`);
};

const activation: Gen = (rng) => {
  const q = ri(rng, 2, 9) * 1e5;
  const irr = ri(rng, 1, 4);
  const cool = ri(rng, 1, 3);
  const a = q * (1 - 2 ** -irr) * 2 ** -cool;
  return problem('activation',
    `Во время облучения каждую секунду образуется $${fmt(q)}$ радиоактивных ядер. Облучение длится ${irr} периода полураспада, после него образец выдерживают ещё ${cool} периода. Найдите конечную активность. В начале активных ядер не было.`,
    'Сначала накопление до выключения, потом экспоненциальное убывание.',
    [value('$\\mathcal A$', a, 'Бк')],
    `$\\mathcal A_{\\rm off}=q(1-2^{-${irr}})$. После выдержки $\\mathcal A=\\mathcal A_{\\rm off}2^{-${cool}}=${fmt(a)}$ Бк.`);
};

const balances = [
  { tex: '\\tau^+\\to\\mu^+ + \\bar\\nu_\\mu+\\bar\\nu_\\tau', ok: 0, why: '$L_\\mu$: 0 слева, $-2$ справа.' },
  { tex: '\\tau^+\\to\\mu^+ + \\nu_\\mu+\\bar\\nu_\\tau', ok: 1, why: '$L_\\mu=-1+1=0$, $L_\\tau=-1$ с обеих сторон. Заряд и барионное число тоже совпадают.' },
  { tex: 'p\\to e^++\\gamma+\\gamma', ok: 0, why: '$B:1\\to0$ и $L_e:0\\to -1$. Электрический заряд равен +1 с обеих сторон.' },
  { tex: '\\pi^+\\to e^+ + \\nu_\\mu', ok: 0, why: '$L_e:0\\to-1$ и $L_\\mu:0\\to+1$.' },
  { tex: '\\pi^+\\to \\mu^+ + \\nu_\\mu', ok: 1, why: '$Q/e=1$ с обеих сторон, $B=0$ и $L_\\mu=-1+1=0$ справа.' },
  { tex: '\\mu^-\\to e^-+\\bar\\nu_e+\\nu_\\mu', ok: 1, why: '$Q/e=-1$, $B=0$, $L_e=1-1=0$ и $L_\\mu=1$ с обеих сторон.' },
  { tex: 'p+p\\to p+p+p+e^-', ok: 0, why: '$Q/e=2$ с обеих сторон, однако $B:2\\to3$ и $L_e:0\\to1$.' },
] as const;

const conservation: Gen = (rng) => {
  const p = pick(rng, balances);
  return problem('conservation',
    `Проходит ли реакция $${p.tex}$ проверку электрического заряда, барионного и ароматных лептонных чисел? Введите 1, если все сохраняются, или 0, если есть нарушение. На бумаге запишите баланс.`,
    'Лептонное число частицы +1, античастицы −1. Суммируй каждое семейство отдельно.',
    [integer('1 — да, 0 — нет', p.ok)],
    `${p.ok ? 'Да.' : 'Нет.'} ${p.why}`);
};

const recoil: Gen = (rng) => {
  const A = pick(rng, [192, 196, 200, 204, 210, 212]);
  const T = ri(rng, 55, 75) / 10;
  const mass = A - 4;
  const Td = 4 * T / mass;
  const speed = C_LIGHT / 1000 * Math.sqrt(2 * Td / (mass * AMU));
  return problem('alpha-recoil',
    `Покоящийся Po-${A} испускает α-частицу с энергией ${T} МэВ. Найдите энергию отдачи дочернего ядра в кэВ и его скорость в км/с. Возьмите массы равными массовым числам в а.е.м.`,
    'Модули импульсов одинаковы. Кинетическая энергия обратно пропорциональна массе при данном импульсе.',
    [value('$T_d$', Td * 1000, 'кэВ'), value('$v_d$', speed, 'км/с')],
    `$T_d=(4/${mass})T_\\alpha=${fmt(Td * 1000)}$ кэВ. $v_d=c\\sqrt{2T_d/(m_dc^2)}=${fmt(speed)}$ км/с.`);
};

const betaDecay: Gen = (rng) => {
  const difference = pick(rng, [0.65, 0.9, 1.3, 1.9, 2.4]);
  const q = difference - 2 * ME;
  return problem('beta-energy',
    `Разность атомных масс родителя и ядра с тем же A и зарядом Z−1 соответствует ${difference} МэВ. Доступны ли переходы в основное состояние через β⁺ и электронный захват? Запишите 1 для энергетически доступного канала, 0 для недоступного.`,
    'Из разности атомных масс для β⁺ вычти 2mₑc². Для электронного захвата сравни полную Q с нулём.',
    [integer('β⁺', Number(q > 0)), integer('Электронный захват', 1)],
    `$Q_{\\beta^+}=${difference}-1.022=${fmt(q)}$ МэВ, $Q_{\\rm EC}=${difference}$ МэВ. Допустимы каналы с положительной $Q$.`);
};

export const KR2_SLOTS: Slot[] = [
  { topic: 'Пробеги и ионизация', gens: [alphaLayer, alphaFoil, electronRange, ionPairs, rutherford] },
  { topic: 'Электроны и радиационные потери', gens: [radLength, radEntrance, radShare, radRatio, betaFlux] },
  { topic: 'Взаимодействие γ-квантов', gens: [gammaChange, gammaSection, gammaPaths, gammaChannel] },
  { topic: 'Активность, распад и активация', gens: [activityTime, activityHeat, activityMass, activation] },
  { topic: 'Законы сохранения и продукты распада', gens: [conservation, recoil, betaDecay, conservation] },
];
