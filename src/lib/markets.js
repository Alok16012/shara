/**
 * Sample market, Starline, Jackpot, and historical chart data
 * for the local Matka Results & Charts portal.
 */

const MARKETS = [
  {
    slug: 'radha-morning',
    name: 'RADHA MORNING',
    category: 'DAY',
    openTime: '09:05 AM',
    closeTime: '10:05 AM',
    openPanna: '248',
    jodi: '47',
    closePanna: '368',
    status: 'CLOSED',
    highlight: false,
  },
  {
    slug: 'lata-morning',
    name: 'LATA MORNING',
    category: 'DAY',
    openTime: '10:50 AM',
    closeTime: '11:50 AM',
    openPanna: '159',
    jodi: '52',
    closePanna: '480',
    status: 'CLOSED',
    highlight: false,
  },
  {
    slug: 'sridevi',
    name: 'SRIDEVI',
    category: 'DAY',
    openTime: '11:25 AM',
    closeTime: '12:25 PM',
    openPanna: '248',
    jodi: '47',
    closePanna: '368',
    status: 'CLOSED',
    highlight: false,
  },
  {
    slug: 'time-bazar',
    name: 'TIME BAZAR',
    category: 'DAY',
    openTime: '12:57 PM',
    closeTime: '01:55 PM',
    openPanna: '159',
    jodi: '52',
    closePanna: '480',
    status: 'LIVE',
    highlight: false,
  },
  {
    slug: 'madhur-day',
    name: 'MADHUR DAY',
    category: 'DAY',
    openTime: '01:20 PM',
    closeTime: '02:20 PM',
    openPanna: '670',
    jodi: '38',
    closePanna: '125',
    status: 'LIVE',
    highlight: true,
  },
  {
    slug: 'milan-day',
    name: 'MILAN DAY',
    category: 'DAY',
    openTime: '02:55 PM',
    closeTime: '04:55 PM',
    openPanna: '349',
    jodi: '61',
    closePanna: '290',
    status: 'LIVE',
    highlight: true,
  },
  {
    slug: 'rajdhani-day',
    name: 'RAJDHANI DAY',
    category: 'DAY',
    openTime: '03:09 PM',
    closeTime: '05:09 PM',
    openPanna: '580',
    jodi: '3*',
    closePanna: '***',
    status: 'LIVE',
    highlight: false,
  },
  {
    slug: 'lata-day',
    name: 'LATA DAY',
    category: 'DAY',
    openTime: '03:15 PM',
    closeTime: '05:15 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'LIVE',
    highlight: false,
  },
  {
    slug: 'radha-day',
    name: 'RADHA DAY',
    category: 'DAY',
    openTime: '03:30 PM',
    closeTime: '04:30 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'LIVE',
    highlight: false,
  },
  {
    slug: 'kalyan',
    name: 'KALYAN',
    category: 'DAY',
    openTime: '03:42 PM',
    closeTime: '05:42 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'LIVE',
    highlight: true,
  },
  {
    slug: 'lata-night',
    name: 'LATA NIGHT',
    category: 'NIGHT',
    openTime: '06:20 PM',
    closeTime: '07:20 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'UPCOMING',
    highlight: false,
  },
  {
    slug: 'sridevi-night',
    name: 'SRIDEVI NIGHT',
    category: 'NIGHT',
    openTime: '07:05 PM',
    closeTime: '08:05 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'UPCOMING',
    highlight: false,
  },
  {
    slug: 'madhur-night',
    name: 'MADHUR NIGHT',
    category: 'NIGHT',
    openTime: '08:20 PM',
    closeTime: '10:20 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'UPCOMING',
    highlight: false,
  },
  {
    slug: 'milan-night',
    name: 'MILAN NIGHT',
    category: 'NIGHT',
    openTime: '08:55 PM',
    closeTime: '10:55 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'UPCOMING',
    highlight: true,
  },
  {
    slug: 'kalyan-night',
    name: 'KALYAN NIGHT',
    category: 'NIGHT',
    openTime: '09:30 PM',
    closeTime: '11:30 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'UPCOMING',
    highlight: true,
  },
  {
    slug: 'rajdhani-night',
    name: 'RAJDHANI NIGHT',
    category: 'NIGHT',
    openTime: '09:30 PM',
    closeTime: '11:40 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'UPCOMING',
    highlight: false,
  },
  {
    slug: 'main-bazar',
    name: 'MAIN BAZAR',
    category: 'NIGHT',
    openTime: '09:55 PM',
    closeTime: '11:59 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'UPCOMING',
    highlight: true,
  },
  {
    slug: 'radha-night',
    name: 'RADHA NIGHT',
    category: 'NIGHT',
    openTime: '10:00 PM',
    closeTime: '11:59 PM',
    openPanna: '***',
    jodi: '**',
    closePanna: '***',
    status: 'UPCOMING',
    highlight: false,
  },
];

