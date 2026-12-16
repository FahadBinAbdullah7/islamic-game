import type { L10n } from '@/lib/i18n';

/**
 * Short lines for the prayer reminders: one short verse or hadith, so the reminder on the lock
 * screen stays clean. Quran verses, and hadith from Sahih al-Bukhari only. Needs scholarly review.
 */
export type ReminderLine = { id: string; ar: string; mean: L10n; source: string };

const r = (x: ReminderLine) => x;

export const REMINDER_LINES: Record<string, ReminderLine> = {
  r_on_time: r({
    id: 'r_on_time',
    ar: 'الصَّلَاةُ عَلَى وَقْتِهَا',
    mean: {
      en: 'Asked which deed Allah loves most, the Prophet ﷺ said: “Prayer at its time.”',
      bn: 'আল্লাহর কাছে সবচেয়ে প্রিয় আমল কোনটি — নবী ﷺ বললেন: “সময়মতো নামাজ।”',
      ar: 'سُئل النبي ﷺ: أي العمل أحب إلى الله؟ قال: «الصلاة على وقتها».',
    },
    source: 'Sahih al-Bukhari 527',
  }),
  r_fixed: r({
    id: 'r_fixed',
    ar: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا',
    mean: {
      en: 'Indeed, prayer is prescribed for the believers at fixed times.',
      bn: 'নিশ্চয়ই নির্ধারিত সময়ে নামাজ মুমিনদের উপর ফরজ।',
      ar: 'إن الصلاة فُرضت على المؤمنين في أوقات محددة.',
    },
    source: 'Quran 4:103',
  }),
  r_help: r({
    id: 'r_help',
    ar: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ',
    mean: { en: 'Seek help through patience and prayer.', bn: 'ধৈর্য ও নামাজের মাধ্যমে সাহায্য চাও।', ar: 'استعينوا على أموركم بالصبر والصلاة.' },
    source: 'Quran 2:45',
  }),
  r_dhikr: r({
    id: 'r_dhikr',
    ar: 'وَأَقِمِ الصَّلَاةَ لِذِكْرِي',
    mean: { en: 'Establish prayer for My remembrance.', bn: 'আমার স্মরণের জন্য নামাজ কায়েম করো।', ar: 'أقم الصلاة لتذكرني فيها.' },
    source: 'Quran 20:14',
  }),
  r_restrain: r({
    id: 'r_restrain',
    ar: 'إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ',
    mean: { en: 'Indeed, prayer keeps one away from shameful and evil deeds.', bn: 'নিশ্চয়ই নামাজ অশ্লীল ও মন্দ কাজ থেকে বিরত রাখে।', ar: 'الصلاة تنهى صاحبها عن الفحشاء والمنكر.' },
    source: 'Quran 29:45',
  }),
  r_success: r({
    id: 'r_success',
    ar: 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ',
    mean: {
      en: 'Successful indeed are the believers — those who are humble in their prayer.',
      bn: 'অবশ্যই সফল হয়েছে মুমিনরা — যারা নিজেদের নামাজে বিনয়ী।',
      ar: 'فاز المؤمنون الذين يخشعون في صلاتهم.',
    },
    source: 'Quran 23:1–2',
  }),
  r_muqim: r({
    id: 'r_muqim',
    ar: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي',
    mean: {
      en: 'My Lord, make me one who establishes prayer, and my children too.',
      bn: 'হে আমার রব, আমাকে ও আমার সন্তানদের নামাজ কায়েমকারী বানাও।',
      ar: 'يا رب اجعلني وذريتي ممن يقيمون الصلاة.',
    },
    source: 'Quran 14:40',
  }),
  r_heedless: r({
    id: 'r_heedless',
    ar: 'فَوَيْلٌ لِّلْمُصَلِّينَ الَّذِينَ هُمْ عَن صَلَاتِهِمْ سَاهُونَ',
    mean: {
      en: 'So woe to those who pray yet are heedless of their prayer, letting it slip.',
      bn: 'দুর্ভোগ সেই নামাজিদের, যারা নিজেদের নামাজে উদাসীন — সময় পার করে দেয়।',
      ar: 'الويل للذين يغفلون عن صلاتهم ويؤخرونها حتى يخرج وقتها.',
    },
    source: 'Quran 107:4–5',
  }),
  r_night: r({
    id: 'r_night',
    ar: 'مَنْ يَدْعُونِي فَأَسْتَجِيبَ لَهُ',
    mean: {
      en: 'In the last third of the night Allah says: “Who is calling Me, that I may answer him?”',
      bn: 'রাতের শেষ তৃতীয়াংশে আল্লাহ বলেন: “কে আমাকে ডাকছে, আমি তার ডাকে সাড়া দেব?”',
      ar: 'ينزل ربنا في الثلث الأخير من الليل فيقول: «من يدعوني فأستجيب له».',
    },
    source: 'Sahih al-Bukhari 1145',
  }),
};

/** before the Azan: a line about prayer; changes day to day and prayer to prayer */
const BEFORE = ['r_on_time', 'r_fixed', 'r_help', 'r_dhikr', 'r_restrain', 'r_success', 'r_muqim'];
/** before the time ends: a gentle warning not to let it go */
const ENDING = ['r_heedless', 'r_on_time', 'r_fixed', 'r_muqim'];

export const beforeLine = (dayIndex: number, waqtIndex: number) => BEFORE[(dayIndex + waqtIndex) % BEFORE.length];
export const endingLine = (dayIndex: number, waqtIndex: number) => ENDING[(dayIndex + waqtIndex) % ENDING.length];
export const isReminderLine = (id: string) => id in REMINDER_LINES;
