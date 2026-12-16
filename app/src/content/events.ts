import type { L10n } from '@/lib/i18n';
import { addDays, toHijri } from '@/lib/hijri';
import { MAJOR, occasionsOn, type OccasionId } from './occasions';

/**
 * What to do for each big day of the year, and which duas to read. Shown on the home
 * screen as it approaches, in the reminder pop-ups and on that day in the calendar.
 * Needs scholarly review with the rest of the content.
 */
export const EVENT_GUIDE: Partial<Record<OccasionId, { icon: string; todo: L10n; duas: string[] }>> = {
  shaban: {
    icon: '🌙',
    todo: {
      en: 'The Prophet ﷺ fasted more in Shaʿban than in any month but Ramadan (Bukhari 1969). Make up missed fasts now (Bukhari 1950), read more Qur’an, and ask Allah to let you reach Ramadan in good health. (The well-known “Allahumma barik lana fi Rajab wa Shaʿban” narration is weak; make your own dua instead.)',
      bn: 'রমজান ছাড়া অন্য যেকোনো মাসের চেয়ে নবী ﷺ শাবানে বেশি রোজা রাখতেন (বুখারী ১৯৬৯)। এখনই কাযা রোজা আদায় করুন (বুখারী ১৯৫০), কুরআন বেশি পড়ুন, সুস্থভাবে রমজান পাওয়ার জন্য আল্লাহর কাছে দোয়া করুন। (প্রচলিত “আল্লাহুম্মা বারিক লানা ফী রজব ওয়া শাবান” বর্ণনাটি দুর্বল; নিজের ভাষায় দোয়া করুন।)',
      ar: 'كان النبي ﷺ يصوم في شعبان أكثر من غيره سوى رمضان (البخاري ١٩٦٩). اقضِ ما فاتك من صيام (البخاري ١٩٥٠)، وأكثر من القرآن، واسأل الله أن يبلّغك رمضان في عافية. (حديث «اللهم بارك لنا في رجب وشعبان» ضعيف؛ فادعُ بما شئت.)',
    },
    duas: ['new_moon', 'sayyid', 'rabbana_atina'],
  },
  shab_barat: {
    icon: '✨',
    todo: {
      en: 'On the night of mid-Shaʿban Allah forgives His creation, except one who associates partners with Him or holds hatred (Ibn Majah 1390 — graded authentic by al-Albani through its many chains, as-Silsilah as-Sahihah 1144; other scholars consider it weak). Make tawbah, forgive and make peace with people, and pray at night as on any night — no special prayer or ritual is reported for it.',
      bn: 'মধ্য শাবানের রাতে আল্লাহ তাঁর সৃষ্টিকে ক্ষমা করেন, শুধু মুশরিক ও বিদ্বেষ পোষণকারী ছাড়া (ইবনে মাজাহ ১৩৯০ — আলবানী একাধিক সূত্রের ভিত্তিতে সহীহ বলেছেন, আস-সিলসিলাহ আস-সহীহাহ ১১৪৪; অন্য আলেমরা দুর্বল বলেছেন)। তওবা করুন, মানুষকে ক্ষমা করুন ও সম্পর্ক ঠিক করুন, অন্য রাতের মতো নফল নামাজ পড়ুন — এ রাতের জন্য বিশেষ কোনো নামাজ বা আনুষ্ঠানিকতা বর্ণিত হয়নি।',
      ar: 'في ليلة النصف من شعبان يغفر الله لخلقه إلا لمشرك أو مشاحن (ابن ماجه ١٣٩٠، صحّحه الألباني بمجموع طرقه في السلسلة الصحيحة ١١٤٤، وضعّفه غيره). تُب وسامح الناس وأصلح ذات البين، وصلِّ من الليل كسائر الليالي — لم يثبت لها صلاة مخصوصة.',
    },
    duas: ['sayyid', 'ghill'],
  },
  ramadan: {
    icon: '🌙',
    todo: {
      en: 'Fast from Fajr to Maghrib, pray Taraweeh and read Qur’an every day. Before it comes: make up missed fasts and plan your Qur’an reading.',
      bn: 'ফজর থেকে মাগরিব পর্যন্ত রোজা রাখুন, তারাবীহ পড়ুন, প্রতিদিন কুরআন পড়ুন। আগে থেকে: কাযা রোজা আদায় করুন, কুরআন পড়ার পরিকল্পনা করুন।',
      ar: 'صُم من الفجر إلى المغرب، وصلِّ التراويح، واقرأ القرآن كل يوم. قبل قدومه: اقضِ ما فاتك من صيام وخطّط لختمتك.',
    },
    duas: ['new_moon', 'iftar', 'laylatul_qadr'],
  },
  odd_night: {
    icon: '✨',
    todo: {
      en: 'Seek Laylat al-Qadr: stand in prayer tonight, read Qur’an and ask Allah for pardon — it is better than a thousand months.',
      bn: 'লাইলাতুল কদর খুঁজুন: আজ রাতে নামাজে দাঁড়ান, কুরআন পড়ুন, আল্লাহর কাছে ক্ষমা চান — এ রাত হাজার মাসের চেয়ে উত্তম।',
      ar: 'تحرَّ ليلة القدر: قم الليل واقرأ القرآن واسأل الله العفو — فهي خير من ألف شهر.',
    },
    duas: ['laylatul_qadr'],
  },
  dhul_hijjah_ten: {
    icon: '🕋',
    todo: {
      en: 'The best days of the year: say takbir, tahmid and tahlil often, give charity, and fast the first nine days if you can.',
      bn: 'বছরের শ্রেষ্ঠ দিনগুলো: বেশি বেশি তাকবীর, তাহমীদ ও তাহলীল পড়ুন, দান করুন, সম্ভব হলে প্রথম নয় দিন রোজা রাখুন।',
      ar: 'أفضل أيام السنة: أكثِر من التكبير والتحميد والتهليل، وتصدّق، وصُم التسع إن استطعت.',
    },
    duas: ['takbir_eid', 'tahlil'],
  },
  arafah: {
    icon: '🤲',
    todo: {
      en: 'Fast the Day of Arafah (if you are not on Hajj) — it wipes out the sins of two years. Spend the afternoon in dua.',
      bn: 'আরাফার দিন রোজা রাখুন (হজে না থাকলে) — এতে দুই বছরের গুনাহ মাফ হয়। বিকেলটা দোয়ায় কাটান।',
      ar: 'صُم يوم عرفة (لغير الحاج) — يكفّر سنتين. واجعل عصره للدعاء.',
    },
    duas: ['arafah'],
  },
  eid_fitr: {
    icon: '🎉',
    todo: {
      en: 'Pay Zakat al-Fitr before the prayer, eat a few dates, go out with takbir, pray Eid and visit family.',
      bn: 'নামাজের আগে ফিতরা আদায় করুন, কয়েকটি খেজুর খান, তাকবীর বলতে বলতে বের হন, ঈদের নামাজ পড়ুন, আত্মীয়দের সাথে দেখা করুন।',
      ar: 'أخرج زكاة الفطر قبل الصلاة، وكُل تمرات، واخرج مكبّرًا، وصلِّ العيد وصِل رحمك.',
    },
    duas: ['takbir_eid', 'eid_greeting'],
  },
  eid_adha: {
    icon: '🐑',
    todo: {
      en: 'Pray Eid, then offer your sacrifice if you can and share the meat. Keep saying takbir through the days of Tashriq.',
      bn: 'ঈদের নামাজ পড়ুন, সামর্থ্য থাকলে কুরবানি দিন ও গোশত বণ্টন করুন। আইয়ামে তাশরীক জুড়ে তাকবীর বলুন।',
      ar: 'صلِّ العيد ثم ضحِّ إن استطعت ووزّع اللحم، وداوم على التكبير أيام التشريق.',
    },
    duas: ['takbir_eid', 'eid_greeting'],
  },
  new_year: {
    icon: '🌒',
    todo: {
      en: 'A new Hijri year and Muharram, a sacred month. Look for the crescent and begin the year with good intentions.',
      bn: 'নতুন হিজরি বছর ও মুহাররম — একটি পবিত্র মাস। নতুন চাঁদ দেখুন, ভালো নিয়তে বছর শুরু করুন।',
      ar: 'عام هجري جديد وشهر المحرّم الحرام. تحرَّ الهلال وابدأ العام بنية صالحة.',
    },
    duas: ['new_moon'],
  },
  ashura: {
    icon: '🌊',
    todo: {
      en: 'Fast the 10th of Muharram, with the 9th — it wipes out the sins of the year before. The day Musa was saved.',
      bn: 'মুহাররমের ১০ তারিখ, সাথে ৯ তারিখ রোজা রাখুন — এতে আগের এক বছরের গুনাহ মাফ হয়। এই দিনে মূসা (আ.) মুক্তি পেয়েছিলেন।',
      ar: 'صُم العاشر من المحرّم مع التاسع — يكفّر السنة الماضية. يوم نجّى الله فيه موسى.',
    },
    duas: ['musa_dua'],
  },
};

