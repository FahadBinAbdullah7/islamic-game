export type Hijri = { day: number; month: number; year: number };

const DAY = 86_400_000;

/** Tabular (Kuwaiti) Islamic calendar — fallback when Intl has no Umm al-Qura support. */
function tabular(date: Date): Hijri {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  const jd =
    d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year };
}

let umalqura: Intl.DateTimeFormat | null | undefined;
function getFormatter(): Intl.DateTimeFormat | null {
  if (umalqura !== undefined) return umalqura;
  try {
    const f = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC',
    });
    const ok = f.resolvedOptions().calendar === 'islamic-umalqura';
    umalqura = ok ? f : null;
  } catch {
    umalqura = null;
  }
  return umalqura;
}

function viaIntl(date: Date): Hijri | null {
  const f = getFormatter();
  if (!f) return null;
  // Use local calendar date at UTC noon so the timezone never shifts the day.
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
  const parts = f.formatToParts(utc);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value?.replace(/\D/g, ''));
  const h = { day: get('day'), month: get('month'), year: get('year') };
  if (!h.day || !h.month || h.year < 1400 || h.year > 1600) return null;
  return h;
}

/** Hijri date for a Gregorian local date, with the user's ±days moon-sighting adjustment. */
export function toHijri(date: Date, offsetDays = 0): Hijri {
  const shifted = new Date(date.getTime() + offsetDays * DAY);
  return viaIntl(shifted) ?? tabular(shifted);
}

export const HIJRI_MONTHS = {
  en: ['Muharram', 'Safar', 'Rabiʿ al-Awwal', 'Rabiʿ al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaʿban', 'Ramadan', 'Shawwal', 'Dhul Qaʿdah', 'Dhul Hijjah'],
  bn: ['মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ্জ'],
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
};

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