const STARLINE_SLOTS = [
  { time: '10:00 AM', panna: '128', digit: '1', status: 'DECLARED' },
  { time: '11:00 AM', panna: '340', digit: '7', status: 'DECLARED' },
  { time: '12:00 PM', panna: '569', digit: '0', status: 'DECLARED' },
  { time: '01:00 PM', panna: '247', digit: '3', status: 'DECLARED' },
  { time: '02:00 PM', panna: '159', digit: '5', status: 'DECLARED' },
  { time: '03:00 PM', panna: '468', digit: '8', status: 'LIVE' },
  { time: '04:00 PM', panna: '***', digit: '*', status: 'UPCOMING' },
  { time: '05:00 PM', panna: '***', digit: '*', status: 'UPCOMING' },
  { time: '06:00 PM', panna: '***', digit: '*', status: 'UPCOMING' },
  { time: '07:00 PM', panna: '***', digit: '*', status: 'UPCOMING' },
  { time: '08:00 PM', panna: '***', digit: '*', status: 'UPCOMING' },
  { time: '09:00 PM', panna: '***', digit: '*', status: 'UPCOMING' },
];

const JACKPOT_SLOTS = [
  { time: '10:30 AM', jodi: '42', status: 'DECLARED' },
  { time: '12:30 PM', jodi: '87', status: 'DECLARED' },
  { time: '02:30 PM', jodi: '19', status: 'DECLARED' },
  { time: '04:30 PM', jodi: '63', status: 'LIVE' },
  { time: '06:30 PM', jodi: '**', status: 'UPCOMING' },
  { time: '08:30 PM', jodi: '**', status: 'UPCOMING' },
];

/**
 * Deterministic pseudo-random helper seeded by string so each market
 * produces stable, realistic historical Jodi & Panel charts.
 */
function createSeededRng(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function next() {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatPannaForDigit(digit, rng) {
  // Generate 3 ascending digits (0 acts as 10 in Matka panna ordering) whose sum % 10 === digit
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const a = Math.floor(rng() * 9) + 1;
    const b = Math.floor(rng() * 9) + 1;
    const c = (digit - ((a + b) % 10) + 10) % 10;
    const vals = [a, b, c].sort((x, y) => (x === 0 ? 10 : x) - (y === 0 ? 10 : y));
    if (vals[0] !== vals[1] && vals[1] !== vals[2]) {
      return vals.join('');
    }
  }
  return `12${(digit + 7) % 10}`;
}

function generateMarketCharts(slug, weeks = 12) {
  const rng = createSeededRng(slug);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const rows = [];

  const baseDate = new Date(2026, 8, 14); // Monday
  for (let w = 0; w < weeks; w += 1) {
    const start = new Date(baseDate);
    start.setDate(baseDate.getDate() + w * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const fmt = (d) =>
      `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

    const entries = days.map((day) => {
      const openDigit = Math.floor(rng() * 10);
      const closeDigit = Math.floor(rng() * 10);
      const jodi = `${openDigit}${closeDigit}`;
      const openPanna = formatPannaForDigit(openDigit, rng);
      const closePanna = formatPannaForDigit(closeDigit, rng);
      const isRed = openDigit === closeDigit || Math.abs(openDigit - closeDigit) === 5;
      return { day, openPanna, jodi, closePanna, isRed };
    });

    rows.push({
      weekRange: `${fmt(start)} - ${fmt(end)}`,
      entries,
    });
  }

  return rows;
}

module.exports = {
export {
  MARKETS,
  STARLINE_SLOTS,
  JACKPOT_SLOTS,
  generateMarketCharts,
};
