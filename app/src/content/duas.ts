import { DAY_DUAS } from './dayDuas';
import { FEELING_DUAS } from './feelings';
import { TR_BN } from './trBn';
/**
 * Dua & dhikr content.
 * Arabic, transliteration and translations are taken from Hisn al-Muslim and the cited
 * hadith collections. EVERY entry must be reviewed (harakat + bn translation) by a
 * qualified reviewer before release — see docs/CONTENT_REVIEW.md.
 */
export type Dua = {
  id: string;
  ar: string;
  tr: string;
  en: string;
  bn: string;
  /** short "when to say it", per language */
  when: { en: string; bn: string; ar: string };
  source: string;
};

export const DUAS: Record<string, Dua> = {
  // ───────── Waqt dhikr ─────────
  astaghfirullah: {
    id: 'astaghfirullah',
    ar: 'أَسْتَغْفِرُ اللَّهَ',
    tr: 'Astaghfirullah',
    en: 'I seek forgiveness from Allah.',
    bn: 'আমি আল্লাহর কাছে ক্ষমা চাই।',
    when: {
      en: 'Throughout the day; the Prophet ﷺ sought forgiveness 100 times a day.',
      bn: 'সারাদিন; নবী ﷺ দিনে ১০০ বার ইস্তিগফার করতেন।',
      ar: 'في اليوم كله؛ كان النبي ﷺ يستغفر في اليوم مئة مرة.',
    },
    source: 'Sahih Muslim 2702',
  },
  subhanallah: {
    id: 'subhanallah',
    ar: 'سُبْحَانَ اللَّهِ',
    tr: 'SubhanAllah',
    en: 'Glory be to Allah.',
    bn: 'আল্লাহ পবিত্র ও মহান।',
    when: { en: 'After every obligatory prayer, 33 times.', bn: 'প্রত্যেক ফরজ নামাজের পর ৩৩ বার।', ar: 'دبر كل صلاة مكتوبة، ثلاثًا وثلاثين.' },
    source: 'Sahih Muslim 596, 597',
  },
  alhamdulillah: {
    id: 'alhamdulillah',
    ar: 'الْحَمْدُ لِلَّهِ',
    tr: 'Alhamdulillah',
    en: 'All praise is for Allah.',
    bn: 'সমস্ত প্রশংসা আল্লাহর।',
    when: { en: 'After every obligatory prayer, 33 times.', bn: 'প্রত্যেক ফরজ নামাজের পর ৩৩ বার।', ar: 'دبر كل صلاة مكتوبة، ثلاثًا وثلاثين.' },
    source: 'Sahih Muslim 596, 597',
  },
  allahuakbar: {
    id: 'allahuakbar',
    ar: 'اللَّهُ أَكْبَرُ',
    tr: 'Allahu Akbar',
    en: 'Allah is the Greatest.',
    bn: 'আল্লাহ সর্বশ্রেষ্ঠ।',
    when: { en: 'After every obligatory prayer, 34 times.', bn: 'প্রত্যেক ফরজ নামাজের পর ৩৪ বার।', ar: 'دبر كل صلاة مكتوبة، أربعًا وثلاثين.' },
    source: 'Sahih Muslim 596',
  },
  tahlil: {
    id: 'tahlil',
    ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    tr: 'La ilaha illallah',
    en: 'There is no god but Allah.',
    bn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই।',
    when: { en: 'Any time — the best remembrance.', bn: 'যেকোনো সময় — সর্বোত্তম যিকির।', ar: 'في كل وقت — أفضل الذكر.' },
    source: 'Jami at-Tirmidhi 3383',
  },
  subhanallahi_wabihamdihi: {
    id: 'subhanallahi_wabihamdihi',
    ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    tr: 'SubhanAllahi wa bihamdihi',
    en: 'Glory be to Allah, and all praise is His.',
    bn: 'আল্লাহ পবিত্র, এবং সকল প্রশংসা তাঁরই।',
    when: { en: 'Morning and evening, 100 times.', bn: 'সকাল ও সন্ধ্যায় ১০০ বার।', ar: 'في الصباح والمساء مئة مرة.' },
    source: 'Sahih Muslim 2692',
  },
  salawat_short: {
    id: 'salawat_short',
    ar: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
    tr: 'Allahumma salli ʿala Muhammad',
    en: 'O Allah, send blessings upon Muhammad.',
    bn: 'হে আল্লাহ, মুহাম্মাদ ﷺ-এর উপর রহমত বর্ষণ করুন।',
    when: {
      en: 'Any time; whoever sends one blessing receives ten from Allah.',
      bn: 'যেকোনো সময়; একবার দরূদ পাঠে আল্লাহ দশটি রহমত দেন।',
      ar: 'في كل وقت؛ من صلى عليه واحدة صلى الله عليه بها عشرًا.',
    },
    source: 'Sahih Muslim 408',
  },

  // ───────── Daily duas ─────────
  wake_up: {
    id: 'wake_up',
    ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    tr: 'Alhamdu lillahil-ladhi ahyana baʿda ma amatana wa ilayhin-nushur',
    en: 'All praise is for Allah who gave us life after He caused us to die, and to Him is the resurrection.',
    bn: 'সমস্ত প্রশংসা আল্লাহর, যিনি আমাদের মৃত্যুর পর জীবিত করেছেন, এবং তাঁর কাছেই পুনরুত্থান।',
    when: { en: 'On waking up.', bn: 'ঘুম থেকে জেগে।', ar: 'عند الاستيقاظ من النوم.' },
    source: 'Sahih al-Bukhari 6312',
  },
  enter_toilet: {
    id: 'enter_toilet',
    ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    tr: 'Allahumma inni aʿudhu bika minal-khubuthi wal-khaba-ith',
    en: 'O Allah, I seek refuge in You from the male and female devils.',
    bn: 'হে আল্লাহ, আমি তোমার কাছে অপবিত্র পুরুষ ও নারী শয়তান থেকে আশ্রয় চাই।',
    when: { en: 'Before entering the toilet.', bn: 'শৌচাগারে প্রবেশের আগে।', ar: 'قبل دخول الخلاء.' },
    source: 'Sahih al-Bukhari 142, Sahih Muslim 375',
  },
  leave_toilet: {
    id: 'leave_toilet',
    ar: 'غُفْرَانَكَ',
    tr: 'Ghufranak',
    en: 'I seek Your forgiveness.',
    bn: 'আমি তোমার ক্ষমা প্রার্থনা করি।',
    when: { en: 'On leaving the toilet.', bn: 'শৌচাগার থেকে বের হয়ে।', ar: 'عند الخروج من الخلاء.' },
    source: 'Sunan Abi Dawud 30, Jami at-Tirmidhi 7',
  },
  after_wudu: {
    id: 'after_wudu',
    ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    tr: 'Ashhadu an la ilaha illallahu wahdahu la sharika lah, wa ashhadu anna Muhammadan ʿabduhu wa rasuluh',
    en: 'I bear witness that there is no god but Allah alone, without partner, and I bear witness that Muhammad is His servant and Messenger.',
    bn: 'আমি সাক্ষ্য দিচ্ছি যে, আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক, তাঁর কোনো শরিক নেই; এবং আমি সাক্ষ্য দিচ্ছি যে, মুহাম্মাদ ﷺ তাঁর বান্দা ও রাসূল।',
    when: { en: 'After completing wudu.', bn: 'অযু শেষ করে।', ar: 'بعد الفراغ من الوضوء.' },
    source: 'Sahih Muslim 234',
  },
  wear_clothes: {
    id: 'wear_clothes',
    ar: 'الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    tr: 'Alhamdu lillahil-ladhi kasani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah',
    en: 'All praise is for Allah who clothed me with this and provided it for me, without any power or strength from me.',
    bn: 'সমস্ত প্রশংসা আল্লাহর, যিনি আমাকে এই পোশাক পরিয়েছেন এবং আমার কোনো শক্তি ও সামর্থ্য ছাড়াই আমাকে তা দান করেছেন।',
    when: { en: 'When putting on clothes.', bn: 'পোশাক পরার সময়।', ar: 'عند لبس الثوب.' },
    source: 'Sunan Abi Dawud 4023, Jami at-Tirmidhi 3458',
  },
  mirror: {
    id: 'mirror',
    ar: 'اللَّهُمَّ أَنْتَ حَسَّنْتَ خَلْقِي فَحَسِّنْ خُلُقِي',
    tr: 'Allahumma anta hassanta khalqi fa hassin khuluqi',
    en: 'O Allah, You have made my form beautiful, so make my character beautiful.',
    bn: 'হে আল্লাহ, তুমি আমার গঠন সুন্দর করেছ, অতএব আমার চরিত্রকেও সুন্দর করে দাও।',
    when: {
      en: 'A dua the Prophet ﷺ used to say for good character. Many say it at the mirror, but the reports tying it to the mirror are weak — it is a general dua.',
      bn: 'সুন্দর চরিত্রের জন্য নবী ﷺ এই দোয়া পড়তেন। অনেকে আয়নার সামনে পড়েন, তবে আয়নার সাথে যুক্ত বর্ণনাগুলো দুর্বল — এটি একটি সাধারণ দোয়া।',
      ar: 'دعاء كان النبي ﷺ يقوله لحسن الخلق. يقوله كثيرون عند المرآة، لكن الروايات التي تربطه بالمرآة ضعيفة — فهو دعاء عام.',
    },
    source: 'Musnad Ahmad 3823 (authenticated by al-Albani, Irwa al-Ghalil 74)',
  },
  leave_home: {
    id: 'leave_home',
    ar: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    tr: 'Bismillah, tawakkaltu ʿalallah, la hawla wa la quwwata illa billah',
    en: 'In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.',
    bn: 'আল্লাহর নামে, আমি আল্লাহর উপর ভরসা করলাম; আল্লাহ ছাড়া কোনো শক্তি ও সামর্থ্য নেই।',
    when: { en: 'When leaving home.', bn: 'ঘর থেকে বের হওয়ার সময়।', ar: 'عند الخروج من المنزل.' },
    source: 'Sunan Abi Dawud 5095, Jami at-Tirmidhi 3426',
  },
  ride_vehicle: {
    id: 'ride_vehicle',
    ar: 'بِسْمِ اللَّهِ، الْحَمْدُ لِلَّهِ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ',
    tr: 'Bismillah, alhamdulillah, subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun',
    en: 'In the name of Allah, all praise is for Allah. Glory be to the One who has subjected this to us, for we could never have done it ourselves, and to our Lord we will surely return.',
    bn: 'আল্লাহর নামে, সমস্ত প্রশংসা আল্লাহর। পবিত্র তিনি, যিনি একে আমাদের বশীভূত করে দিয়েছেন, অথচ আমরা একে বশীভূত করতে সক্ষম ছিলাম না; আর নিশ্চয়ই আমরা আমাদের রবের কাছে ফিরে যাব।',
    when: { en: 'When boarding a vehicle.', bn: 'যানবাহনে আরোহণের সময়।', ar: 'عند ركوب الدابة أو المركبة.' },
    source: 'Quran 43:13–14; Sunan Abi Dawud 2602, Jami at-Tirmidhi 3446',
  },
  enter_market: {
    id: 'enter_market',
    ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    tr: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, yuhyi wa yumitu wa huwa hayyun la yamut, biyadihil-khayr, wa huwa ʿala kulli shay-in qadir',
    en: 'There is no god but Allah alone, without partner. His is the dominion and His is the praise. He gives life and causes death, and He is Ever-Living and does not die. In His hand is all good, and He is over all things capable.',
    bn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক, তাঁর কোনো শরিক নেই। রাজত্ব তাঁরই, প্রশংসাও তাঁরই। তিনি জীবন দেন ও মৃত্যু দেন, তিনি চিরঞ্জীব, কখনো মৃত্যুবরণ করবেন না। তাঁর হাতেই সকল কল্যাণ, এবং তিনি সব কিছুর উপর ক্ষমতাবান।',
    when: { en: 'When entering the market.', bn: 'বাজারে প্রবেশের সময়।', ar: 'عند دخول السوق.' },
    source: 'Jami at-Tirmidhi 3428, Sunan Ibn Majah 2235 (graded hasan by al-Albani; at-Tirmidhi called it gharib)',
  },
  before_eating: {
    id: 'before_eating',
    ar: 'بِسْمِ اللَّهِ',
    tr: 'Bismillah',
    en: 'In the name of Allah. (If you forget at the start: Bismillahi awwalahu wa akhirah.)',
    bn: 'আল্লাহর নামে। (শুরুতে ভুলে গেলে: বিসমিল্লাহি আওয়ালাহু ওয়া আখিরাহু।)',
    when: { en: 'Before eating.', bn: 'খাওয়ার আগে।', ar: 'قبل الطعام.' },
    source: 'Sunan Abi Dawud 3767, Jami at-Tirmidhi 1858',
  },
  after_eating: {
    id: 'after_eating',
    ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    tr: 'Alhamdu lillahil-ladhi atʿamani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah',
    en: 'All praise is for Allah who fed me this and provided it for me, without any power or strength from me.',
    bn: 'সমস্ত প্রশংসা আল্লাহর, যিনি আমাকে এই খাবার খাইয়েছেন এবং আমার কোনো শক্তি ও সামর্থ্য ছাড়াই তা দান করেছেন।',
    when: { en: 'After eating.', bn: 'খাওয়ার পরে।', ar: 'بعد الفراغ من الطعام.' },
    source: 'Sunan Abi Dawud 4023, Jami at-Tirmidhi 3458',
  },
  enter_home: {
    id: 'enter_home',
    ar: 'بِسْمِ اللَّهِ',
    tr: 'Bismillah',
    en: 'In the name of Allah. (Remember Allah as you step in, then greet your family with salam.)',
    bn: 'আল্লাহর নামে। (প্রবেশের সময় আল্লাহকে স্মরণ করুন, তারপর পরিবারকে সালাম দিন।)',
    when: {
      en: 'When entering home: whoever remembers Allah on entering, Shaytan finds no place to stay the night.',
      bn: 'ঘরে প্রবেশের সময়: প্রবেশের সময় যে আল্লাহকে স্মরণ করে, শয়তান সেখানে রাত কাটানোর জায়গা পায় না।',
      ar: 'عند دخول البيت: من ذكر الله عند دخوله قال الشيطان: لا مبيت لكم.',
    },
    source: 'Sahih Muslim 2018',
  },
  before_sleep: {
    id: 'before_sleep',
    ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    tr: 'Bismika Allahumma amutu wa ahya',
    en: 'In Your name, O Allah, I die and I live.',
    bn: 'হে আল্লাহ, তোমার নামেই আমি মৃত্যুবরণ করি এবং জীবিত হই।',
    when: { en: 'Before sleeping.', bn: 'ঘুমানোর আগে।', ar: 'عند النوم.' },
    source: 'Sahih al-Bukhari 6324',
  },

  // ───────── Occasion duas ─────────
  salawat_ibrahimiyyah: {
    id: 'salawat_ibrahimiyyah',
    ar: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    tr: 'Allahumma salli ʿala Muhammadin wa ʿala ali Muhammad, kama sallayta ʿala Ibrahima wa ʿala ali Ibrahim, innaka Hamidun Majid',
    en: 'O Allah, send blessings upon Muhammad and the family of Muhammad, as You sent blessings upon Ibrahim and the family of Ibrahim. You are Praiseworthy, Glorious.',
    bn: 'হে আল্লাহ, মুহাম্মাদ ﷺ ও তাঁর পরিবারের উপর রহমত বর্ষণ করুন, যেমন আপনি ইবরাহীম ও তাঁর পরিবারের উপর রহমত বর্ষণ করেছেন। নিশ্চয়ই আপনি প্রশংসিত, মহিমান্বিত।',
    when: { en: 'Abundantly on Friday.', bn: 'জুমার দিনে বেশি বেশি।', ar: 'يُكثر منها يوم الجمعة.' },
    source: 'Sahih al-Bukhari 3370; on Friday: Sunan Abi Dawud 1047',
  },
  iftar: {
    id: 'iftar',
    ar: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
    tr: 'Dhahabaz-zama-u wabtallatil-ʿuruqu wa thabatal-ajru in sha-Allah',
    en: 'The thirst has gone, the veins are moistened, and the reward is certain, if Allah wills.',
    bn: 'পিপাসা দূর হয়েছে, শিরাগুলো সিক্ত হয়েছে, এবং আল্লাহ চাইলে প্রতিদান নির্ধারিত হয়েছে।',
    when: { en: 'When breaking the fast.', bn: 'ইফতারের সময়।', ar: 'عند الإفطار.' },
    source: 'Sunan Abi Dawud 2357',
  },
  laylatul_qadr: {
    id: 'laylatul_qadr',
    ar: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    tr: 'Allahumma innaka ʿAfuwwun tuhibbul-ʿafwa faʿfu ʿanni',
    en: 'O Allah, You are Pardoning and You love to pardon, so pardon me.',
    bn: 'হে আল্লাহ, তুমি ক্ষমাশীল, ক্ষমা করতে ভালোবাস; অতএব আমাকে ক্ষমা করে দাও।',
    when: {
      en: 'In the last ten nights of Ramadan, seeking Laylat al-Qadr.',
      bn: 'রমজানের শেষ দশ রাতে, লাইলাতুল কদরের সন্ধানে।',
      ar: 'في العشر الأواخر من رمضان التماسًا لليلة القدر.',
    },
    source: 'Jami at-Tirmidhi 3513, Sunan Ibn Majah 3850',
  },
  arafah: {
    id: 'arafah',
    ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    tr: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ʿala kulli shay-in qadir',
    en: 'There is no god but Allah alone, without partner. His is the dominion and His is the praise, and He is over all things capable.',
    bn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক, তাঁর কোনো শরিক নেই। রাজত্ব তাঁরই, প্রশংসাও তাঁরই, এবং তিনি সব কিছুর উপর ক্ষমতাবান।',
    when: { en: 'The best dua is on the Day of Arafah.', bn: 'আরাফার দিনের সর্বোত্তম দোয়া।', ar: 'خير الدعاء دعاء يوم عرفة.' },
    source: 'Jami at-Tirmidhi 3585',
  },
  takbir_eid: {
    id: 'takbir_eid',
    ar: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، لَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ',
    tr: 'Allahu Akbar, Allahu Akbar, la ilaha illallah, wallahu Akbar, Allahu Akbar, wa lillahil-hamd',
    en: 'Allah is the Greatest, Allah is the Greatest. There is no god but Allah. Allah is the Greatest, Allah is the Greatest, and to Allah belongs all praise.',
    bn: 'আল্লাহ সর্বশ্রেষ্ঠ, আল্লাহ সর্বশ্রেষ্ঠ। আল্লাহ ছাড়া কোনো উপাস্য নেই। আল্লাহ সর্বশ্রেষ্ঠ, আল্লাহ সর্বশ্রেষ্ঠ, এবং সমস্ত প্রশংসা আল্লাহর।',
    when: { en: 'On the days of Eid and the first ten days of Dhul Hijjah.', bn: 'ঈদের দিনগুলোতে ও জিলহজ্জের প্রথম দশ দিনে।', ar: 'في أيام العيد وعشر ذي الحجة.' },
    source: 'Athar of Ibn Masʿud, Musannaf Ibn Abi Shaybah 5679',
  },
  eid_greeting: {
    id: 'eid_greeting',
    ar: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ',
    tr: 'Taqabbalallahu minna wa minkum',
    en: 'May Allah accept from us and from you.',
    bn: 'আল্লাহ আমাদের ও আপনাদের পক্ষ থেকে কবুল করুন।',
    when: { en: 'Greeting one another on Eid.', bn: 'ঈদে একে অপরকে শুভেচ্ছা জানাতে।', ar: 'التهنئة يوم العيد.' },
    source: 'Practice of the Companions, reported in Fath al-Bari (Ibn Hajar) 2/446',
  },
  new_moon: {
    id: 'new_moon',
    ar: 'اللَّهُمَّ أَهْلِلْهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ',
    tr: 'Allahumma ahlilhu ʿalayna bil-yumni wal-iman, was-salamati wal-islam, rabbi wa rabbukallah',
    en: 'O Allah, bring this moon upon us with blessing and faith, with safety and Islam. My Lord and your Lord is Allah.',
    bn: 'হে আল্লাহ, এই চাঁদকে আমাদের জন্য বরকত ও ঈমান, নিরাপত্তা ও ইসলামের সাথে উদিত করুন। (হে চাঁদ) আমার ও তোমার রব আল্লাহ।',
    when: { en: 'On sighting the new crescent.', bn: 'নতুন চাঁদ দেখলে।', ar: 'عند رؤية الهلال.' },
    source: 'Jami at-Tirmidhi 3451',
  },
  rabbana_atina: {
    id: 'rabbana_atina',
    ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    tr: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ʿadhaban-nar',
    en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    bn: 'হে আমাদের রব, আমাদের দুনিয়াতে কল্যাণ দাও, আখিরাতেও কল্যাণ দাও, এবং আমাদের আগুনের শাস্তি থেকে রক্ষা করো।',
    when: {
      en: 'Any time — the dua the Prophet ﷺ made most often; ideal in the Friday hour of acceptance.',
      bn: 'যেকোনো সময় — নবী ﷺ সবচেয়ে বেশি যে দোয়া করতেন; জুমার কবুলের মুহূর্তে উত্তম।',
      ar: 'في كل وقت — أكثر دعاء النبي ﷺ؛ ويحسن في ساعة الجمعة.',
    },
    source: 'Quran 2:201; Sahih al-Bukhari 6389; Friday hour: Sunan Abi Dawud 1048',
  },
  musa_dua: {
    id: 'musa_dua',
    ar: 'رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ',
    tr: 'Rabbi inni lima anzalta ilayya min khayrin faqir',
    en: 'My Lord, I am truly in need of whatever good You send down to me.',
    bn: 'হে আমার রব, তুমি আমার প্রতি যে কল্যাণই নাজিল করবে, আমি তার মুখাপেক্ষী।',
    when: {
      en: 'The dua of Prophet Musa (as) — remembered on Ashura, the day Allah saved him.',
      bn: 'নবী মূসা (আ.)-এর দোয়া — আশুরায় স্মরণীয়, যেদিন আল্লাহ তাঁকে রক্ষা করেছিলেন।',
      ar: 'دعاء موسى عليه السلام — يُذكر في عاشوراء يوم نجّاه الله.',
    },
    source: 'Quran 28:24; Ashura: Sahih al-Bukhari 2004',
  },

  // ───────── Branching-day duas ─────────
  work_rizq: {
    id: 'work_rizq',
    ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    tr: "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan",
    en: 'O Allah, I ask You for beneficial knowledge, good and pure provision, and deeds that are accepted.',
    bn: 'হে আল্লাহ, আমি তোমার কাছে উপকারী জ্ঞান, পবিত্র রিজিক এবং কবুলযোগ্য আমল চাই।',
    when: {
      en: 'The Prophet ﷺ said it in the morning, after Fajr — a good start to a working day.',
      bn: 'নবী ﷺ সকালে ফজরের পর এটি বলতেন — কাজের দিনের সুন্দর শুরু।',
      ar: 'كان النبي ﷺ يقوله صباحًا بعد الفجر — بداية طيبة ليوم العمل.',
    },
    source: 'Sunan Ibn Majah 925',
  },
  rabbi_zidni: {
    id: 'rabbi_zidni',
    ar: 'رَبِّ زِدْنِي عِلْمًا',
    tr: "Rabbi zidni 'ilma",
    en: 'My Lord, increase me in knowledge.',
    bn: 'হে আমার রব, আমার জ্ঞান বৃদ্ধি করে দাও।',
    when: {
      en: 'Before study and learning — the one thing the Prophet ﷺ was told to ask for more of.',
      bn: 'পড়াশোনা ও শেখার আগে — একমাত্র জিনিস যা বেশি চাইতে নবী ﷺ-কে বলা হয়েছিল।',
      ar: 'قبل الدراسة والتعلّم — الشيء الوحيد الذي أُمر النبي ﷺ أن يستزيد منه.',
    },
    source: 'Quran 20:114',
  },
  family_dua: {
    id: 'family_dua',
    ar: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    tr: "Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin waj'alna lil-muttaqina imama",
    en: 'Our Lord, grant us from our spouses and children comfort to our eyes, and make us an example for the righteous.',
    bn: 'হে আমাদের রব, আমাদের জীবনসঙ্গী ও সন্তানদের আমাদের চোখের শীতলতা বানিয়ে দাও এবং আমাদের মুত্তাকীদের জন্য আদর্শ বানাও।',
    when: {
      en: 'For your family — any time, especially when you are together.',
      bn: 'পরিবারের জন্য — যেকোনো সময়, বিশেষ করে একসাথে থাকলে।',
      ar: 'للأهل — في أي وقت، لا سيما عند الاجتماع.',
    },
    source: 'Quran 25:74',
  },
  visit_sick: {
    id: 'visit_sick',
    ar: 'لَا بَأْسَ، طَهُورٌ إِنْ شَاءَ اللَّهُ',
    tr: "La ba'sa, tahurun in sha' Allah",
    en: 'No harm — it is a purification, if Allah wills.',
    bn: 'কোনো ক্ষতি নেই — ইনশাআল্লাহ এটি পবিত্রতা (গুনাহ থেকে)।',
    when: { en: 'What the Prophet ﷺ said when he visited someone who was ill.', bn: 'অসুস্থকে দেখতে গেলে নবী ﷺ এটি বলতেন।', ar: 'كان النبي ﷺ يقوله إذا دخل على مريض يعوده.' },
    source: 'Sahih al-Bukhari 5656',
  },
  enter_masjid: {
    id: 'enter_masjid',
    ar: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    tr: 'Allahumma-ftah li abwaba rahmatik',
    en: 'O Allah, open for me the doors of Your mercy.',
    bn: 'হে আল্লাহ, আমার জন্য তোমার রহমতের দরজাগুলো খুলে দাও।',
    when: { en: 'Entering the masjid, right foot first.', bn: 'মসজিদে প্রবেশের সময়, ডান পা আগে দিয়ে।', ar: 'عند دخول المسجد، بالرجل اليمنى.' },
    source: 'Sahih Muslim 713',
  },
  leave_masjid: {
    id: 'leave_masjid',
    ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    tr: "Allahumma inni as'aluka min fadlik",
    en: 'O Allah, I ask You of Your bounty.',
    bn: 'হে আল্লাহ, আমি তোমার অনুগ্রহ চাই।',
    when: { en: 'Leaving the masjid, left foot first.', bn: 'মসজিদ থেকে বের হওয়ার সময়, বাম পা আগে দিয়ে।', ar: 'عند الخروج من المسجد، بالرجل اليسرى.' },
    source: 'Sahih Muslim 713',
  },
  rain: {
    id: 'rain',
    ar: 'صَيِّبًا نَافِعًا',
    tr: "Sayyiban nafi'a",
    en: '(Make it) a beneficial rain.',
    bn: '(একে) উপকারী বৃষ্টি বানাও।',
    when: { en: 'When it rains.', bn: 'বৃষ্টি হলে।', ar: 'عند نزول المطر.' },
    source: 'Sahih al-Bukhari 1032',
  },
  guest_dua: {
    id: 'guest_dua',
    ar: 'اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ',
    tr: 'Allahumma barik lahum fima razaqtahum, waghfir lahum warhamhum',
    en: 'O Allah, bless them in what You have provided for them, and forgive them and have mercy on them.',
    bn: 'হে আল্লাহ, তুমি তাদের যে রিজিক দিয়েছ তাতে বরকত দাও, তাদের ক্ষমা করো এবং তাদের প্রতি দয়া করো।',
    when: { en: 'A guest’s dua for the hosts after eating with them.', bn: 'মেহমান হয়ে খাওয়ার পর মেজবানের জন্য দোয়া।', ar: 'دعاء الضيف لأهل البيت بعد الطعام.' },
    source: 'Sahih Muslim 2042',
  },
  sneeze: {
    id: 'sneeze',
    ar: 'الْحَمْدُ لِلَّهِ ・ يَرْحَمُكَ اللَّهُ ・ يَهْدِيكُمُ اللَّهُ وَيُصْلِحُ بَالَكُمْ',
    tr: 'Alhamdulillah · Yarhamuk-Allah · Yahdikumullahu wa yuslihu balakum',
    en: 'The one who sneezes: “All praise is for Allah.” You reply: “May Allah have mercy on you.” They answer: “May Allah guide you and set your affairs right.”',
    bn: 'হাঁচিদাতা: “আলহামদুলিল্লাহ।” আপনি: “আল্লাহ আপনার প্রতি রহম করুন।” তিনি: “আল্লাহ আপনাকে হেদায়েত দিন ও আপনার অবস্থা সুন্দর করুন।”',
    when: { en: 'When someone sneezes and praises Allah.', bn: 'কেউ হাঁচি দিয়ে আলহামদুলিল্লাহ বললে।', ar: 'إذا عطس أحد وحمد الله.' },
    source: 'Sahih al-Bukhari 6224',
  },
  // ───────── Salah ─────────
  antas_salam: {
    id: 'antas_salam',
    ar: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    tr: 'Allahumma antas-salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram',
    en: 'O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honour.',
    bn: 'হে আল্লাহ, তুমিই শান্তি, তোমার কাছ থেকেই শান্তি। তুমি বরকতময়, হে মহিমা ও সম্মানের অধিকারী।',
    when: {
      en: 'Right after the salam of every prayer, after saying Astaghfirullah three times.',
      bn: 'প্রতি নামাজের সালাম ফেরানোর পরপর, তিনবার আস্তাগফিরুল্লাহ বলার পর।',
      ar: 'بعد السلام من كل صلاة، بعد الاستغفار ثلاثًا.',
    },
    source: 'Sahih Muslim 591',
  },
  muqim_salah: {
    id: 'muqim_salah',
    ar: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي، رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    tr: "Rabbij'alni muqimas-salati wa min dhurriyyati, Rabbana wa taqabbal du'a",
    en: 'My Lord, make me one who keeps up the prayer, and my children too. Our Lord, accept my prayer.',
    bn: 'হে আমার রব, আমাকে নামাজ কায়েমকারী বানাও, আমার সন্তানদেরকেও। হে আমাদের রব, আমার দোয়া কবুল করো।',
    when: {
      en: 'The dua of Prophet Ibrahim (as): ask Allah to keep you steady on your prayers.',
      bn: 'নবী ইবরাহীম (আ.)-এর দোয়া: নামাজে অবিচল থাকার জন্য আল্লাহর কাছে চান।',
      ar: 'دعاء إبراهيم عليه السلام: اسأل الله أن يثبتك على الصلاة.',
    },
    source: 'Quran 14:40',
  },
  evening: {
    id: 'evening',
    ar: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    tr: 'Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykan-nushur',
    en: 'O Allah, by You we enter the evening and by You we enter the morning; by You we live and by You we die, and to You is the rising (on the Last Day).',
    bn: 'হে আল্লাহ, তোমার নামে আমরা সন্ধ্যায় উপনীত হই ও সকালে উপনীত হই, তোমার নামে বাঁচি ও মরি, এবং তোমার কাছেই পুনরুত্থান।',
    when: { en: 'In the evening remembrance.', bn: 'সন্ধ্যার যিকিরে।', ar: 'في أذكار المساء.' },
    source: 'Jami at-Tirmidhi 3391',
  },
};

export const dua = (id: string): Dua => {
  const d = DUAS[id] ?? DAY_DUAS[id] ?? FEELING_DUAS[id];
  if (!d) throw new Error(`Unknown dua: ${id}`);
  return d;
};

/** how to pronounce it, written in the reader's script: Bangla letters in Bangla, Latin otherwise */
export const translit = (d: Dua, lang: string) => (lang === 'bn' ? (TR_BN[d.id] ?? (d as { trBn?: string }).trBn ?? d.tr) : d.tr);
