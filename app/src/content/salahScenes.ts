import type { L10n } from '@/lib/i18n';
import type { WaqtId } from '@/lib/prayer';
import type { Choice } from './choices';
import type { Scene, TimeOfDay } from './scenes';

/**
 * The prayer moments of the story: every morning it asks about Fajr, and on a routine day
 * it asks about each prayer at its real time (at the office, on the way, at home).
 */
const NAME: Record<WaqtId, L10n> = {
  fajr: { en: 'Fajr', bn: 'ফজর', ar: 'الفجر' },
  dhuhr: { en: 'Dhuhr', bn: 'যোহর', ar: 'الظهر' },
  asr: { en: 'Asr', bn: 'আসর', ar: 'العصر' },
  maghrib: { en: 'Maghrib', bn: 'মাগরিব', ar: 'المغرب' },
  isha: { en: 'Isha', bn: 'এশা', ar: 'العشاء' },
};
const TIME: Record<WaqtId, TimeOfDay> = { fajr: 'dawn', dhuhr: 'day', asr: 'day', maghrib: 'sunset', isha: 'night' };

export const SALAH_SCENES: Record<string, Scene> = {
  fajr_prayed: {
    id: 'fajr_prayed',
    act: 'sit',
    at: 0.5,
    art: 'masjid_in',
    time: 'dawn',
    duas: ['work_rizq'],
    title: { en: 'Fajr is done — Alhamdulillah', bn: 'ফজর পড়া হয়েছে — আলহামদুলিল্লাহ', ar: 'صليت الفجر — الحمد لله' },
    text: {
      en: 'The best start there is. Whoever prays Fajr is under the protection of Allah for the day. Ask Him now for a good day’s work.',
      bn: 'এর চেয়ে সুন্দর শুরু নেই। যে ফজর পড়ে, সে সারাদিন আল্লাহর হেফাজতে থাকে। এখন তাঁর কাছে দিনের কাজের বরকত চান।',
      ar: 'خير بداية. من صلّى الصبح فهو في ذمة الله. اسأله الآن يومًا مباركًا في عملك.',
    },
  },
  fajr_missed: {
    id: 'fajr_missed',
    act: 'sit',
    at: 0.5,
    art: 'family',
    time: 'morning',
    duas: ['astaghfirullah', 'muqim_salah'],
    title: { en: 'Pray it now — don’t let it go', bn: 'এখনই পড়ে নিন — ছেড়ে দেবেন না', ar: 'صلّها الآن — لا تتركها' },
    text: {
      en: 'It happens. The Prophet ﷺ said: whoever sleeps through a prayer, let him pray it as soon as he remembers. You have wudu — pray it now. Tonight: sleep a little earlier and set an alarm for Fajr.',
      bn: 'এমন হয়। নবী ﷺ বলেছেন: কেউ নামাজের সময় ঘুমিয়ে থাকলে, মনে পড়ামাত্র যেন পড়ে নেয়। ওজু তো হয়েছে — এখনই পড়ে নিন। আজ রাতে একটু আগে ঘুমান, ফজরের অ্যালার্ম দিন।',
      ar: 'يحدث هذا. قال النبي ﷺ: من نام عن صلاة فليصلّها إذا ذكرها. أنت على وضوء فصلّها الآن، ونم الليلة مبكرًا واضبط منبّهًا للفجر.',
    },
  },
  dhikr_break: {
    id: 'dhikr_break',
    act: 'sit',
    at: 0.5,
    art: 'park',
    time: 'day',
    duas: ['subhanallahi_wabihamdihi'],
    title: { en: 'Free time: a little dhikr', bn: 'অবসর সময়: একটু যিকির', ar: 'وقت فراغ: قليل من الذكر' },
    text: {
      en: 'Ten quiet minutes before getting back to it. Whoever says this a hundred times a day has his sins wiped away, even if they were like the foam of the sea. Start with ten now, and complete the hundred through the day.',
      bn: 'কাজে ফেরার আগে দশ মিনিটের অবসর। দিনে একশো বার এটি পড়লে গুনাহ মাফ হয়ে যায়, সাগরের ফেনার মতো হলেও। এখন দশবার দিয়ে শুরু করুন, বাকিটা সারাদিনে পূর্ণ করুন।',
      ar: 'عشر دقائق هادئة قبل أن تعود. من قالها في يوم مئة مرة حُطّت خطاياه وإن كانت مثل زبد البحر. ابدأ بعشر الآن وأكمل المئة خلال اليوم.',
    },
  },
};