export type UpcomingEvent = {
  id: OccasionId;
  /** first day of the occasion (a multi-day one like Ramadan starts here) */
  start: Date;
  /** days from today; negative while it is under way */
  days: number;
};

const DAY = 86_400_000;
const has = (d: Date, id: OccasionId, offset: number) => occasionsOn(d, toHijri(d, offset)).includes(id);

/** The next major occasions from `today`, nearest first; ones already under way come first. */
export function upcomingEvents(today: Date, hijriOffset: number, horizon = 400): UpcomingEvent[] {
  const out: UpcomingEvent[] = [];
  const seen = new Set<OccasionId>();
  for (let i = 0; i < horizon; i++) {
    const d = addDays(today, i);
    for (const id of occasionsOn(d, toHijri(d, hijriOffset))) {
      if (!MAJOR.includes(id) || seen.has(id)) continue;
      seen.add(id);
      let start = d;
      if (i === 0) while (has(addDays(start, -1), id, hijriOffset)) start = addDays(start, -1);
      out.push({ id, start, days: Math.round((start.getTime() - today.getTime()) / DAY) });
    }
  }
  return out.sort((a, b) => a.days - b.days);
}

/** The days before an occasion when we remind: a week, two days, and the day itself. */
export const REMIND_AT = [7, 2, 0];
