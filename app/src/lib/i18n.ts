import { useApp } from './store';

export type Lang = 'en' | 'bn' | 'ar';
export type L10n = Record<Lang, string>;

const STR = {
  appName: { en: 'Dhikr Journey', bn: 'যিকির যাত্রা', ar: 'رحلة الذكر' },
  today: { en: 'Today', bn: 'আজ', ar: 'اليوم' },
  playNow: { en: 'Play now', bn: 'এখন খেলুন', ar: 'العب الآن' },
  playLate: { en: 'Play (late)', bn: 'খেলুন (দেরিতে)', ar: 'العب (متأخر)' },
  onTime: { en: 'On time', bn: 'সময়মতো', ar: 'في وقتها' },
  late: { en: 'Late', bn: 'দেরিতে', ar: 'متأخر' },
  opensIn: { en: 'opens in {t}', bn: '{t} পর খুলবে', ar: 'يُفتح بعد {t}' },
  streak: { en: '{n} waqts in a row', bn: 'টানা {n} ওয়াক্ত', ar: '{n} أوقات متتالية' },
  storyMode: { en: 'Story of the day', bn: 'আজকের গল্প', ar: 'قصة اليوم' },
  storyProgress: { en: '{a} of {b} moments', bn: '{b}টির মধ্যে {a}টি মুহূর্ত', ar: '{a} من {b} لحظات' },
  calendar: { en: 'Calendar', bn: 'ক্যালেন্ডার', ar: 'التقويم' },
  journal: { en: 'Dua Journal', bn: 'দোয়ার খাতা', ar: 'دفتر الأدعية' },
  garden: { en: 'My Garden', bn: 'আমার বাগান', ar: 'حديقتي' },
  settings: { en: 'Settings', bn: 'সেটিংস', ar: 'الإعدادات' },
  readIt: { en: "I've read it", bn: 'পড়েছি', ar: 'قرأتُه' },
  next: { en: 'Next', bn: 'পরবর্তী', ar: 'التالي' },
  finish: { en: 'Finish', bn: 'শেষ', ar: 'إنهاء' },
  back: { en: 'Back', bn: 'ফিরে যান', ar: 'رجوع' },
  tapToStep: { en: 'Tap anywhere to step', bn: 'এগোতে যেকোনো জায়গায় ট্যাপ করুন', ar: 'انقر في أي مكان لتتقدم' },
  complete: { en: 'MashaAllah — complete', bn: 'মাশাআল্লাহ — সম্পন্ন', ar: 'ما شاء الله — اكتمل' },
  plantedTree: { en: 'A tree was planted in your garden.', bn: 'আপনার বাগানে একটি গাছ লাগানো হলো।', ar: 'غُرست شجرة في حديقتك.' },
  plantedFlower: { en: 'A flower was planted in your garden. (Prayed late — the streak continues only on time.)', bn: 'আপনার বাগানে একটি ফুল লাগানো হলো। (দেরিতে — সময়মতো হলেই ধারা চলবে।)', ar: 'زُرعت زهرة في حديقتك. (متأخر — السلسلة تستمر في الوقت فقط.)' },
  storyDone: { en: 'Your day is complete. Something new appeared in your garden.', bn: 'আপনার দিন সম্পূর্ণ হলো। বাগানে নতুন কিছু যোগ হয়েছে।', ar: 'اكتمل يومك. ظهر شيء جديد في حديقتك.' },
  source: { en: 'Source', bn: 'সূত্র', ar: 'المصدر' },
  when: { en: 'When', bn: 'কখন', ar: 'متى' },
  listen: { en: 'Listen', bn: 'শুনুন', ar: 'استمع' },
  emptyJournal: { en: 'Duas you read in the story will be collected here.', bn: 'গল্পে পড়া দোয়াগুলো এখানে জমা হবে।', ar: 'ستُجمع هنا الأدعية التي تقرؤها في القصة.' },
  emptyGarden: { en: 'Bare land, for now. Complete a waqt to plant your first tree.', bn: 'আপাতত খালি জমি। প্রথম গাছ লাগাতে একটি ওয়াক্ত সম্পন্ন করুন।', ar: 'أرض جرداء حتى الآن. أكمل وقتًا لتغرس أول شجرة.' },
  upcoming: { en: 'Upcoming', bn: 'আসন্ন', ar: 'القادم' },
  inDays: { en: 'in {n} days', bn: '{n} দিন পর', ar: 'بعد {n} يومًا' },
  isToday: { en: 'today', bn: 'আজ', ar: 'اليوم' },
  previewStory: { en: "Preview this day's story", bn: 'এই দিনের গল্প দেখুন', ar: 'معاينة قصة هذا اليوم' },
  language: { en: 'Language', bn: 'ভাষা', ar: 'اللغة' },
  location: { en: 'Location', bn: 'অবস্থান', ar: 'الموقع' },
  useMyLocation: { en: 'Use my location', bn: 'আমার অবস্থান ব্যবহার করুন', ar: 'استخدم موقعي' },
  orPickCity: { en: 'or pick a city', bn: 'অথবা শহর বেছে নিন', ar: 'أو اختر مدينة' },
  locationNote: { en: 'Used only on this phone to calculate prayer times. Nothing is uploaded.', bn: 'শুধু এই ফোনে নামাজের সময় হিসাবের জন্য ব্যবহৃত হয়। কিছুই আপলোড হয় না।', ar: 'يُستخدم على هذا الهاتف فقط لحساب أوقات الصلاة. لا يُرفع شيء.' },
  method: { en: 'Calculation method', bn: 'হিসাব পদ্ধতি', ar: 'طريقة الحساب' },
  asr: { en: 'Asr time', bn: 'আসরের সময়', ar: 'وقت العصر' },
  hanafi: { en: 'Hanafi (later)', bn: 'হানাফি (পরে)', ar: 'الحنفي (متأخر)' },
  shafi: { en: "Shafiʿi / Maliki / Hanbali", bn: 'শাফেয়ি / মালিকি / হাম্বলি', ar: 'الشافعي / المالكي / الحنبلي' },
  hijriAdjust: { en: 'Hijri date adjustment (moon sighting)', bn: 'হিজরি তারিখ সমন্বয় (চাঁদ দেখা)', ar: 'تعديل التاريخ الهجري (رؤية الهلال)' },
  notifications: { en: 'Prayer reminders', bn: 'নামাজের রিমাইন্ডার', ar: 'تذكير الصلاة' },
  on: { en: 'On', bn: 'চালু', ar: 'مفعّل' },
  off: { en: 'Off', bn: 'বন্ধ', ar: 'متوقف' },
  welcome: { en: 'Assalamu ʿalaykum', bn: 'আসসালামু আলাইকুম', ar: 'السلام عليكم' },
  welcomeText: {
    en: 'Five short journeys of dhikr, opening with each prayer — and a day of duas that follows the Islamic calendar.',
    bn: 'প্রতিটি নামাজের সাথে খুলবে পাঁচটি ছোট যিকিরের যাত্রা — আর ইসলামি ক্যালেন্ডার অনুযায়ী দোয়ায় ভরা একটি দিন।',
    ar: 'خمس رحلات قصيرة من الذكر تُفتح مع كل صلاة — ويوم من الأدعية يتبع التقويم الهجري.',
  },
  start: { en: 'Begin', bn: 'শুরু করুন', ar: 'ابدأ' },
  locating: { en: 'Finding location…', bn: 'অবস্থান খোঁজা হচ্ছে…', ar: 'جارٍ تحديد الموقع…' },
  locDenied: { en: 'Location not allowed — please pick a city.', bn: 'অবস্থানের অনুমতি নেই — একটি শহর বেছে নিন।', ar: 'لم يُسمح بالموقع — اختر مدينة.' },
  notifyBody: { en: '{w} has begun — your journey is waiting.', bn: '{w}-এর সময় হয়েছে — আপনার যাত্রা অপেক্ষা করছে।', ar: 'دخل وقت {w} — رحلتك بانتظارك.' },
  count: { en: 'Count', bn: 'সংখ্যা', ar: 'العدد' },
  read: { en: 'read {n}×', bn: '{n} বার পড়া', ar: 'قُرئ {n} مرة' },
  locked: { en: 'Locked', bn: 'বন্ধ', ar: 'مغلق' },
  missedGone: { en: 'Missed', bn: 'ছুটে গেছে', ar: 'فات' },
  previewOnly: { en: 'Preview — progress counts only for today.', bn: 'প্রিভিউ — শুধু আজকের অগ্রগতি গণ্য হবে।', ar: 'معاينة — يُحتسب التقدم لليوم فقط.' },
  checkUpdates: { en: 'Check for updates', bn: 'আপডেট আছে কি না দেখুন', ar: 'التحقق من التحديثات' },
  checking: { en: 'Checking…', bn: 'দেখা হচ্ছে…', ar: 'جارٍ التحقق…' },
  upToDate: { en: 'You have the latest version ✓', bn: 'আপনার কাছে সর্বশেষ সংস্করণ আছে ✓', ar: 'لديك أحدث إصدار ✓' },
  updateCheckFailed: { en: 'Could not check — please check the internet and try again.', bn: 'দেখা গেল না — ইন্টারনেট দেখে আবার চেষ্টা করুন।', ar: 'تعذّر التحقق — تحقق من الإنترنت وحاول مجددًا.' },
  newVersion: { en: 'New version {v}', bn: 'নতুন সংস্করণ {v}', ar: 'إصدار جديد {v}' },
  youHave: { en: 'you have {v}', bn: 'আপনার আছে {v}', ar: 'لديك {v}' },
  update: { en: 'Update', bn: 'আপডেট', ar: 'تحديث' },
  downloading: { en: 'Downloading… {p}%', bn: 'ডাউনলোড হচ্ছে… {p}%', ar: 'جارٍ التنزيل… {p}٪' },
  installerOpened: { en: 'Tap Update / Install in the Android window. Your garden and progress stay. (First time: allow “Install unknown apps” for Dhikr Journey, then tap Update again.)', bn: 'অ্যান্ড্রয়েড উইন্ডোতে আপডেট / ইনস্টল চাপুন। আপনার বাগান ও অগ্রগতি থাকবে। (প্রথমবার: Dhikr Journey-এর জন্য “Install unknown apps” চালু করে আবার আপডেট চাপুন।)', ar: 'اضغط تحديث / تثبيت في نافذة أندرويد. تبقى حديقتك وتقدمك. (أول مرة: اسمح بـ «تثبيت التطبيقات غير المعروفة» ثم اضغط تحديث مجددًا.)' },
  updateFailed: { en: 'Update failed —', bn: 'আপডেট ব্যর্থ —', ar: 'فشل التحديث —' },
  appVersion: { en: 'Version {v}', bn: 'সংস্করণ {v}', ar: 'الإصدار {v}' },
  reviewNote: { en: 'Content pending scholarly review before release.', bn: 'প্রকাশের আগে আলেমদের পর্যালোচনা বাকি।', ar: 'المحتوى بانتظار المراجعة الشرعية قبل النشر.' },
} satisfies Record<string, L10n>;

export type StrKey = keyof typeof STR;

const DIGITS: Record<Lang, string[] | null> = {
  en: null,
  bn: ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'],
  ar: ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'],
};

export const num = (n: number | string, lang: Lang) => {
  const d = DIGITS[lang];
  return d ? String(n).replace(/\d/g, (c) => d[Number(c)]) : String(n);
};

export function translate(lang: Lang, key: StrKey, vars?: Record<string, string | number>) {
  let s: string = STR[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, typeof v === 'number' ? num(v, lang) : v);
  return s;
}

export function useT() {
  const lang = useApp((s) => s.lang);
  return {
    lang,
    rtl: lang === 'ar',
    t: (key: StrKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    l: (x: L10n) => x[lang],
    n: (x: number | string) => num(x, lang),
  };
}
