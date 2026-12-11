import type { L10n } from '@/lib/i18n';

/**
 * The Dua Jar: halal duas sealed with a date, a fitting authentic dua every 7 days,
 * "did Allah answer it?" once a month, and the jar opened at the Hijri new year.
 * Duas are only ids from duas.ts / feelings.ts, so every one shows its source link.
 */
export type JarCat = string;
export type JarStatus = 'waiting' | 'yes' | 'better' | 'let_go';

export type JarGroup = 'heart' | 'life' | 'people' | 'deen';
export const JAR_GROUPS: { id: JarGroup; label: L10n }[] = [
  { id: 'heart', label: { en: 'From my heart', bn: 'মনের চাওয়া', ar: 'من قلبي' } },
  { id: 'life', label: { en: 'My life', bn: 'আমার জীবন', ar: 'حياتي' } },
  { id: 'people', label: { en: 'My people', bn: 'আমার মানুষ', ar: 'أحبّتي' } },
  { id: 'deen', label: { en: 'My deen & akhirah', bn: 'দ্বীন ও আখিরাত', ar: 'ديني وآخرتي' } },
];

export const JAR_CATS: { id: JarCat; icon: string; group: JarGroup; label: L10n; duas: string[] }[] = [
  // from my heart
  { id: 'want', icon: '🎁', group: 'heart', label: { en: 'Something I want', bn: 'যা আমি চাই', ar: 'شيء أريده' }, duas: ['musa_dua', 'rabbana_atina'] },
  { id: 'like', icon: '💫', group: 'heart', label: { en: 'Something I like', bn: 'যা আমার ভালো লাগে', ar: 'شيء أحبه' }, duas: ['musa_dua', 'shukr'] },
  { id: 'love', icon: '💞', group: 'heart', label: { en: 'Someone I love', bn: 'যাকে ভালোবাসি', ar: 'من أحب' }, duas: ['family_dua', 'ghill'] },
  { id: 'dream', icon: '🌠', group: 'heart', label: { en: 'A dream of mine', bn: 'আমার স্বপ্ন', ar: 'حلم لي' }, duas: ['sharh_sadr', 'musa_dua'] },
  { id: 'happy', icon: '😊', group: 'heart', label: { en: 'Happiness', bn: 'সুখ ও আনন্দ', ar: 'السعادة' }, duas: ['rabbana_atina', 'sharh_sadr'] },
  { id: 'peace', icon: '🕊️', group: 'heart', label: { en: 'Peace of mind', bn: 'মনের শান্তি', ar: 'راحة البال' }, duas: ['anxiety', 'yunus'] },
  { id: 'patience', icon: '🌱', group: 'heart', label: { en: 'Patience', bn: 'ধৈর্য', ar: 'الصبر' }, duas: ['sabr', 'yaqub'] },
  { id: 'hardship', icon: '⛰️', group: 'heart', label: { en: 'Ease in hardship', bn: 'কষ্ট থেকে মুক্তি', ar: 'تفريج الكرب' }, duas: ['karb', 'sabr'] },
  // my life
  { id: 'health', icon: '💚', group: 'life', label: { en: 'Health', bn: 'সুস্থতা', ar: 'الصحة' }, duas: ['shifa', 'ayyub'] },
  { id: 'rizq', icon: '🌾', group: 'life', label: { en: 'Rizq & barakah', bn: 'রিজিক ও বরকত', ar: 'الرزق والبركة' }, duas: ['work_rizq', 'musa_dua'] },
  { id: 'job', icon: '💼', group: 'life', label: { en: 'A good job', bn: 'ভালো চাকরি', ar: 'عمل طيب' }, duas: ['work_rizq', 'musa_dua'] },
  { id: 'success', icon: '🏆', group: 'life', label: { en: 'Success in a goal', bn: 'লক্ষ্যে সফলতা', ar: 'النجاح في هدف' }, duas: ['sharh_sadr', 'hasbiyallah'] },
  { id: 'study', icon: '📚', group: 'life', label: { en: 'Study & exams', bn: 'পড়াশোনা ও পরীক্ষা', ar: 'الدراسة' }, duas: ['rabbi_zidni', 'sharh_sadr'] },
  { id: 'debt', icon: '🔓', group: 'life', label: { en: 'Free of debt', bn: 'ঋণমুক্তি', ar: 'قضاء الدين' }, duas: ['debt', 'anxiety'] },
  { id: 'home', icon: '🏡', group: 'life', label: { en: 'A home', bn: 'নিজের ঘর', ar: 'بيت' }, duas: ['munzal', 'musa_dua'] },
  { id: 'guidance', icon: '🧭', group: 'life', label: { en: 'A right decision', bn: 'সঠিক সিদ্ধান্ত', ar: 'القرار الصائب' }, duas: ['istikhara', 'huda'] },
  { id: 'travel', icon: '✈️', group: 'life', label: { en: 'A safe journey', bn: 'নিরাপদ সফর', ar: 'سفر آمن' }, duas: ['ride_vehicle', 'new_place'] },
  { id: 'protection', icon: '🛡️', group: 'life', label: { en: 'Protection', bn: 'সুরক্ষা', ar: 'الحفظ' }, duas: ['bismillah_protect', 'hasbiyallah'] },
  { id: 'justice', icon: '⚖️', group: 'life', label: { en: 'Justice for a wrong', bn: 'অন্যায়ের প্রতিকার', ar: 'رفع الظلم' }, duas: ['nuh', 'hasbunallah'] },
  // my people
  { id: 'parents', icon: '🤲', group: 'people', label: { en: 'My parents', bn: 'মা-বাবা', ar: 'والداي' }, duas: ['parents', 'shukr'] },
  { id: 'family', icon: '👨‍👩‍👧', group: 'people', label: { en: 'Family', bn: 'পরিবার', ar: 'الأهل' }, duas: ['family_dua', 'parents'] },
  { id: 'marriage', icon: '💍', group: 'people', label: { en: 'Marriage', bn: 'বিয়ে', ar: 'الزواج' }, duas: ['musa_dua', 'family_dua'] },
  { id: 'children', icon: '👶', group: 'people', label: { en: 'Children', bn: 'সন্তান', ar: 'الذرية' }, duas: ['dhurriyya', 'zakariya'] },
  { id: 'friends', icon: '🤝', group: 'people', label: { en: 'Good friends', bn: 'ভালো বন্ধু', ar: 'صحبة صالحة' }, duas: ['ghill', 'rabbana_atina'] },
  { id: 'mend', icon: '🩹', group: 'people', label: { en: 'Mend a relationship', bn: 'সম্পর্ক জোড়া লাগানো', ar: 'إصلاح علاقة' }, duas: ['ghill', 'family_dua'] },
  { id: 'someone_sick', icon: '🌷', group: 'people', label: { en: 'Someone who is ill', bn: 'অসুস্থ কারো জন্য', ar: 'لمريض أحبه' }, duas: ['shifa', 'ayyub'] },
  { id: 'ummah', icon: '🌍', group: 'people', label: { en: 'The Ummah', bn: 'মুসলিম উম্মাহ', ar: 'الأمة' }, duas: ['ghill', 'hasbunallah'] },
  // my deen & akhirah
  { id: 'iman', icon: '🌙', group: 'deen', label: { en: 'Stronger iman', bn: 'ঈমান মজবুত', ar: 'تقوية الإيمان' }, duas: ['muqallib', 'huda'] },
  { id: 'salah', icon: '🕌', group: 'deen', label: { en: 'Better salah', bn: 'নামাজে মনোযোগ', ar: 'صلاة أحسن' }, duas: ['huda', 'muqallib'] },
  { id: 'quran', icon: '📖', group: 'deen', label: { en: 'Learn the Quran', bn: 'কুরআন শেখা', ar: 'تعلّم القرآن' }, duas: ['rabbi_zidni', 'sharh_sadr'] },
  { id: 'habit', icon: '🔁', group: 'deen', label: { en: 'Leave a bad habit', bn: 'খারাপ অভ্যাস ছাড়া', ar: 'ترك عادة سيئة' }, duas: ['muqallib', 'sayyid'] },
  { id: 'forgive', icon: '💧', group: 'deen', label: { en: 'Forgiveness', bn: 'ক্ষমা', ar: 'المغفرة' }, duas: ['sayyid', 'adam'] },
  { id: 'hajj', icon: '🕋', group: 'deen', label: { en: 'Hajj or Umrah', bn: 'হজ বা উমরাহ', ar: 'الحج أو العمرة' }, duas: ['rabbana_atina', 'musa_dua'] },
  { id: 'akhirah', icon: '🌿', group: 'deen', label: { en: 'Jannah & a good end', bn: 'জান্নাত ও উত্তম মৃত্যু', ar: 'الجنة وحسن الخاتمة' }, duas: ['good_end', 'rabbana_atina'] },
  { id: 'other', icon: '✨', group: 'deen', label: { en: 'Anything else', bn: 'অন্য কিছু', ar: 'غير ذلك' }, duas: ['rabbana_atina', 'hasbiyallah'] },
];