SALAH_SCENES.jumuah_prayer = {
  id: 'jumuah_prayer',
  act: 'walk',
  at: 0.36,
  art: 'masjid_in',
  time: 'day',
  duas: ['enter_masjid', 'leave_masjid'],
  title: { en: 'Jumuʿah at the masjid', bn: 'মসজিদে জুমা', ar: 'الجمعة في المسجد' },
  text: {
    en: 'Go early, sit close and listen to the khutbah without talking — even “be quiet” to the person beside you spoils it (Bukhari 934). Then pray with the imam. Right foot in, left foot out.',
    bn: 'আগে আগে যান, কাছে বসুন, চুপ করে খুতবা শুনুন — পাশের জনকে “চুপ করো” বললেও জুমার সওয়াব নষ্ট হয় (বুখারী ৯৩৪)। তারপর ইমামের সাথে নামাজ পড়ুন। ডান পা দিয়ে ঢুকুন, বাম পা দিয়ে বের হোন।',
    ar: 'بكّر واجلس قريبًا واستمع للخطبة صامتًا — حتى قولك لصاحبك «أنصت» يُفسدها (البخاري ٩٣٤). ثم صلّ مع الإمام. ادخل باليمنى واخرج باليسرى.',
  },
};

for (const w of ['dhuhr', 'asr', 'maghrib', 'isha'] as WaqtId[]) {
  const nm = NAME[w];
  SALAH_SCENES[`salah_now_${w}`] = {
    id: `salah_now_${w}`,
    act: 'walk',
    at: 0.36,
    art: 'masjid_in',
    time: TIME[w],
    duas: ['astaghfirullah', 'antas_salam'],
    title: { en: `${nm.en} at its time`, bn: `সময়মতো ${nm.bn}`, ar: `${nm.ar} في وقتها` },
    text: {
      en: 'Whatever you were doing can wait ten minutes. Asked which deed Allah loves most, the Prophet ﷺ said: prayer at its time. After the salam, say these.',
      bn: 'যা করছিলেন, দশ মিনিট অপেক্ষা করতে পারে। আল্লাহর কাছে সবচেয়ে প্রিয় আমল কোনটি — নবী ﷺ বলেছেন: সময়মতো নামাজ। সালাম ফেরানোর পর এগুলো বলুন।',
      ar: 'ما كنت فيه ينتظر عشر دقائق. سُئل النبي ﷺ: أي العمل أحب إلى الله؟ قال: الصلاة على وقتها. وبعد السلام قل هذا.',
    },
  };
  SALAH_SCENES[`salah_later_${w}`] = {
    id: `salah_later_${w}`,
    act: 'walk',
    at: 0.5,
    art: w === 'isha' ? 'home' : 'street',
    time: TIME[w],
    duas: ['muqim_salah'],
    title: { en: `Don’t let ${nm.en} slip away`, bn: `${nm.bn} যেন ছুটে না যায়`, ar: `لا تفوّت ${nm.ar}` },
    text: {
      en: 'Set a reminder for ten minutes from now, and pray before its time runs out. A prayer delayed is easy to forget; a prayer kept is light on the Day of Judgement.',
      bn: 'এখন থেকে দশ মিনিট পরের একটি রিমাইন্ডার দিন, সময় শেষ হওয়ার আগেই পড়ে নিন। দেরি করা নামাজ সহজে ভুলে যাওয়া যায়; সংরক্ষিত নামাজ কিয়ামতের দিন আলো।',
      ar: 'اضبط تذكيرًا بعد عشر دقائق، وصلّ قبل أن يخرج وقتها. الصلاة المؤخرة تُنسى بسهولة، والمحافظ عليها نور يوم القيامة.',
    },
  };
}

