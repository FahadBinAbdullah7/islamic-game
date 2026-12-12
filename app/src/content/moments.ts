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
  { id: 'good_news', label: { en: 'Got good news', bn: 'ভালো খবর পেয়েছি', ar: 'جاءني خبر سار' }, scenes: ['ev_good_news'] },
  { id: 'bad_news', label: { en: 'Disappointing news', bn: 'খারাপ খবর পেয়েছি', ar: 'خبر محزن' }, scenes: ['ev_bad_news'] },
  { id: 'angry', label: { en: 'Got angry', bn: 'রাগ হয়েছিল', ar: 'غضبت' }, scenes: ['ev_anger'] },
  { id: 'money', label: { en: 'Money worries', bn: 'টাকার চিন্তা ছিল', ar: 'هموم مالية' }, scenes: ['ev_debt'] },
  { id: 'hard_task', label: { en: 'A hard task', bn: 'কঠিন একটা কাজ ছিল', ar: 'مهمة صعبة' }, scenes: ['ev_hard_task'] },
  { id: 'pain', label: { en: 'Was in pain', bn: 'ব্যথা পেয়েছি', ar: 'تألمت' }, scenes: ['ev_pain'] },
  { id: 'lost', label: { en: 'Lost something', bn: 'কিছু হারিয়েছি', ar: 'فقدت شيئًا' }, scenes: ['ev_loss'] },
  { id: 'charity', label: { en: 'Gave charity', bn: 'দান করেছি', ar: 'تصدقت' }, scenes: ['ev_charity'] },
  { id: 'helped', label: { en: 'Someone helped me', bn: 'কেউ সাহায্য করেছে', ar: 'ساعدني أحد' }, scenes: ['ev_jazak'] },
  { id: 'friends', label: { en: 'Time with friends', bn: 'বন্ধুদের সাথে সময়', ar: 'وقت مع الأصدقاء' }, scenes: ['friends'] },
  { id: 'gathering', label: { en: 'Long chat or gathering', bn: 'আড্ডা বা মজলিস', ar: 'مجلس أو حديث طويل' }, scenes: ['ev_kaffarah'] },
  { id: 'relatives', label: { en: 'Visited relatives', bn: 'আত্মীয়ের বাড়ি গিয়েছি', ar: 'زرت الأقارب' }, scenes: ['relatives'] },
  { id: 'wedding', label: { en: 'A wedding', bn: 'বিয়ের অনুষ্ঠান', ar: 'حفل زفاف' }, scenes: ['ev_wedding'] },
  { id: 'new_clothes', label: { en: 'Wore something new', bn: 'নতুন কাপড় পরেছি', ar: 'لبست جديدًا' }, scenes: ['ev_new_clothes'] },
  { id: 'farewell', label: { en: 'Saw someone off', bn: 'কাউকে বিদায় দিয়েছি', ar: 'ودّعت مسافرًا' }, scenes: ['ev_farewell'] },
  { id: 'graves', label: { en: 'Visited the graves', bn: 'কবর জিয়ারত করেছি', ar: 'زرت القبور' }, scenes: ['ev_graves'] },
  { id: 'walk', label: { en: 'Went for a walk', bn: 'হাঁটতে গিয়েছিলাম', ar: 'تمشّيت' }, scenes: ['evening_walk'] },
  { id: 'no_sleep', label: { en: 'Couldn’t sleep', bn: 'ঘুম আসেনি', ar: 'لم أستطع النوم' }, scenes: ['ev_anxiety'] },
];

/** at most this many moments come back into a day's story, so it stays short */
export const MAX_MOMENTS = 3;

export const momentScenes = (ids: string[] | undefined) =>
  (ids ?? [])
    .map((id) => MOMENTS.find((m) => m.id === id))
    .filter((m): m is Moment => !!m)
    .slice(0, MAX_MOMENTS)
    .flatMap((m) => m.scenes);
