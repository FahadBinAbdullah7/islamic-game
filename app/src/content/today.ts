import { dua } from './duas';
import { FEELINGS } from './feelings';

const hasDua = (id: string) => {
  try {
    return !!dua(id);
  } catch {
    return false;
  }
};

/**
 * Today's duas: five each day, drawn from authentic everyday duas. The same five for
 * everyone on a given date; tomorrow brings a new five.
 */
export const DAILY_POOL = [
  'sayyid',
  'bismillah_protect',
  'anxiety',
  'rabbana_atina',
  'yunus',
  'karb',
  'ya_hayyu',
  'hasbiyallah',
  'muqallib',
  'sharh_sadr',
  'rabbi_zidni',
  'parents',
  'shukr',
  'family_dua',
  'ghill',
  'good_end',
  'subhanallahi_wabihamdihi',
  'tahlil',
  'adam',
  'huda',
  'new_place',
  'bed',
  'musa_dua',
  'astaghfirullah',
];

/** local calendar day, e.g. 2026-12-11 */
export const dayId = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** check-in moments that have a feeling of the same meaning under another name */
const MOMENT_FEELING: Record<string, string> = { study: 'exam' };

/**
 * Today's duas: first the duas of the feelings the player gave today (opened in
 * "How do you feel", or ticked in the evening check-in, today's or last night's),
 * then, if those give fewer than `count`, the day's shuffled pick fills the rest.
 */
export function todaysDuas(d = new Date(), count = 5, feelings: string[] = []): string[] {
  const out: string[] = [];
  for (const id of feelings) {
    const f = FEELINGS.find((x) => x.id === (MOMENT_FEELING[id] ?? id));
    for (const dua of f?.duas ?? []) if (!out.includes(dua) && hasDua(dua)) out.push(dua);
  }
  if (out.length >= count) return out.slice(0, count);
  // a shuffle seeded by the day number: the same list all day, a new one tomorrow
  let seed = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000) * 2654435761;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const pool = DAILY_POOL.filter((id) => !out.includes(id));
  while (out.length < count && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  return out;
}

/** the feelings that shape today's duas, newest first */
export function todaysFeelings(felt: { day: string; ids: string[] } | undefined, checkins: Record<string, string[]> | undefined, d = new Date()): string[] {
  const today = dayId(d);
  const y = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
  const ids = [...(felt?.day === today ? [...felt.ids].reverse() : []), ...(checkins?.[today] ?? []), ...(checkins?.[dayId(y)] ?? [])];
  return [...new Set(ids)];
}