export const JAR_STATUS: Record<JarStatus, L10n> = {
  waiting: { en: 'Still waiting', bn: 'এখনো অপেক্ষায়', ar: 'ما زلت أنتظر' },
  yes: { en: 'Allah answered it', bn: 'আল্লাহ কবুল করেছেন', ar: 'استجاب الله' },
  better: { en: 'Something better came', bn: 'এর চেয়ে ভালো কিছু এসেছে', ar: 'جاء ما هو خير' },
  let_go: { en: 'I let it go', bn: 'ছেড়ে দিয়েছি', ar: 'تركته' },
};

/** a dua is never wasted: Allah grants it or turns away a like harm (Tirmidhi 3573); do not give up (Bukhari 6340) */
export const JAR_HADITH: L10n = {
  en: 'The Prophet ﷺ said: there is no Muslim who calls on Allah with a dua, except that Allah grants it to him or turns away from him an equal harm — as long as it is not for sin or for cutting family ties. And: your dua is answered as long as you are not hasty, saying “I prayed and was not answered.”',
  bn: 'নবী ﷺ বলেছেন: কোনো মুসলিম আল্লাহর কাছে দোয়া করলে আল্লাহ তা দান করেন, অথবা তার বদলে সমপরিমাণ বিপদ দূর করেন — যতক্ষণ তা গুনাহ বা আত্মীয়তা ছিন্ন করার দোয়া না হয়। আর: তাড়াহুড়া না করা পর্যন্ত দোয়া কবুল হয় — অর্থাৎ “দোয়া করলাম, কবুল হলো না” বলে হাল ছেড়ে না দেওয়া পর্যন্ত।',
  ar: 'قال النبي ﷺ: ما على الأرض مسلم يدعو الله بدعوة إلا آتاه الله إياها أو صرف عنه من السوء مثلها ما لم يدعُ بإثم أو قطيعة رحم. وقال: يُستجاب لأحدكم ما لم يعجل، يقول: دعوت فلم يُستجب لي.',
};
export const JAR_HADITH_SOURCE = 'Jami at-Tirmidhi 3573; Sahih al-Bukhari 6340';

/** this week's dua for a category: changes every 7 days */
export const weekDua = (cat: JarCat, weekIndex: number) => {
  const c = JAR_CATS.find((x) => x.id === cat) ?? JAR_CATS[JAR_CATS.length - 1];
  return c.duas[weekIndex % c.duas.length];
};
