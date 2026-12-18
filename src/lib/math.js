// Fórmulas (incremento = graus girados por contagem do mouse).
export const counts360 = (inc) => 360 / inc;
export const cm360 = (inc, cpi) => (360 / inc / cpi) * 2.54;
export const in360 = (inc, cpi) => 360 / inc / cpi;
export const degPerMm = (inc, cpi) => (inc * cpi) / 25.4;
export const mpi = (inc, cpi) => inc * cpi * 60;
export const incFromCm360 = (cm, cpi) => (360 * 2.54) / (cm * cpi);
export const incFromIn360 = (inch, cpi) => 360 / (inch * cpi);
export const incFromDegMm = (d, cpi) => (d * 25.4) / cpi;
export const incFromMpi = (m, cpi) => m / cpi / 60;

/** Aceita "1,25" ou "1.25". Retorna NaN se inválido. */
export function parseNum(v) {
  if (typeof v === 'number') return v;
  const s = String(v ?? '').trim().replace(',', '.');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
  return Number(s);
}

export const isPos = (n) => Number.isFinite(n) && n > 0;

/** Formata com até `max` casas decimais, sem zeros sobrando. Usa ponto (como os jogos). */
export function fmt(n, max = 4) {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  let digits = max;
  if (abs !== 0 && abs < 1) digits = Math.max(max, Math.min(10, Math.ceil(-Math.log10(abs)) + 3));
  return Number(n.toFixed(digits)).toString();
}

// ---------------------------------------------------------------- Ajuste fino (bissecção)
// lower/upper: limites do incremento. guess: palpite atual.
export function boundUncertaintyPct(guess, b) {
  if (!b.upper || b.upper < b.lower) return Infinity;
  return ((b.upper - b.lower) * 50) / guess;
}

export function boundMinCycles(guess, b) {
  if (!b.upper || b.upper <= b.lower) return Infinity;
  return Math.ceil((guess * guess) / (b.upper - b.lower) / 360);
}

/** Giro passou do ponto: o jogo gira mais que o palpite -> incremento real é MAIOR. */
export function markOvershoot(guess, b) {
  const lower = guess;
  let upper = b.upper;
  let next;
  if (upper < lower) {
    upper = 0;
    next = lower * 2;
  } else next = (lower + upper) / 2;
  return { bounds: { lower, upper }, guess: next };
}

/** Giro ficou antes do ponto: incremento real é MENOR. */
export function markUndershoot(guess, b) {
  const upper = guess;
  let lower = b.lower;
  let next;
  if (upper < lower) {
    lower = 0;
    next = upper / 2;
  } else next = (lower + upper) / 2;
  return { bounds: { lower, upper }, guess: next };
}

export function normalizedPartition(inc, turnTimeMs, delayMs) {
  const total = Math.round(360 / inc);
  return Math.min(total, Math.ceil((total * delayMs) / turnTimeMs));
}

/** No ajuste fino, gira mais rápido conforme a incerteza diminui (igual ao original). */
export function measurePartition(limit, inc, b, delayMs) {
  let err = 1;
  if (b.upper && b.upper > b.lower) err = boundUncertaintyPct(inc, b) / 100;
  return Math.max(1, Math.min(limit, normalizedPartition(inc, 1000 * err, delayMs)));
}

// ---------------------------------------------------------------- Tentativas manuais
// Cada tentativa vira "contagens por volta". tag: 'exact' | 'over' (passou) | 'under' (faltou)
export function estimateFromAttempts(attempts) {
  const valid = attempts.filter((a) => isPos(a.counts));
  if (!valid.length) return null;
  const overs = valid.filter((a) => a.tag === 'over').map((a) => a.counts);
  const unders = valid.filter((a) => a.tag === 'under').map((a) => a.counts);
  const exacts = valid.filter((a) => a.tag === 'exact').map((a) => a.counts);
  // passou do ponto => moveu contagens DEMAIS => contagens reais < valor gravado
  const hi = overs.length ? Math.min(...overs) : Infinity;
  const lo = unders.length ? Math.max(...unders) : 0;
  let counts;
  let spread = null;
  if (exacts.length) {
    counts = exacts.reduce((s, x) => s + x, 0) / exacts.length;
    if (exacts.length > 1) {
      const sd = Math.sqrt(exacts.reduce((s, x) => s + (x - counts) ** 2, 0) / (exacts.length - 1));
      spread = (sd / Math.sqrt(exacts.length) / counts) * 100;
    }
    counts = Math.min(Math.max(counts, lo), hi === Infinity ? counts : hi);
  } else if (hi !== Infinity && lo > 0) {
    counts = (hi + lo) / 2;
  } else return { counts: null, lo, hi, contradiction: false };
  const rangePct = hi !== Infinity && lo > 0 ? ((hi - lo) / 2 / counts) * 100 : null;
  return { counts, lo, hi, spread, rangePct, contradiction: lo > hi };
}