/** "Did you pray Fajr?" asked when the day starts */
export const FAJR_CHOICE: Choice = {
  id: 'pray_fajr',
  time: 'dawn',
  art: 'family',
  prompt: { en: 'Good morning! Did you pray Fajr today?', bn: 'শুভ সকাল! আজ ফজর পড়েছেন?', ar: 'صباح الخير! هل صليت الفجر اليوم؟' },
  options: [
    {
      id: 'yes',
      art: 'masjid_in',
      scenes: ['fajr_prayed'],
      label: { en: 'Yes, Alhamdulillah', bn: 'হ্যাঁ, আলহামদুলিল্লাহ', ar: 'نعم، الحمد لله' },
      hint: { en: 'Prayed it', bn: 'পড়েছি', ar: 'صليتها' },
    },
    {
      id: 'no',
      art: 'family',
      scenes: ['fajr_missed'],
      label: { en: 'I missed it', bn: 'ছুটে গেছে', ar: 'فاتتني' },
      hint: { en: 'Pray it now', bn: 'এখনই পড়ে নিই', ar: 'أصليها الآن' },
    },
  ],
};

export type Where = 'work' | 'school' | 'way' | 'home';
const WHERE: Record<Where, L10n> = {
  work: { en: 'at the office', bn: 'অফিসে', ar: 'في العمل' },
  school: { en: 'at school', bn: 'স্কুলে', ar: 'في المدرسة' },
  way: { en: 'on the way', bn: 'পথে', ar: 'في الطريق' },
  home: { en: 'at home', bn: 'বাসায়', ar: 'في البيت' },
};

/** "It is Dhuhr time — you are at the office. Will you pray now?" */
export function prayerChoice(w: WaqtId, where: Where, clock: L10n, friday = false): Choice {
  const nm = NAME[w];
  const pl = WHERE[where];
  // on Friday, Dhuhr's time is Jumuʿah: the question is whether you go to the masjid
  if (w === 'dhuhr' && friday)
    return {
      id: 'pray_dhuhr',
      time: 'day',
      art: 'masjid_in',
      prompt: {
        en: `${clock.en} — It is Jumuʿah. The Friday prayer is at the masjid. Will you go?`,
        bn: `${clock.bn} — আজ জুমা। জুমার নামাজ মসজিদে। যাবেন?`,
        ar: `${clock.ar} — إنها الجمعة. صلاة الجمعة في المسجد. هل تذهب؟`,
      },
      options: [
        {
          id: 'now',
          art: 'masjid_in',
          scenes: ['jumuah_prayer'],
          label: { en: 'Go to the masjid for Jumuʿah', bn: 'জুমার জন্য মসজিদে যাই', ar: 'أذهب إلى المسجد للجمعة' },
          hint: { en: 'Go early', bn: 'আগে আগে', ar: 'مبكرًا' },
        },
        {
          id: 'later',
          art: 'street',
          scenes: ['salah_later_dhuhr'],
          label: { en: 'I can’t go today', bn: 'আজ যেতে পারছি না', ar: 'لا أستطيع الذهاب اليوم' },
          hint: { en: 'Pray Dhuhr instead', bn: 'যোহর পড়ে নেব', ar: 'أصلي الظهر بدلها' },
        },
      ],
    };
  return {
    id: `pray_${w}`,
    time: TIME[w],
    art: where === 'work' ? 'office' : where === 'school' ? 'school' : where === 'way' ? 'street' : 'home',
    prompt: {
      en: `${clock.en} — ${nm.en} time has come, and you are ${pl.en}. Will you pray now?`,
      bn: `${clock.bn} — ${nm.bn}-এর সময় হয়েছে, আপনি এখন ${pl.bn}। এখনই পড়বেন?`,
      ar: `${clock.ar} — دخل وقت ${nm.ar} وأنت ${pl.ar}. هل تصلي الآن؟`,
    },
    options: [
      {
        id: 'now',
        art: 'masjid_in',
        scenes: [`salah_now_${w}`],
        label: where === 'way' ? { en: 'Stop at a masjid and pray', bn: 'পথে মসজিদে থেমে পড়ি', ar: 'أقف عند مسجد وأصلي' } : { en: 'Pray now', bn: 'এখনই পড়ি', ar: 'أصلي الآن' },
        hint: { en: 'At its time', bn: 'সময়মতো', ar: 'في وقتها' },
      },
      {
        id: 'later',
        art: 'street',
        scenes: [`salah_later_${w}`],
        label: { en: 'A little later', bn: 'একটু পরে', ar: 'بعد قليل' },
        hint: { en: 'Before its time ends', bn: 'সময় শেষের আগে', ar: 'قبل خروج وقتها' },
      },
    ],
  };
}
