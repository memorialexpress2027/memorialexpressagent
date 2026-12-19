import { NGL_LOGO_DATA_URI, WELLABE_LOGO_DATA_URI } from './carrierLogos.js';

export const STATES_EN = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
  ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'],
  ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'],
  ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'],
  ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'],
  ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
  ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'],
  ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'],
  ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'],
  ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'],
  ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
];

export const STATES_ES = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
  ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'Distrito de Columbia'],
  ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawái'], ['ID', 'Idaho'], ['IL', 'Illinois'],
  ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Luisiana'],
  ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'],
  ['MS', 'Misisipi'], ['MO', 'Misuri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
  ['NH', 'Nuevo Hampshire'], ['NJ', 'Nueva Jersey'], ['NM', 'Nuevo México'], ['NY', 'Nueva York'],
  ['NC', 'Carolina del Norte'], ['ND', 'Dakota del Norte'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'],
  ['PA', 'Pensilvania'], ['RI', 'Isla de Rhode'], ['SC', 'Carolina del Sur'], ['SD', 'Dakota del Sur'],
  ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'],
  ['WA', 'Washington'], ['WV', 'Virginia Occidental'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
];

export const ENGINE_METADATA = {
  'series-23': {
    id: 'series-23',
    logo: NGL_LOGO_DATA_URI,
    defaultTerm: '10',
    minAge: 0,
    maxAge: 99,
    en: {
      launcherLabel: 'NGL Series 23 Quoter',
      headerTitle: 'Series 23 Quoter',
      headerSubtitle: 'National Guardian Life',
      logoAlt: 'National Guardian Life logo',
      footerLeft: 'NGL Series 23',
      footerRight: 'Agent use only',
      ageLabel: 'Age (0–99)',
      termLabel: 'Pay Term',
      terms: [
        { value: '1', label: 'Single Pay' },
        { value: '3', label: '3 Years' },
        { value: '5', label: '5 Years' },
        { value: '10', label: '10 Years' },
      ],
    },
    es: {
      launcherLabel: 'Cotizador NGL Serie 23',
      headerTitle: 'Cotizador Serie 23',
      headerSubtitle: 'National Guardian Life',
      logoAlt: 'Logotipo de National Guardian Life',
      footerLeft: 'NGL Serie 23',
      footerRight: 'Solo para agentes',
      ageLabel: 'Edad (0–99)',
      termLabel: 'Plazo de pago',
      terms: [
        { value: '1', label: 'Pago único' },
        { value: '3', label: '3 años' },
        { value: '5', label: '5 años' },
        { value: '10', label: '10 años' },
      ],
    },
  },
  course: {
    id: 'course',
    logo: WELLABE_LOGO_DATA_URI,
    defaultTerm: '3',
    minAge: 0,
    maxAge: 85,
    en: {
      launcherLabel: 'Wellabe Course Quoter',
      headerTitle: 'Course Series',
      headerSubtitle: 'Wellabe Quoter',
      logoAlt: 'Wellabe logo',
      footerLeft: 'Wellabe Course Series',
      footerRight: 'Supplied monthly EFT chart',
      ageLabel: 'Age (0–85)',
      termLabel: 'Pay Term (Monthly EFT)',
      terms: [
        { value: '1', label: '12 Mos' },
        { value: '3', label: '3 Yrs' },
        { value: '5', label: '5 Yrs' },
        { value: '10', label: '10 Yrs' },
      ],
    },
    es: {
      launcherLabel: 'Cotizador Wellabe Course',
      headerTitle: 'Serie Course',
      headerSubtitle: 'Cotizador Wellabe',
      logoAlt: 'Logotipo de Wellabe',
      footerLeft: 'Wellabe Serie Course',
      footerRight: 'Tabla de tarifas EFT mensual',
      ageLabel: 'Edad (0–85)',
      termLabel: 'Plazo de pago (EFT mensual)',
      terms: [
        { value: '1', label: '12 meses' },
        { value: '3', label: '3 años' },
        { value: '5', label: '5 años' },
        { value: '10', label: '10 años' },
      ],
    },
  },
  journey: {
    id: 'journey',
    logo: WELLABE_LOGO_DATA_URI,
    defaultTerm: '3',
    minAge: 0,
    maxAge: 87,
    en: {
      launcherLabel: 'Wellabe Journey Quoter',
      headerTitle: 'Journey Series',
      headerSubtitle: 'Wellabe Quoter',
      logoAlt: 'Wellabe logo',
      footerLeft: 'Wellabe Journey Series',
      footerRight: 'Supplied monthly EFT chart',
      ageLabel: 'Age (0–87)',
      termLabel: 'Pay Term (Monthly EFT)',
      terms: [
        { value: '1', label: 'Single Pay' },
        { value: '3', label: '3 Yrs' },
        { value: '5', label: '5 Yrs' },
        { value: '10', label: '10 Yrs' },
      ],
    },
    es: {
      launcherLabel: 'Cotizador Wellabe Journey',
      headerTitle: 'Serie Journey',
      headerSubtitle: 'Cotizador Wellabe',
      logoAlt: 'Logotipo de Wellabe',
      footerLeft: 'Wellabe Serie Journey',
      footerRight: 'Tabla de tarifas EFT mensual',
      ageLabel: 'Edad (0–87)',
      termLabel: 'Plazo de pago (EFT mensual)',
      terms: [
        { value: '1', label: 'Pago único' },
        { value: '3', label: '3 años' },
        { value: '5', label: '5 años' },
        { value: '10', label: '10 años' },
      ],
    },
  },
};

/* =========================================================================
   1. NGL SERIES 23 ENGINE (Exact rate sheet 3315RC-S23-S/G-03/23 & BigInt)
   ========================================================================= */

// Factors stored in millionths. Columns: annual, semiannual, quarterly, direct monthly, monthly EFT.
export const NGL_RATE_TABLE = {
  '3': [
    [50, [390000, 195000, 97500, 32500, 32500], [401000, 200500, 100250, 33417, 33417]],
    [55, [419000, 209500, 104750, 34917, 34917], [430000, 215000, 107500, 35833, 35833]],
    [60, [446000, 223000, 111500, 37167, 37167], [459000, 229500, 114750, 38250, 38250]],
    [65, [460000, 230000, 115000, 38333, 38333], [474000, 237000, 118500, 39500, 39500]],
    [70, [472000, 236000, 118000, 39333, 39333], [486000, 243000, 121500, 40500, 40500]],
    [75, [495000, 247500, 123750, 41250, 41250], [510000, 255000, 127500, 42500, 42500]],
    [80, [510000, 255000, 127500, 42500, 42500], [525000, 262500, 131250, 43750, 43750]],
    [85, [539000, 269500, 134750, 44916, 44916], [556000, 278000, 139000, 46333, 46333]],
    [90, [567000, 283500, 141750, 47250, 47250], [583000, 291500, 145750, 48583, 48583]],
  ],
  '5': [
    [50, [261000, 130500, 65250, 21750, 21750], [269000, 134500, 67250, 22417, 22417]],
    [55, [278000, 139000, 69500, 23167, 23167], [287000, 143500, 71750, 23917, 23917]],
    [60, [296000, 148000, 74000, 24667, 24667], [305000, 152500, 76250, 25417, 25417]],
    [65, [308000, 154000, 77000, 25667, 25667], [317000, 158500, 79250, 26417, 26417]],
    [70, [315000, 157500, 78750, 26250, 26250], [324000, 162000, 81000, 27000, 27000]],
    [75, [327000, 163500, 81750, 27250, 27250], [337000, 168500, 84250, 28083, 28083]],
    [80, [344000, 172000, 86000, 28667, 28667], [355000, 177500, 88750, 29583, 29583]],
    [85, [373000, 186500, 93250, 31083, 31083], [389000, 194500, 97250, 32417, 32417]],
  ],
  '10': [
    [50, [170000, 85000, 42500, 14167, 14167], [175000, 87500, 43750, 14583, 14583]],
    [55, [180000, 90000, 45000, 15000, 15000], [186000, 93000, 46500, 15500, 15500]],
    [60, [191000, 95500, 47750, 15917, 15917], [197000, 98500, 49250, 16417, 16417]],
    [65, [197000, 98500, 49250, 16417, 16417], [203000, 101500, 50750, 16917, 16917]],
    [70, [206000, 103000, 51500, 17167, 17167], [211000, 105500, 52750, 17583, 17583]],
    [75, [222000, 111000, 55500, 18500, 18500], [229000, 114500, 57250, 19083, 19083]],
    [80, [251000, 125500, 62750, 20917, 20917], [258000, 129000, 64500, 21500, 21500]],
  ],
};

const NGL_MODE_INDEX = { annual: 0, semi: 1, quarterly: 2, monthly: 4 };
const NGL_MODE_MULT = { monthly: 1, quarterly: 3, semi: 6, annual: 12 };
const NGL_MODE_LABEL_EN = { monthly: '/mo', quarterly: '/quarter', semi: '/6 mos', annual: '/yr' };
const NGL_MODE_LABEL_ES = { monthly: '/mes', quarterly: '/trim.', semi: '/6 meses', annual: '/año' };
const NGL_MODE_NAME_ES = { monthly: 'mensual', quarterly: 'trimestral', semi: 'semestral', annual: 'anual' };

export function parseFaceCents(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(trimmed)) return null;
  const [whole, fraction = ''] = trimmed.split('.');
  return BigInt(whole || '0') * 100n + BigInt(fraction.padEnd(2, '0'));
}

export function fmtCents(cents) {
  return '$' + (cents / 100n).toLocaleString('en-US') + '.' + (cents % 100n).toString().padStart(2, '0');
}

export function premiumCents(faceCents, factor) {
  return (faceCents * BigInt(factor)) / 1000000n;
}

export function getNglRateFactor(age, term, coverage, mode) {
  if (!Number.isInteger(age) || age < 0 || age > 99) return null;
  if (term === '1') return 1000000;
  const rows = NGL_RATE_TABLE[term];
  if (!rows) return null;
  const row = rows.find((r) => age <= r[0]);
  return row ? row[coverage === 'gi' ? 2 : 1][NGL_MODE_INDEX[mode]] : null;
}

export function calculateSeries23({ faceAmountRaw, ageRaw, coverage = 'first', term = '10', mode = 'monthly' }, lang = 'en') {
  const isEs = lang === 'es';
  const faceCents = parseFaceCents(faceAmountRaw);
  const ageStr = String(ageRaw ?? '').trim();
  const age = ageStr === '' ? NaN : Number(ageStr);

  const sub =
    term === '5' && mode === 'annual'
      ? isEs
        ? 'Estimación anual a 5 años: la primera columna de la tabla dice Pago único. Confirme con la aseguradora.'
        : '5-pay annual estimate: first column labeled Single Pay in source. Confirm with carrier.'
      : isEs
      ? 'Tabla de tarifas Serie 23 (03/23). La disponibilidad y los límites varían por estado.'
      : 'Series 23 rate sheet (03/23). State availability and limits may vary.';

  if (faceCents === null || faceCents <= 0n) {
    return {
      valid: false,
      label: isEs ? 'Ingrese un monto de cobertura válido' : 'Enter valid face amount',
      value: '$—',
      sub,
      gi: null,
    };
  }

  const factor = getNglRateFactor(age, term, coverage, mode);
  if (factor === null) {
    return {
      valid: false,
      label: isEs ? 'No disponible para esta edad' : 'Not available for this age',
      value: '$—',
      sub,
      gi: null,
    };
  }

  const displayVal = premiumCents(faceCents, factor);
  const label =
    term === '1'
      ? isEs
        ? 'Pago único'
        : 'Single Payment'
      : isEs
      ? `Prima estimada (${NGL_MODE_NAME_ES[mode]})`
      : `Estimated (${mode.charAt(0).toUpperCase() + mode.slice(1)})`;

  const value =
    term === '1'
      ? fmtCents(displayVal)
      : fmtCents(displayVal) + (isEs ? NGL_MODE_LABEL_ES[mode] : NGL_MODE_LABEL_EN[mode]);

  let gi = null;
  if (coverage === 'gi') {
    const rows = [];
    for (let m = 1; m <= 25; m++) {
      const interval = NGL_MODE_MULT[mode];
      const payments = Math.min(Math.ceil(m / interval), (Number(term) * 12) / interval);
      const paid = term === '1' ? displayVal : displayVal * BigInt(payments);
      let rule;
      let covers;
      if (m <= 12) {
        rule = isEs ? 'Devolución + 3%' : 'ROP + 3%';
        covers = (paid * 103n) / 100n;
      } else if (m <= 24) {
        rule = '70%';
        covers = (faceCents * 70n) / 100n;
      } else {
        rule = '100%';
        covers = faceCents;
      }
      rows.push({
        month: m,
        col2: rule,
        col3: fmtCents(paid),
        col4: fmtCents(covers),
      });
    }
    gi = {
      variant: 'ngl',
      heading: isEs ? 'Beneficios de emisión garantizada (25 meses)' : '25-Month Guaranteed Issue Schedule',
      badge: isEs ? 'Devolución + 3% → 70% → 100%' : 'ROP+3% → 70% → 100%',
      headers: isEs
        ? ['Mes', 'Regla del beneficio', 'Total pagado por el cliente', 'Compañía paga']
        : ['Month', 'Benefit Rule', 'Client Paid (Total)', 'Company Pays'],
      footnote: isEs
        ? 'Se supone que los pagos se hacen puntualmente desde el mes 1 y que la póliza sigue vigente. El mes 25 representa el mes 25 en adelante.'
        : 'Assumes scheduled payments are made on time, starting in month 1, and coverage remains active. Month 25 represents month 25 onward.',
      rows,
    };
  }

  return { valid: true, label, value, sub, gi };
}

/* =========================================================================
   2 & 3. WELLABE COURSE & WELLABE JOURNEY ENGINES (Exact charts & rounding)
   ========================================================================= */

// Round to four decimal places, then raise any nonzero fraction to the next whole dollar.
export function roundPremium(amount) {
  return Math.ceil(Number(amount.toFixed(4)));
}

export const COURSE_RATE_CHART = [
  [45, 3.08333, 2.06667, 1.35833],
  [50, 3.16667, 2.10000, 1.37500],
  [55, 3.33333, 2.21667, 1.43333],
  [60, 3.41667, 2.33333, 1.50833],
  [65, 3.50000, 2.43333, 1.56667],
  [70, 3.66667, 2.55000, 1.68333],
  [75, 3.83333, 2.61667, 1.80833],
  [80, 4.08333, 2.73333, 2.04167],
  [85, 4.08333, 2.88333, null],
];

// Max age, 3-year GI/First Day, 5-year GI/First Day, 10-year GI/First Day.
export const JOURNEY_RATE_CHART = [
  [35, 3.82773, 3.72273, 2.56773, 2.49136, 1.67045, 1.62273],
  [45, 3.82773, 3.72273, 2.56773, 2.49136, 1.67045, 1.62273],
  [50, 3.82773, 3.72273, 2.56773, 2.49136, 1.67045, 1.62273],
  [55, 4.10455, 3.99955, 2.73955, 2.65364, 1.77545, 1.71818],
  [60, 4.38136, 4.25727, 2.91136, 2.82545, 1.88045, 1.82318],
  [65, 4.52455, 4.39091, 3.02591, 2.94, 1.93773, 1.88045],
  [70, 4.63909, 4.50545, 3.09273, 3.00682, 2.01409, 1.96636],
  [75, 4.86818, 4.725, 3.21682, 3.12136, 2.18591, 2.11909],
  [80, 5.01136, 4.86818, 3.38864, 3.28364, 2.46273, 2.39591],
  [85, 5.30727, 5.145, 3.71318, 3.56045, null, null],
  [87, 5.565, 5.41227, null, null, null, null],
];

export const WELLABE_GI_BENEFITS = {
  '1': [94, 188, 282, 376, 470, 564, 658, 752, 846, 940, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000],
  '3': [41, 82, 123, 164, 205, 246, 287, 328, 369, 410, 451, 500, 541, 582, 623, 664, 705, 746, 787, 828, 869, 910, 951, 1000, 1000],
  '5': [33, 66, 99, 132, 165, 198, 231, 264, 297, 330, 363, 400, 441, 482, 523, 564, 605, 646, 687, 728, 769, 810, 851, 900, 1000],
  '10': [25, 50, 75, 100, 125, 150, 175, 200, 225, 250, 275, 300, 333, 366, 399, 432, 465, 498, 531, 564, 597, 630, 663, 700, 1000],
};

function fmtUsd(v) {
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function fmtUsdWhole(v) {
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

function buildWellabeGiSchedule({ face, monthly, freq, term, isCourse, single = false, isEs }) {
  const rates = WELLABE_GI_BENEFITS[term];
  if (!rates) return null;

  const termLabel =
    term === '1'
      ? isEs
        ? 'Tabla de pago único'
        : 'One Pay schedule'
      : isEs
      ? `Tabla de pagos a ${term} años`
      : `${term} Pay schedule`;

  const baseWarning =
    term === '1' && isCourse
      ? isEs
        ? 'Tabla ilustrativa de pago único; confirme con la aseguradora si aplica al plazo de 12 meses.'
        : 'Illustrative One Pay schedule only; confirm applicability to the 12-month option with carrier.'
      : isEs
      ? 'Beneficio por fallecimiento limitado según el mes de vigencia.'
      : 'Limited death benefit by policy month.';

  const warningTail = isEs
    ? ' El total pagado por el cliente es una estimación acumulada, suponiendo pagos al inicio de cada período y que la póliza sigue vigente.'
    : ' Client paid is cumulative estimated payments, assuming payments are made at the start of each payment period and the policy remains in force.';

  const paid = (month) =>
    single ? monthly : monthly * freq * Math.ceil(Math.min(month, Number(term) * 12) / freq);

  const rows = rates.map((r, i) => ({
    month: i + 1,
    col2: fmtUsdWhole(paid(i + 1)),
    col3: `${(r / 10).toFixed(1)}%`,
    col4: fmtUsdWhole(Math.ceil(Number(((face * r) / 1000).toFixed(8)))),
  }));

  return {
    variant: 'wellabe',
    heading: isEs
      ? 'Beneficio por fallecimiento — emisión garantizada'
      : 'Guaranteed Issue Death Benefit',
    termLabel,
    warning: baseWarning + warningTail,
    headers: isEs
      ? ['Mes', 'Cliente pagó', '% del beneficio', 'Compañía paga']
      : ['Month', 'Client Paid', 'Benefit %', 'Company Pays'],
    rows,
  };
}

export function getCourseChartRate(age, term) {
  if (!Number.isInteger(age) || age < 0 || age > 85) return null;
  const row = COURSE_RATE_CHART.find((r) => age <= r[0]);
  const col = { '3': 1, '5': 2, '10': 3 }[term];
  return row && col !== undefined ? row[col] : null;
}

export function getJourneyChartRate(age, term, coverage) {
  if (!Number.isInteger(age) || age < 0 || age > 87) return null;
  const row = JOURNEY_RATE_CHART.find((r) => age <= r[0]);
  const baseCol = { '3': 1, '5': 3, '10': 5 }[term];
  const col = baseCol === undefined ? undefined : baseCol + (coverage === 'first' ? 1 : 0);
  return row && col !== undefined ? row[col] : null;
}

export function calculateWellabeCourse(
  { faceAmountRaw, ageRaw, coverage = 'first', term = '3', payMethod = 'eft', freq = 1 },
  lang = 'en'
) {
  const isEs = lang === 'es';
  const faceStr = String(faceAmountRaw ?? '').trim();
  const face = Number(faceStr);
  const ageStr = String(ageRaw ?? '').trim();
  const age = Number(ageStr);
  const freqNum = Number(freq) || 1;
  const freqSuffix = isEs
    ? { 1: '/mes', 3: '/trim.', 6: '/6 meses', 12: '/año' }[freqNum] || ''
    : { 1: '/mo', 3: '/qtr', 6: '/6 mos', 12: '/yr' }[freqNum] || '';

  if (!faceStr || !Number.isFinite(face) || face <= 0) {
    return {
      valid: false,
      label: isEs ? 'Ingrese el monto de cobertura' : 'Enter Face Amount',
      value: '—',
      sub: isEs ? 'Ingrese una cantidad positiva en dólares.' : 'Use a positive dollar amount.',
      gi: null,
    };
  }
  if (!ageStr || !Number.isInteger(age) || age < 0 || age > 85) {
    return {
      valid: false,
      label: isEs ? 'Edad fuera de la tabla' : 'Age Outside Chart',
      value: '—',
      sub: isEs ? 'Ingrese una edad entera de 0 a 85 años.' : 'Enter a whole age from 0 to 85.',
      gi: null,
    };
  }

  if (term === '1') {
    const monthly = roundPremium(face / 12) + (payMethod === 'card' ? 2 : 0);
    return {
      valid: true,
      label: isEs ? '12 meses — estimación sin verificar' : '12-Month — unverified estimate',
      value: fmtUsd(monthly * freqNum) + freqSuffix,
      sub: isEs
        ? 'La tarifa de 12 meses no figura en la tabla proporcionada. Solo es una estimación.'
        : '12-month rate not in supplied chart. Original widget estimate only.',
      gi:
        coverage === 'gi'
          ? buildWellabeGiSchedule({ face, monthly, freq: freqNum, term, isCourse: true, single: false, isEs })
          : null,
    };
  }

  const rate = getCourseChartRate(age, term);
  if (rate == null) {
    return {
      valid: false,
      label: isEs ? 'No disponible' : 'Not Available',
      value: '—',
      sub: isEs
        ? 'La tabla proporcionada no incluye una tarifa para esta edad y plazo.'
        : 'No rate for this age and payment term in the supplied chart.',
      gi: null,
    };
  }

  const raw = (face * rate) / 100;
  const roundedMonthly = roundPremium(raw);
  const adjusted = roundedMonthly + (payMethod === 'card' ? 2 : 0);

  const isVerifiedEftMonthly = freqNum === 1 && payMethod === 'eft';
  return {
    valid: true,
    label: isVerifiedEftMonthly
      ? isEs
        ? 'Prima mensual (EFT)'
        : 'Monthly EFT Premium'
      : isEs
      ? 'Pago estimado sin verificar'
      : 'Unverified Payment Estimate',
    value: isVerifiedEftMonthly
      ? fmtUsd(roundedMonthly) + (isEs ? '/mes' : '/mo')
      : fmtUsd(adjusted * freqNum) + freqSuffix,
    sub: isVerifiedEftMonthly
      ? ''
      : isEs
      ? 'La aseguradora no ha verificado esta modalidad de pago ni los cargos.'
      : 'Payment mode and fees not verified by carrier.',
    gi:
      coverage === 'gi'
        ? buildWellabeGiSchedule({ face, monthly: adjusted, freq: freqNum, term, isCourse: true, single: false, isEs })
        : null,
  };
}

export function calculateWellabeJourney(
  { faceAmountRaw, ageRaw, state = 'CA', coverage = 'first', term = '3', payMethod = 'eft', freq = 1 },
  lang = 'en'
) {
  const isEs = lang === 'es';
  const faceStr = String(faceAmountRaw ?? '').trim();
  const face = Number(faceStr);
  const ageStr = String(ageRaw ?? '').trim();
  const age = Number(ageStr);
  const freqNum = Number(freq) || 1;
  const freqSuffix = isEs
    ? { 1: '/mes', 3: '/trim.', 6: '/6 meses', 12: '/año' }[freqNum] || ''
    : { 1: '/mo', 3: '/qtr', 6: '/6 mos', 12: '/yr' }[freqNum] || '';

  if (!faceStr || !Number.isFinite(face) || face <= 0) {
    return {
      valid: false,
      label: isEs ? 'Ingrese el monto de cobertura' : 'Enter Face Amount',
      value: '—',
      sub: isEs ? 'Ingrese una cantidad positiva en dólares.' : 'Use a positive dollar amount.',
      gi: null,
    };
  }
  if (!ageStr || !Number.isInteger(age) || age < 0 || age > 87) {
    return {
      valid: false,
      label: isEs ? 'Edad fuera de la tabla' : 'Age Outside Chart',
      value: '—',
      sub: isEs ? 'Ingrese una edad entera de 0 a 87 años.' : 'Enter a whole age from 0 to 87.',
      gi: null,
    };
  }

  if (state === 'MO' && coverage === 'gi' && age > 75) {
    return {
      valid: false,
      label: isEs ? 'No disponible en Misuri' : 'Not Available in Missouri',
      value: '—',
      sub: isEs ? 'Emisión garantizada limitada a los 75 años.' : 'Guaranteed Issue limited to age 75.',
      gi: null,
    };
  }

  if (state === 'WI' && term === '10' && age > 79) {
    return {
      valid: false,
      label: isEs ? 'No disponible en Wisconsin' : 'Not Available in Wisconsin',
      value: '—',
      sub: isEs ? 'El plazo de 10 años está limitado a los 79 años.' : '10-pay limited to age 79.',
      gi: null,
    };
  }

  if (term === '1') {
    const singlePay = roundPremium(face);
    return {
      valid: true,
      label: isEs ? 'Pago único — estimación sin verificar' : 'Single Pay — unverified estimate',
      value: fmtUsd(singlePay),
      sub: isEs
        ? 'La tarifa de pago único no figura en la tabla proporcionada. Estimación sin verificar.'
        : 'Single-pay rate not in supplied chart. Unverified estimate.',
      gi:
        coverage === 'gi'
          ? buildWellabeGiSchedule({ face, monthly: singlePay, freq: 1, term, isCourse: false, single: true, isEs })
          : null,
    };
  }

  const rate = getJourneyChartRate(age, term, coverage);
  if (rate == null) {
    return {
      valid: false,
      label: isEs ? 'No disponible' : 'Not Available',
      value: '—',
      sub: isEs
        ? 'La tabla proporcionada no incluye una tarifa para esta edad y plazo.'
        : 'No rate for this age and payment term in the supplied chart.',
      gi: null,
    };
  }

  const raw = (face * rate) / 100;
  const roundedMonthly = roundPremium(raw);
  const adjusted = roundedMonthly + (payMethod === 'card' ? 2 : 0);

  const isVerifiedEftMonthly = freqNum === 1 && payMethod === 'eft';
  return {
    valid: true,
    label: isVerifiedEftMonthly
      ? isEs
        ? 'Prima mensual (EFT)'
        : 'Monthly EFT Premium'
      : isEs
      ? 'Pago estimado sin verificar'
      : 'Unverified Payment Estimate',
    value: isVerifiedEftMonthly
      ? fmtUsd(roundedMonthly) + (isEs ? '/mes' : '/mo')
      : fmtUsd(adjusted * freqNum) + freqSuffix,
    sub: isVerifiedEftMonthly
      ? ''
      : isEs
      ? 'La aseguradora no ha verificado esta modalidad de pago ni los cargos.'
      : 'Payment mode and fees not verified by carrier.',
    gi:
      coverage === 'gi'
        ? buildWellabeGiSchedule({ face, monthly: adjusted, freq: freqNum, term, isCourse: false, single: false, isEs })
        : null,
  };
}

export function calculateInsuranceQuote(productId, params, lang = 'en') {
  if (productId === 'series-23') return calculateSeries23(params, lang);
  if (productId === 'course') return calculateWellabeCourse(params, lang);
  if (productId === 'journey') return calculateWellabeJourney(params, lang);
  return null;
}
