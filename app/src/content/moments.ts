import type { L10n } from '@/lib/i18n';

/**
 * "Your own day as the story": in the evening the player taps what really happened;
 * the next day's story walks through those moments again, each with its dua.
 * Only these ids are stored (a few bytes a day, kept for a week).
 */
export type Moment = { id: string; label: L10n; scenes: string[] };

export const MOMENTS: Moment[] = [
  { id: 'travel', label: { en: 'Travelled', bn: 'সফর করেছি', ar: 'سافرت' }, scenes: ['journey', 'arrive'] },
  { id: 'sick', label: { en: 'Was sick', bn: 'অসুস্থ ছিলাম', ar: 'كنت مريضًا' }, scenes: ['sick_self'] },
  { id: 'anxious', label: { en: 'Felt anxious', bn: 'দুশ্চিন্তায় ছিলাম', ar: 'شعرت بالقلق' }, scenes: ['anxious_night'] },
  { id: 'guests', label: { en: 'Had guests', bn: 'মেহমান এসেছিল', ar: 'جاءني ضيوف' }, scenes: ['guests_home'] },
  { id: 'rain', label: { en: 'It rained', bn: 'বৃষ্টি হয়েছিল', ar: 'نزل المطر' }, scenes: ['park'] },
  { id: 'storm', label: { en: 'Storm or strong wind', bn: 'ঝড় বা জোরে বাতাস', ar: 'ريح أو عاصفة' }, scenes: ['windstorm'] },
  { id: 'masjid', label: { en: 'Went to the masjid', bn: 'মসজিদে গিয়েছিলাম', ar: 'ذهبت إلى المسجد' }, scenes: ['masjid'] },
  { id: 'visit_sick', label: { en: 'Visited someone sick', bn: 'অসুস্থকে দেখতে গিয়েছিলাম', ar: 'عدت مريضًا' }, scenes: ['visit_sick'] },
  { id: 'work', label: { en: 'Hard work day', bn: 'কাজের চাপ ছিল', ar: 'يوم عمل شاق' }, scenes: ['work'] },
  { id: 'study', label: { en: 'Exam or study', bn: 'পরীক্ষা বা পড়াশোনা', ar: 'امتحان أو دراسة' }, scenes: ['school'] },
  { id: 'family', label: { en: 'Family time', bn: 'পরিবারের সাথে সময়', ar: 'وقت مع العائلة' }, scenes: ['help_home'] },
  { id: 'market', label: { en: 'Went shopping', bn: 'বাজারে গিয়েছিলাম', ar: 'ذهبت إلى السوق' }, scenes: ['market'] },
];

/** at most this many moments come back into a day's story, so it stays short */
export const MAX_MOMENTS = 3;

export const momentScenes = (ids: string[] | undefined) =>
  (ids ?? [])
    .map((id) => MOMENTS.find((m) => m.id === id))
    .filter((m): m is Moment => !!m)
    .slice(0, MAX_MOMENTS)
    .flatMap((m) => m.scenes);
