/**
 * Core Matka Game Logic & 220-Panna Master Engine
 * Follows PRD v2.0 Section 2 & Section 3.
 */

const MATKA_ORDER = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const RED_JODIS = new Set([
  '00', '11', '22', '33', '44', '55', '66', '77', '88', '99',
  '05', '16', '27', '38', '49', '50', '61', '72', '83', '94',
]);

const DEFAULT_GAME_RATES = {
  SINGLE_DIGIT: { label: 'Single Digit (Ank)', stakeUnit: 10, winUnit: 95 },
  JODI: { label: 'Jodi Digit', stakeUnit: 10, winUnit: 950 },
  RED_BRACKET: { label: 'Red Bracket', stakeUnit: 10, winUnit: 950 },
  SP: { label: 'Single Panna (SP)', stakeUnit: 10, winUnit: 1400 },
  DP: { label: 'Double Panna (DP)', stakeUnit: 10, winUnit: 2800 },
  TP: { label: 'Triple Panna (TP)', stakeUnit: 10, winUnit: 7000 },
  HALF_SANGAM: { label: 'Half Sangam A/B', stakeUnit: 10, winUnit: 10000 },
  FULL_SANGAM: { label: 'Full Sangam', stakeUnit: 10, winUnit: 100000 },
};

function getAnk(panna) {
  return String(panna)
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0) % 10;
}

/**
 * Generates the exact 220 valid Matka pannas (120 SP, 90 DP, 10 TP).
 * Digits follow Matka ordering: 1 < 2 < ... < 9 < 0 (0 = 10, always last).
 */
function buildPannaMaster() {
  const list = [];
  for (let i = 0; i < MATKA_ORDER.length; i += 1) {
    for (let j = i; j < MATKA_ORDER.length; j += 1) {
      for (let k = j; k < MATKA_ORDER.length; k += 1) {
        const d1 = MATKA_ORDER[i];
        const d2 = MATKA_ORDER[j];
        const d3 = MATKA_ORDER[k];
        const panna = `${d1}${d2}${d3}`;
        let type = 'SP';
        if (d1 === d2 && d2 === d3) type = 'TP';
        else if (d1 === d2 || d2 === d3 || d1 === d3) type = 'DP';
        list.push({ panna, type, ank: getAnk(panna) });
      }
    }
  }
  return list;
}

const PANNA_MASTER = buildPannaMaster();
const PANNA_MAP = new Map(PANNA_MASTER.map((p) => [p.panna, p]));

function isValidPanna(panna) {
  return PANNA_MAP.has(String(panna));
}

function getPannaInfo(panna) {
  return PANNA_MAP.get(String(panna)) || null;
}

function sortMatkaDigits(digitsStr) {
  return String(digitsStr)
    .split('')
    .sort((a, b) => MATKA_ORDER.indexOf(a) - MATKA_ORDER.indexOf(b))
    .join('');
}

function expandMotor(digitsInput, type = 'SP') {
  const unique = Array.from(new Set(String(digitsInput).replace(/\D/g, '').split('')));
  if (unique.length < 4 || unique.length > 10) return [];
  const allowed = new Set(unique);
  return PANNA_MASTER.filter((item) => {
    if (item.type !== type) return false;
    return item.panna.split('').every((ch) => allowed.has(ch));
  }).map((item) => item.panna);
}

function expandByAnk(ank, type = 'SP') {
  const target = Number(ank);
  if (Number.isNaN(target) || target < 0 || target > 9) return [];
  return PANNA_MASTER.filter((item) => item.ank === target && item.type === type).map(
    (item) => item.panna
  );
}

function expandOddEven(mode = 'ODD') {
  return mode.toUpperCase() === 'EVEN'
    ? ['0', '2', '4', '6', '8']
    : ['1', '3', '5', '7', '9'];
}

function expandJodiFamily(jodi) {
  const clean = String(jodi).replace(/\D/g, '').padStart(2, '0').slice(0, 2);
  if (clean.length !== 2) return [];
  const d1 = Number(clean[0]);
  const d2 = Number(clean[1]);
  const c1 = (d1 + 5) % 10;
  const c2 = (d2 + 5) % 10;
  const raw = [
    `${d1}${d2}`, `${d1}${c2}`, `${c1}${d2}`, `${c1}${c2}`,
    `${d2}${d1}`, `${c2}${d1}`, `${d2}${c1}`, `${c2}${c1}`,
  ];
  return Array.from(new Set(raw));
}

function expandCycleJodi(digitsInput) {
  const unique = Array.from(new Set(String(digitsInput).replace(/\D/g, '').split('')));
  if (unique.length < 2) return [];
  const out = [];
  for (const a of unique) {
    for (const b of unique) {
      out.push(`${a}${b}`);
    }
  }
  return out;
}

function computeWinAmount(stake, rate) {
  return Math.round((Number(stake) * Number(rate.winUnit)) / Number(rate.stakeUnit));
}

module.exports = {
export {
  PANNA_MASTER,
  PANNA_MAP,
  RED_JODIS,
  DEFAULT_GAME_RATES,
  getAnk,
  isValidPanna,
  getPannaInfo,
  sortMatkaDigits,
  expandMotor,
  expandByAnk,
  expandOddEven,
  expandJodiFamily,
  expandCycleJodi,
  computeWinAmount,
};
