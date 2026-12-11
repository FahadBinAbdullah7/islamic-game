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

export function todaysDuas(d = new Date(), count = 5): string[] {
  // a shuffle seeded by the day number: the same list all day, a new one tomorrow
  let seed = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000) * 2654435761;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const pool = [...DAILY_POOL];
  const out: string[] = [];
  while (out.length < count && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  return out;
}
