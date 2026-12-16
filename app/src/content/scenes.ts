import type { L10n } from '@/lib/i18n';
import { DAY_EVENTS } from './dayEvents';
import { SALAH_SCENES } from './salahScenes';

export type ArtKind =
  | 'bed'
  | 'door'
  | 'water'
  | 'clothes'
  | 'mirror'
  | 'street'
  | 'bus'
  | 'market'
  | 'meal'
  | 'home'
  | 'moon'
  | 'mosque'
  | 'lantern'
  | 'dates'
  | 'stars'
  | 'mountain'
  | 'crescent'
  | 'gift'
  | 'sea'
  // branching-day scenes
  | 'office'
  | 'school'
  | 'family'
  | 'masjid_in'
  | 'sickbed'
  | 'park'
  | 'friends'
  | 'relatives'
  | 'evening'
  // day events
  | 'graveyard';

/** Scenes drawn inside a room (window + floor) rather than outdoors (hills + ground). */
export const INDOOR: ArtKind[] = ['bed', 'door', 'water', 'clothes', 'mirror', 'meal', 'dates', 'office', 'school', 'family', 'masjid_in', 'sickbed', 'friends'];

export type TimeOfDay = 'dawn' | 'morning' | 'day' | 'sunset' | 'night';

/** What the character does: walk in and raise hands, or a scene-specific action. */
export type Act = 'walk' | 'wake' | 'enter' | 'wash' | 'sit' | 'board' | 'lie' | 'dress' | 'eat' | 'type';

export type Scene = {
  id: string;
  /** character action, and where (0..1 across the stage) it stops */
  act: Act;
  at: number;
  art: ArtKind;
  time: TimeOfDay;
  title: L10n;
  text: L10n;
  duas: string[];
  /** set for scenes that only appear on an occasion */
  occasion?: string;
  /** weather over the scene */
  fx?: 'rain' | 'wind' | 'storm';
};

const s = (x: Scene) => x;

export const SCENES: Record<string, Scene> = {
  // ───────── Base day ─────────
  wake: s({
    id: 'wake',
    act: 'wake',
    at: 0.55,
    art: 'bed',
    time: 'dawn',
    duas: ['wake_up'],
    title: { en: 'Waking up', bn: 'ঘুম থেকে জাগা', ar: 'الاستيقاظ' },
    text: {
      en: 'You open your eyes — another day, a gift you did not earn. Before anything else, thank the One who returned your soul.',
      bn: 'চোখ খুললেন — আরেকটি দিন, এক অযাচিত উপহার। সবকিছুর আগে, যিনি আপনার প্রাণ ফিরিয়ে দিলেন তাঁর শুকরিয়া আদায় করুন।',
      ar: 'تفتح عينيك — يوم جديد، هدية لم تكسبها. قبل كل شيء، احمد الذي ردّ عليك روحك.',
    },
  }),
  toilet: s({
    id: 'toilet',
    act: 'enter',
    at: 0.49,
    art: 'door',
    time: 'dawn',
    duas: ['enter_toilet', 'leave_toilet'],
    title: { en: 'The washroom', bn: 'শৌচাগার', ar: 'الخلاء' },
    text: {
      en: 'Even the smallest moments have a Sunnah: seek refuge going in, and ask forgiveness coming out. (Scholars also advise stepping in with the left foot and out with the right.)',
      bn: 'ছোট ছোট মুহূর্তেরও সুন্নাহ আছে: প্রবেশের সময় আশ্রয় চান, বের হয়ে ক্ষমা চান। (আলেমরা বাম পা দিয়ে প্রবেশ ও ডান পা দিয়ে বের হওয়ার পরামর্শও দেন।)',
      ar: 'حتى أصغر اللحظات لها سنّة: استعذ عند الدخول، واستغفر عند الخروج. (ويستحب العلماء تقديم اليسرى دخولًا واليمنى خروجًا.)',
    },
  }),
  wudu: s({
    id: 'wudu',
    act: 'wash',
    at: 0.38,
    art: 'water',
    time: 'dawn',
    duas: ['after_wudu'],
    title: { en: 'Wudu', bn: 'অযু', ar: 'الوضوء' },
    text: {
      en: 'Cool water on your hands, face and feet. With every drop, small sins fall away. Finish with the testimony — the gates of Jannah open for it.',
      bn: 'হাত, মুখ ও পায়ে শীতল পানি। প্রতিটি ফোঁটার সাথে ছোট গুনাহগুলো ঝরে যায়। শেষে সাক্ষ্য দিন — এর জন্য জান্নাতের দরজাগুলো খুলে যায়।',
      ar: 'ماء بارد على يديك ووجهك وقدميك. مع كل قطرة تتساقط الخطايا. اختم بالشهادة — تُفتح لها أبواب الجنة.',
    },
  }),
  dress: s({
    id: 'dress',
    act: 'dress',
    at: 0.28,
    art: 'clothes',
    time: 'morning',
    duas: ['wear_clothes'],
    title: { en: 'Getting dressed', bn: 'পোশাক পরা', ar: 'لبس الثياب' },
    text: {
      en: 'Clean clothes, ready for the day. You did not weave the cloth or grow the cotton — it was provided. Say so.',
      bn: 'পরিষ্কার পোশাক, দিনের জন্য প্রস্তুত। কাপড় আপনি বোনেননি, তুলাও ফলাননি — এটি দান করা হয়েছে। সেটাই স্বীকার করুন।',
      ar: 'ثياب نظيفة، مستعدًا ليومك. لم تنسج القماش ولم تزرع القطن — بل رُزقته. فاحمد الله.',
    },
  }),
  mirror: s({
    id: 'mirror',
    act: 'walk',
    at: 0.3,
    art: 'mirror',
    time: 'morning',
    duas: ['mirror'],
    title: { en: 'At the mirror', bn: 'আয়নার সামনে', ar: 'أمام المرآة' },
    text: {
      en: 'A quick look before you go. Ask for more than a good appearance — ask for good character, the heaviest thing on the Scale.',
      bn: 'বের হওয়ার আগে এক নজর। শুধু সুন্দর চেহারা নয় — সুন্দর চরিত্র চান, যা মীযানে সবচেয়ে ভারী।',
      ar: 'نظرة سريعة قبل الخروج. اسأل أكثر من حسن المظهر — اسأل حسن الخلق، أثقل ما في الميزان.',
    },
  }),
  leave: s({
    id: 'leave',
    act: 'walk',
    at: 0.5,
    art: 'street',
    time: 'morning',
    duas: ['leave_home'],
    title: { en: 'Leaving home', bn: 'ঘর থেকে বের হওয়া', ar: 'الخروج من المنزل' },
    text: {
      en: 'The street is waking up too. Whoever says this dua is told: you are guided, sufficed and protected — and the devil turns away.',
      bn: 'রাস্তাও জেগে উঠছে। যে এই দোয়া পড়ে, তাকে বলা হয়: তুমি হিদায়াতপ্রাপ্ত, তোমার জন্য যথেষ্ট এবং তুমি সুরক্ষিত — আর শয়তান সরে যায়।',
      ar: 'الشارع يستيقظ أيضًا. من قال هذا الدعاء قيل له: هُديت وكُفيت ووُقيت، وتنحّى عنه الشيطان.',
    },
  }),
  ride: s({
    id: 'ride',
    act: 'board',
    at: 0.2,
    art: 'bus',
    time: 'morning',
    duas: ['ride_vehicle'],
    title: { en: 'On the way', bn: 'পথে', ar: 'في الطريق' },
    text: {
      en: 'A bus, a rickshaw, a car — machines far stronger than you, made to carry you. Remember who made them subservient.',
      bn: 'বাস, রিকশা, গাড়ি — আপনার চেয়ে বহু শক্তিশালী যন্ত্র, আপনাকে বহন করার জন্য তৈরি। স্মরণ করুন কে এদের বশীভূত করেছেন।',
      ar: 'حافلة أو سيارة — آلات أقوى منك بكثير، سُخّرت لتحملك. تذكّر من سخّرها.',
    },
  }),
  market: s({
    id: 'market',
    act: 'walk',
    at: 0.45,
    art: 'market',
    time: 'day',
    duas: ['enter_market'],
    title: { en: 'Through the market', bn: 'বাজারের ভেতর দিয়ে', ar: 'في السوق' },
    text: {
      en: 'Noise, bargaining, distraction — the market is where hearts forget. Remember Allah here; a great reward is reported for it (Tirmidhi 3428 — graded hasan by al-Albani, though at-Tirmidhi called it gharib).',
      bn: 'কোলাহল, দরদাম, অমনোযোগ — বাজারে অন্তর ভুলে যায়। এখানে আল্লাহকে স্মরণ করুন; এর জন্য বিশাল সওয়াবের কথা বর্ণিত আছে (তিরমিযী ৩৪২৮ — আলবানী হাসান বলেছেন, তবে তিরমিযী একে গরীব বলেছেন)।',
      ar: 'ضجيج ومساومة وغفلة — السوق موضع نسيان القلوب. اذكر الله هنا؛ ورد فيه أجر عظيم (الترمذي ٣٤٢٨، حسّنه الألباني وقال الترمذي: غريب).',
    },
  }),
  eat: s({
    id: 'eat',
    act: 'eat',
    at: 0.22,
    art: 'meal',
    time: 'day',
    duas: ['before_eating'],
    title: { en: 'Lunch', bn: 'দুপুরের খাবার', ar: 'الغداء' },
    text: {
      en: 'A plate in front of you. Say Bismillah, eat with your right hand, and from what is nearest to you.',
      bn: 'সামনে খাবারের প্লেট। বিসমিল্লাহ বলুন, ডান হাতে খান, এবং নিজের সামনে থেকে খান।',
      ar: 'طبق أمامك. سمِّ الله، وكل بيمينك، وكل مما يليك.',
    },
  }),
  ate: s({
    id: 'ate',
    act: 'eat',
    at: 0.22,
    art: 'meal',
    time: 'day',
    duas: ['after_eating'],
    title: { en: 'After the meal', bn: 'খাওয়ার পরে', ar: 'بعد الطعام' },
    text: {
      en: 'Full and grateful. This short praise after eating is a reason for past sins to be forgiven.',
      bn: 'তৃপ্ত ও কৃতজ্ঞ। খাওয়ার পর এই ছোট প্রশংসা অতীতের গুনাহ মাফের কারণ।',
      ar: 'شبعان شاكر. هذا الحمد القصير بعد الطعام سبب لمغفرة ما تقدّم من الذنوب.',
    },
  }),
  home: s({
    id: 'home',
    act: 'enter',
    at: 0.5,
    art: 'home',
    time: 'sunset',
    duas: ['enter_home'],
    title: { en: 'Coming home', bn: 'ঘরে ফেরা', ar: 'العودة إلى البيت' },
    text: {
      en: 'The door, the familiar smell of home. Mention Allah as you enter and the devil finds no place to stay. Greet your family with salam.',
      bn: 'দরজা, ঘরের চেনা গন্ধ। প্রবেশের সময় আল্লাহর নাম নিন, শয়তান থাকার জায়গা পাবে না। পরিবারকে সালাম দিন।',
      ar: 'الباب ورائحة البيت المألوفة. اذكر الله عند الدخول فلا يجد الشيطان مبيتًا. وسلّم على أهلك.',
    },
  }),
  sleep: s({
    id: 'sleep',
    act: 'lie',
    at: 0.45,
    art: 'bed',
    time: 'night',
    duas: ['before_sleep'],
    title: { en: 'Before sleep', bn: 'ঘুমানোর আগে', ar: 'قبل النوم' },
    text: {
      en: 'Lie on your right side. Sleep is a small death; waking is a small resurrection. Hand your soul to the One who keeps it.',
      bn: 'ডান কাতে শুয়ে পড়ুন। ঘুম ছোট মৃত্যু; জেগে ওঠা ছোট পুনরুত্থান। আপনার প্রাণ তাঁর কাছে সঁপে দিন, যিনি তা রক্ষা করেন।',
      ar: 'اضطجع على شقك الأيمن. النوم موتة صغرى والاستيقاظ بعث صغير. سلّم روحك لمن يحفظها.',
    },
  }),

  // ───────── Occasion scenes ─────────
  jumuah_morning: s({
    id: 'jumuah_morning',
    act: 'walk',
    at: 0.5,
    art: 'mosque',
    time: 'morning',
    occasion: 'jumuah',
    duas: ['salawat_ibrahimiyyah'],
    title: { en: 'Jumuʿah — the best day', bn: 'জুমা — শ্রেষ্ঠ দিন', ar: 'الجمعة — خير يوم' },
    text: {
      en: 'Today is Friday, the best day the sun rises on. Take a ghusl, wear your best, read Surah al-Kahf, and send abundant blessings on the Prophet ﷺ — they are presented to him.',
      bn: 'আজ জুমার দিন, সূর্য উদিত হওয়া দিনগুলোর মধ্যে শ্রেষ্ঠ। গোসল করুন, সবচেয়ে ভালো পোশাক পরুন, সূরা কাহফ পড়ুন, এবং নবী ﷺ-এর উপর বেশি বেশি দরূদ পাঠ করুন — তা তাঁর কাছে পেশ করা হয়।',
      ar: 'اليوم الجمعة، خير يوم طلعت عليه الشمس. اغتسل والبس أحسن ثيابك واقرأ سورة الكهف وأكثر من الصلاة على النبي ﷺ فإنها معروضة عليه.',
    },
  }),
  jumuah_hour: s({
    id: 'jumuah_hour',
    act: 'walk',
    at: 0.3,
    art: 'lantern',
    time: 'sunset',
    occasion: 'jumuah',
    duas: ['rabbana_atina'],
    title: { en: 'The hour of acceptance', bn: 'কবুলের মুহূর্ত', ar: 'ساعة الإجابة' },
    text: {
      en: 'There is an hour on Friday when no Muslim asks Allah for good except that it is given — many scholars hold it is the last hour before Maghrib. Raise your hands.',
      bn: 'জুমার দিনে এমন একটি মুহূর্ত আছে, যখন কোনো মুসলিম আল্লাহর কাছে কল্যাণ চাইলে তা দেওয়া হয় — অনেক আলেমের মতে তা মাগরিবের আগের শেষ সময়। হাত তুলুন।',
      ar: 'في الجمعة ساعة لا يسأل فيها مسلم الله خيرًا إلا أعطاه — ورجّح كثير من العلماء أنها آخر ساعة قبل المغرب. ارفع يديك.',
    },
  }),
  suhoor: s({
    id: 'suhoor',
    act: 'sit',
    at: 0.2,
    art: 'dates',
    time: 'dawn',
    occasion: 'ramadan',
    duas: ['before_eating'],
    title: { en: 'Suhoor', bn: 'সাহরি', ar: 'السحور' },
    text: {
      en: 'Ramadan. The house is quiet before Fajr. Eat suhoor — the Prophet ﷺ said there is blessing in it — even if only a few dates and water.',
      bn: 'রমজান। ফজরের আগে ঘর নিস্তব্ধ। সাহরি খান — নবী ﷺ বলেছেন এতে বরকত আছে — কয়েকটি খেজুর আর পানি হলেও।',
      ar: 'رمضان. البيت هادئ قبل الفجر. تسحّر — قال النبي ﷺ إن في السحور بركة — ولو بتمرات وماء.',
    },
  }),
  iftar: s({
    id: 'iftar',
    act: 'sit',
    at: 0.2,
    art: 'dates',
    time: 'sunset',
    occasion: 'fast',
    duas: ['iftar'],
    title: { en: 'Iftar', bn: 'ইফতার', ar: 'الإفطار' },
    text: {
      en: 'The adhan of Maghrib. Break your fast quickly, with a date or water. The fasting person has a dua that is not rejected at this moment.',
      bn: 'মাগরিবের আযান। দ্রুত ইফতার করুন, খেজুর বা পানি দিয়ে। এই মুহূর্তে রোজাদারের দোয়া ফিরিয়ে দেওয়া হয় না।',
      ar: 'أذان المغرب. عجّل الفطر بتمرة أو ماء. للصائم عند فطره دعوة لا تُرد.',
    },
  }),
  qadr_night: s({
    id: 'qadr_night',
    act: 'walk',
    at: 0.5,
    art: 'stars',
    time: 'night',
    occasion: 'odd_night',
    duas: ['laylatul_qadr'],
    title: { en: 'An odd night', bn: 'বেজোড় রাত', ar: 'ليلة وتر' },
    text: {
      en: 'Tonight is one of the odd nights of the last ten. Laylat al-Qadr is better than a thousand months. Aisha (ra) asked what to say if she found it — this is what she was taught.',
      bn: 'আজ রাত শেষ দশকের বেজোড় রাতগুলোর একটি। লাইলাতুল কদর হাজার মাসের চেয়ে উত্তম। আয়েশা (রা.) জিজ্ঞেস করেছিলেন তা পেলে কী বলবেন — তাঁকে এটিই শেখানো হয়েছিল।',
      ar: 'الليلة إحدى ليالي الوتر من العشر الأواخر. ليلة القدر خير من ألف شهر. سألت عائشة رضي الله عنها ماذا تقول إن وافقتها — فعُلّمت هذا.',
    },
  }),
  white_fast: s({
    id: 'white_fast',
    act: 'walk',
    at: 0.35,
    art: 'moon',
    time: 'dawn',
    occasion: 'white_days',
    duas: ['before_eating'],
    title: { en: 'The white days', bn: 'আইয়ামে বীয', ar: 'الأيام البيض' },
    text: {
      en: 'The moon is full this week — the 13th, 14th and 15th. Fasting these three days is like fasting the whole month. Take suhoor if you are fasting.',
      bn: 'এ সপ্তাহে পূর্ণিমা — ১৩, ১৪ ও ১৫ তারিখ। এই তিন দিন রোজা রাখা পুরো মাস রোজা রাখার মতো। রোজা রাখলে সাহরি খান।',
      ar: 'القمر بدر هذا الأسبوع — الثالث عشر والرابع عشر والخامس عشر. صيامها كصيام الشهر كله. تسحّر إن كنت صائمًا.',
    },
  }),
  dh_ten: s({
    id: 'dh_ten',
    act: 'walk',
    at: 0.6,
    art: 'mountain',
    time: 'day',
    occasion: 'dhul_hijjah_ten',
    duas: ['takbir_eid'],
    title: { en: 'The best ten days', bn: 'শ্রেষ্ঠ দশ দিন', ar: 'خير عشرة أيام' },
    text: {
      en: 'These are the first ten days of Dhul Hijjah — no good deeds are more beloved to Allah than in these days. Fill them with takbir, tahlil and tahmid, out loud in the streets.',
      bn: 'এগুলো জিলহজ্জের প্রথম দশ দিন — এই দিনগুলোর নেক আমল আল্লাহর কাছে সবচেয়ে প্রিয়। তাকবীর, তাহলীল ও তাহমীদে ভরিয়ে দিন, রাস্তায়ও উচ্চস্বরে।',
      ar: 'هذه عشر ذي الحجة — ما من أيام العمل الصالح فيها أحب إلى الله من هذه الأيام. أكثروا فيها من التكبير والتهليل والتحميد.',
    },
  }),
  arafah: s({
    id: 'arafah',
    act: 'walk',
    at: 0.55,
    art: 'mountain',
    time: 'day',
    occasion: 'arafah',
    duas: ['arafah'],
    title: { en: 'The Day of Arafah', bn: 'আরাফার দিন', ar: 'يوم عرفة' },
    text: {
      en: 'Millions of pilgrims stand on the plain of Arafah today. Fasting it expiates two years of sins. The best dua is the dua of this day.',
      bn: 'আজ লক্ষ লক্ষ হাজী আরাফার ময়দানে দাঁড়িয়ে। এই দিনের রোজা দুই বছরের গুনাহের কাফফারা। সর্বোত্তম দোয়া এই দিনের দোয়া।',
      ar: 'يقف ملايين الحجاج اليوم على صعيد عرفات. صيامه يكفّر سنتين. وخير الدعاء دعاء يوم عرفة.',
    },
  }),
  eid_morning: s({
    id: 'eid_morning',
    act: 'walk',
    at: 0.5,
    art: 'mosque',
    time: 'morning',
    occasion: 'eid',
    duas: ['takbir_eid'],
    title: { en: 'Eid morning', bn: 'ঈদের সকাল', ar: 'صباح العيد' },
    text: {
      en: 'Eid Mubarak! Wear your best, walk to the prayer ground saying the takbir, and return by a different road.',
      bn: 'ঈদ মুবারক! সবচেয়ে ভালো পোশাক পরুন, তাকবীর বলতে বলতে ঈদগাহে হেঁটে যান, আর ভিন্ন পথে ফিরে আসুন।',
      ar: 'عيد مبارك! البس أحسن ثيابك، وامشِ إلى المصلى مكبّرًا، وارجع من طريق آخر.',
    },
  }),
  eid_visit: s({
    id: 'eid_visit',
    act: 'walk',
    at: 0.25,
    art: 'gift',
    time: 'day',
    occasion: 'eid',
    duas: ['eid_greeting'],
    title: { en: 'Visiting family', bn: 'আত্মীয়দের বাড়ি', ar: 'زيارة الأهل' },
    text: {
      en: 'Hugs, sweets, children in new clothes. The Companions greeted each other on Eid with these words.',
      bn: 'কোলাকুলি, মিষ্টি, নতুন জামায় শিশুরা। সাহাবীরা ঈদে এই কথা বলে একে অপরকে শুভেচ্ছা জানাতেন।',
      ar: 'عناق وحلوى وأطفال بثياب جديدة. كان الصحابة يتهادون التهنئة يوم العيد بهذه الكلمات.',
    },
  }),
  ashura: s({
    id: 'ashura',
    act: 'walk',
    at: 0.5,
    art: 'sea',
    time: 'morning',
    occasion: 'ashura',
    duas: ['musa_dua'],
    title: { en: 'Ashura', bn: 'আশুরা', ar: 'عاشوراء' },
    text: {
      en: 'On this day Allah split the sea for Musa (as) and saved him. The Prophet ﷺ fasted it and hoped it expiates the year before — fast the 9th and 10th.',
      bn: 'এই দিনে আল্লাহ মূসা (আ.)-এর জন্য সাগর বিভক্ত করে তাঁকে রক্ষা করেছিলেন। নবী ﷺ এ দিন রোজা রেখেছেন এবং আশা করেছেন এটি আগের বছরের গুনাহ মিটিয়ে দেয় — ৯ ও ১০ তারিখ রোজা রাখুন।',
      ar: 'في هذا اليوم فلق الله البحر لموسى عليه السلام ونجّاه. صامه النبي ﷺ واحتسب أن يكفّر السنة التي قبله — صم التاسع والعاشر.',
    },
  }),
  crescent: s({
    id: 'crescent',
    act: 'walk',
    at: 0.4,
    art: 'crescent',
    time: 'sunset',
    occasion: 'new_month',
    duas: ['new_moon'],
    title: { en: 'A new month', bn: 'নতুন মাস', ar: 'شهر جديد' },
    text: {
      en: 'A thin crescent hangs low in the west after sunset — a new Hijri month has begun. The Prophet ﷺ greeted it with this dua.',
      bn: 'সূর্যাস্তের পর পশ্চিম আকাশে সরু এক বাঁকা চাঁদ — নতুন হিজরি মাস শুরু হলো। নবী ﷺ এই দোয়া দিয়ে তাকে স্বাগত জানাতেন।',
      ar: 'هلال رقيق منخفض في الغرب بعد الغروب — بدأ شهر هجري جديد. كان النبي ﷺ يستقبله بهذا الدعاء.',
    },
  }),
  // ───────── Branching day: what you chose ─────────
  work: s({
    id: 'work',
    act: 'type',
    at: 0.3,
    art: 'office',
    time: 'morning',
    duas: ['work_rizq'],
    title: { en: 'At work', bn: 'কর্মস্থলে', ar: 'في العمل' },
    text: {
      en: 'Your desk, your tools, your tasks. Work done honestly is worship. Ask for knowledge that benefits, provision that is pure, and deeds that are accepted.',
      bn: 'আপনার ডেস্ক, আপনার কাজ। সততার সাথে করা কাজও ইবাদত। উপকারী জ্ঞান, পবিত্র রিজিক আর কবুল আমল চেয়ে নিন।',
      ar: 'مكتبك وأدواتك ومهامك. العمل بأمانة عبادة. اسأل علمًا نافعًا ورزقًا طيبًا وعملًا متقبلًا.',
    },
  }),
  school: s({
    id: 'school',
    act: 'type',
    at: 0.3,
    art: 'school',
    time: 'morning',
    duas: ['rabbi_zidni'],
    title: { en: 'In class', bn: 'ক্লাসে', ar: 'في الفصل' },
    text: {
      en: 'Books open, the lesson begins. The Prophet ﷺ was told to ask for an increase in only one thing: knowledge.',
      bn: 'বই খোলা, পাঠ শুরু হলো। নবী ﷺ-কে কেবল একটি জিনিসের বৃদ্ধি চাইতে বলা হয়েছিল: জ্ঞান।',
      ar: 'الكتب مفتوحة والدرس يبدأ. أُمر النبي ﷺ أن يسأل الزيادة من شيء واحد: العلم.',
    },
  }),
  help_home: s({
    id: 'help_home',
    act: 'walk',
    at: 0.32,
    art: 'family',
    time: 'morning',
    duas: ['family_dua'],
    title: { en: 'Helping at home', bn: 'ঘরের কাজে সাহায্য', ar: 'في خدمة الأهل' },
    text: {
      en: 'The Prophet ﷺ used to help his family at home. Sweep, carry, smile — and pray that your family be the coolness of your eyes.',
      bn: 'নবী ﷺ ঘরে পরিবারের কাজে সাহায্য করতেন। ঝাড়ু দিন, বোঝা বইুন, হাসুন — আর দোয়া করুন পরিবার যেন হয় চোখের শীতলতা।',
      ar: 'كان النبي ﷺ في مهنة أهله. اكنس واحمل وابتسم — وادعُ أن يكون أهلك قرة عين.',
    },
  }),
  masjid: s({
    id: 'masjid',
    act: 'walk',
    at: 0.36,
    art: 'masjid_in',
    time: 'day',
    duas: ['enter_masjid', 'leave_masjid'],
    title: { en: 'Dhuhr at the masjid', bn: 'মসজিদে যোহর', ar: 'الظهر في المسجد' },
    text: {
      en: 'Right foot first through the door, asking for His mercy. After the prayer, left foot out, asking for His bounty.',
      bn: 'ডান পা দিয়ে দরজা পেরোন, তাঁর রহমত চেয়ে। নামাজ শেষে বাম পা দিয়ে বের হন, তাঁর অনুগ্রহ চেয়ে।',
      ar: 'قدّم رجلك اليمنى سائلًا رحمته، وبعد الصلاة اخرج باليسرى سائلًا فضله.',
    },
  }),
  visit_sick: s({
    id: 'visit_sick',
    act: 'sit',
    at: 0.26,
    art: 'sickbed',
    time: 'day',
    duas: ['visit_sick'],
    title: { en: 'Visiting a sick friend', bn: 'অসুস্থ বন্ধুকে দেখতে', ar: 'عيادة صديق مريض' },
    text: {
      en: 'Your friend is pale but smiles when you walk in. Sit close, and say what the Prophet ﷺ used to say to the sick.',
      bn: 'বন্ধু ফ্যাকাশে, তবু আপনাকে দেখে হাসলেন। কাছে বসুন, আর বলুন যা নবী ﷺ অসুস্থদের বলতেন।',
      ar: 'صديقك شاحب لكنه يبتسم حين تدخل. اجلس قريبًا وقل ما كان النبي ﷺ يقوله للمريض.',
    },
  }),
  park: s({
    id: 'park',
    act: 'walk',
    at: 0.5,
    art: 'park',
    time: 'day',
    fx: 'rain',
    duas: ['rain'],
    title: { en: 'Rain in the park', bn: 'পার্কে বৃষ্টি', ar: 'مطر في الحديقة' },
    text: {
      en: 'The clouds open. Children run for cover, the grass darkens, the air smells new. Rain is a mercy — ask that it be a beneficial one.',
      bn: 'মেঘ ভেঙে বৃষ্টি নামল। শিশুরা দৌড়ে আশ্রয় খোঁজে, ঘাস গাঢ় হয়, বাতাসে নতুন গন্ধ। বৃষ্টি রহমত — চান যেন তা উপকারী হয়।',
      ar: 'انفتحت الغيوم. يركض الأطفال، ويغمق العشب، وللهواء رائحة جديدة. المطر رحمة — فاسأل أن يكون نافعًا.',
    },
  }),
  friends: s({
    id: 'friends',
    act: 'sit',
    at: 0.24,
    art: 'friends',
    time: 'day',
    duas: ['sneeze'],
    title: { en: 'With friends', bn: 'বন্ধুদের সাথে', ar: 'مع الأصدقاء' },
    text: {
      en: 'Tea, laughter, an old story. A friend sneezes and praises Allah — and the reply becomes a small gift of dua between you.',
      bn: 'চা, হাসি, পুরোনো গল্প। এক বন্ধু হাঁচি দিয়ে আলহামদুলিল্লাহ বললেন — আর উত্তরটি হয়ে উঠল দোয়ার এক ছোট উপহার।',
      ar: 'شاي وضحك وحكاية قديمة. يعطس صديق فيحمد الله — فيصير الرد هدية دعاء بينكما.',
    },
  }),
  relatives: s({
    id: 'relatives',
    act: 'enter',
    at: 0.48,
    art: 'relatives',
    time: 'night',
    duas: ['guest_dua'],
    title: { en: 'Visiting relatives', bn: 'আত্মীয়ের বাড়িতে', ar: 'زيارة الأقارب' },
    text: {
      en: 'Lights in the window, food on the table, an aunt insisting you take more. Before you leave, pray for the household that fed you.',
      bn: 'জানালায় আলো, টেবিলে খাবার, খালা জোর করছেন আরও নিতে। বিদায়ের আগে যাঁরা খাওয়ালেন তাঁদের জন্য দোয়া করুন।',
      ar: 'أضواء في النافذة وطعام على المائدة وعمّة تُلحّ عليك أن تأكل المزيد. قبل أن تغادر، ادعُ لأهل البيت الذي أطعمك.',
    },
  }),
  evening_walk: s({
    id: 'evening_walk',
    act: 'walk',
    at: 0.55,
    art: 'evening',
    time: 'sunset',
    duas: ['evening'],
    title: { en: 'Evening remembrance', bn: 'সন্ধ্যার যিকির', ar: 'أذكار المساء' },
    text: {
      en: 'The day’s work is behind you. Walk slowly and hand your evening to the One who brings every night.',
      bn: 'দিনের কাজ শেষ। ধীরে হাঁটুন, আর সন্ধ্যাটা তাঁর কাছে সঁপে দিন যিনি প্রতিটি রাত আনেন।',
      ar: 'انقضى عمل النهار. امشِ على مهل وسلّم مساءك لمن يأتي بكل ليلة.',
    },
  }),
  journey: s({
    id: 'journey',
    act: 'board',
    at: 0.2,
    art: 'bus',
    time: 'morning',
    duas: ['ride_vehicle'],
    title: { en: 'Setting out on a journey', bn: 'সফরে রওনা', ar: 'الخروج إلى السفر' },
    text: {
      en: 'A bag on your shoulder, a long road ahead. Before the wheels turn, remember who made this ride carry you — and that every road ends with a return to Him.',
      bn: 'কাঁধে ব্যাগ, সামনে লম্বা পথ। চাকা ঘোরার আগে মনে করুন কে এই বাহনকে আপনার বশ করে দিলেন — আর প্রতিটি পথ শেষে তাঁর কাছেই ফেরা।',
      ar: 'حقيبة على كتفك وطريق طويل أمامك. قبل أن تدور العجلات تذكّر من سخّر لك هذه المركبة، وأن كل طريق ينتهي بالرجوع إليه.',
    },
  }),
  arrive: s({
    id: 'arrive',
    act: 'walk',
    at: 0.55,
    art: 'mountain',
    time: 'day',
    duas: ['new_place'],
    title: { en: 'Arriving somewhere new', bn: 'নতুন জায়গায় পৌঁছানো', ar: 'الوصول إلى مكان جديد' },
    text: {
      en: 'New hills, new air, people you do not know. Before you unpack, put yourself under Allah’s perfect words — nothing there will harm you until you leave.',
      bn: 'নতুন পাহাড়, নতুন বাতাস, অচেনা মানুষ। ব্যাগ খোলার আগে নিজেকে আল্লাহর পরিপূর্ণ কালিমার আশ্রয়ে দিন — সেখান থেকে চলে যাওয়া পর্যন্ত কিছুই ক্ষতি করবে না।',
      ar: 'تلال جديدة وهواء جديد وناس لا تعرفهم. قبل أن تفرغ متاعك احتمِ بكلمات الله التامات، فلن يضرك شيء حتى ترحل.',
    },
  }),
  windstorm: s({
    id: 'windstorm',
    act: 'walk',
    at: 0.45,
    art: 'street',
    time: 'day',
    fx: 'storm',
    duas: ['wind_storm'],
    title: { en: 'A sudden storm', bn: 'হঠাৎ ঝড়', ar: 'عاصفة مفاجئة' },
    text: {
      en: 'The sky darkens, dust lifts from the road, the trees bend. The Prophet ﷺ would grow serious at a wind like this — and ask Allah for its good, not its harm.',
      bn: 'আকাশ কালো হয়ে আসে, রাস্তা থেকে ধুলো ওড়ে, গাছ নুয়ে পড়ে। এমন বাতাসে নবী ﷺ গম্ভীর হয়ে যেতেন — আর আল্লাহর কাছে এর কল্যাণ চাইতেন, অনিষ্ট নয়।',
      ar: 'تظلم السماء ويتطاير الغبار وتنحني الأشجار. كان النبي ﷺ يتغير وجهه عند الريح، ويسأل الله خيرها ويستعيذ من شرها.',
    },
  }),
  shelter: s({
    id: 'shelter',
    act: 'enter',
    at: 0.5,
    art: 'home',
    time: 'sunset',
    fx: 'rain',
    duas: ['rain'],
    title: { en: 'Rain after the wind', bn: 'ঝড়ের পর বৃষ্টি', ar: 'المطر بعد الريح' },
    text: {
      en: 'The wind passes and soft rain begins. You step inside, safe, and pray that it is a rain of benefit.',
      bn: 'বাতাস থেমে নরম বৃষ্টি শুরু হয়। আপনি নিরাপদে ঘরে ঢোকেন, আর দোয়া করেন এ যেন উপকারী বৃষ্টি হয়।',
      ar: 'تهدأ الريح ويبدأ مطر لطيف. تدخل بيتك آمنًا وتدعو أن يكون صيّبًا نافعًا.',
    },
  }),
  protect_evening: s({
    id: 'protect_evening',
    act: 'walk',
    at: 0.4,
    art: 'lantern',
    time: 'sunset',
    duas: ['bismillah_protect'],
    title: { en: 'Sealing the evening', bn: 'সন্ধ্যার সুরক্ষা', ar: 'حصن المساء' },
    text: {
      en: 'Lamps come on one by one. One short sentence, said slowly three times, and the night is guarded: nothing in the earth or the sky can harm with His name.',
      bn: 'একে একে বাতি জ্বলে ওঠে। একটি ছোট বাক্য, ধীরে তিনবার, আর রাতটা সুরক্ষিত: তাঁর নামের সাথে আসমান-জমিনের কিছুই ক্ষতি করতে পারে না।',
      ar: 'تُضاء المصابيح واحدًا تلو الآخر. ثلاث مرات بتأنٍّ، فيُحرس الليل: لا يضر مع اسمه شيء في الأرض ولا في السماء.',
    },
  }),
  // ───────── moments from the player's own day (the evening check-in) ─────────
  sick_self: s({
    id: 'sick_self',
    act: 'lie',
    at: 0.45,
    art: 'bed',
    time: 'day',
    duas: ['pain', 'shifa'],
    title: { en: 'A day of illness', bn: 'অসুস্থতার দিন', ar: 'يوم مرض' },
    text: {
      en: 'Yesterday your body was tired and in pain. Put your hand where it hurts and say what the Prophet ﷺ taught. Every ache of a believer wipes away sins.',
      bn: 'গতকাল শরীর ক্লান্ত ছিল, ব্যথা ছিল। যেখানে ব্যথা সেখানে হাত রাখুন আর নবী ﷺ যা শিখিয়েছেন তা বলুন। মুমিনের প্রতিটি কষ্টে গুনাহ ঝরে যায়।',
      ar: 'كان جسدك بالأمس متعبًا متألمًا. ضع يدك حيث الألم وقل ما علّمه النبي ﷺ. ما يصيب المؤمن من وجع إلا كفّر الله به من خطاياه.',
    },
  }),
  anxious_night: s({
    id: 'anxious_night',
    act: 'sit',
    at: 0.4,
    art: 'moon',
    time: 'night',
    duas: ['anxiety', 'yunus'],
    title: { en: 'A heavy heart', bn: 'ভারী মন', ar: 'قلب مثقل' },
    text: {
      en: 'Yesterday worry sat on your chest. Sit quietly under the night sky and hand it over: the Prophet ﷺ sought refuge from worry and grief, and Yunus called from the dark and was answered.',
      bn: 'গতকাল দুশ্চিন্তা বুকে চেপে ছিল। রাতের আকাশের নিচে শান্ত হয়ে বসুন, ভারটা আল্লাহর কাছে দিন: নবী ﷺ দুশ্চিন্তা ও দুঃখ থেকে আশ্রয় চাইতেন, আর ইউনুস (আ.) অন্ধকার থেকে ডেকেছিলেন, সাড়া পেয়েছিলেন।',
      ar: 'جثم الهمّ على صدرك بالأمس. اجلس بهدوء تحت سماء الليل وسلّمه لله: كان النبي ﷺ يستعيذ من الهم والحزن، ونادى يونس في الظلمات فاستُجيب له.',
    },
  }),
  guests_home: s({
    id: 'guests_home',
    act: 'walk',
    at: 0.36,
    art: 'home',
    time: 'sunset',
    duas: ['salam', 'jazak'],
    title: { en: 'Guests at the door', bn: 'দরজায় মেহমান', ar: 'ضيوف على الباب' },
    text: {
      en: 'Yesterday guests came to your home. Greet them with the full salam, honour them as the Prophet ﷺ taught, and thank those who brought gifts with a dua.',
      bn: 'গতকাল আপনার ঘরে মেহমান এসেছিলেন। পূর্ণ সালাম দিয়ে স্বাগত জানান, নবী ﷺ যেমন শিখিয়েছেন তেমন সম্মান করুন, আর যাঁরা উপহার এনেছেন তাঁদের দোয়া দিয়ে ধন্যবাদ জানান।',
      ar: 'جاءك ضيوف بالأمس. استقبلهم بالسلام كاملًا، وأكرمهم كما علّم النبي ﷺ، واشكر من أهدى إليك بالدعاء.',
    },
  }),
  // ───────── more of the day: more choices, and a routine's workday ─────────
  study_home: s({
    id: 'study_home',
    act: 'type',
    at: 0.3,
    art: 'school',
    time: 'morning',
    duas: ['rabbi_zidni', 'sharh_sadr'],
    title: { en: 'Studying at home', bn: 'বাড়িতে পড়াশোনা', ar: 'المذاكرة في البيت' },
    text: {
      en: 'Books open, phone face down. Ask the One who teaches for knowledge that stays — and an open heart to carry it.',
      bn: 'বই খোলা, ফোন উল্টে রাখা। যিনি শেখান, তাঁর কাছে স্থায়ী জ্ঞান চান — আর তা ধারণ করার মতো প্রশস্ত হৃদয়।',
      ar: 'الكتب مفتوحة والهاتف مقلوب. اسأل المعلّم سبحانه علمًا يبقى، وصدرًا منشرحًا يحمله.',
    },
  }),
  nap: s({
    id: 'nap',
    act: 'lie',
    at: 0.45,
    art: 'bed',
    time: 'day',
    duas: ['before_sleep'],
    title: { en: 'A midday rest', bn: 'দুপুরের বিশ্রাম', ar: 'القيلولة' },
    text: {
      en: 'A short rest at midday gives strength for the rest of the day. Lie down on your right side, with the name of Allah.',
      bn: 'দুপুরে অল্প বিশ্রাম দিনের বাকি সময়ের জন্য শক্তি দেয়। আল্লাহর নামে ডান কাতে শুয়ে পড়ুন।',
      ar: 'راحة قصيرة في الظهيرة تعين على بقية اليوم. اضطجع على شقك الأيمن باسم الله.',
    },
  }),
  call_parents: s({
    id: 'call_parents',
    act: 'sit',
    at: 0.3,
    art: 'family',
    time: 'day',
    duas: ['parents'],
    title: { en: 'A call to your parents', bn: 'মা-বাবাকে ফোন', ar: 'اتصال بالوالدين' },
    text: {
      en: 'Five minutes, and their whole day is lighter. Ask how they are, listen properly — and after the call, make dua for them.',
      bn: 'পাঁচ মিনিট, আর তাঁদের পুরো দিনটা হালকা হয়ে যায়। কেমন আছেন জিজ্ঞেস করুন, মন দিয়ে শুনুন — আর ফোন রেখে তাঁদের জন্য দোয়া করুন।',
      ar: 'خمس دقائق ويخفّ يومهما كله. اسأل عن حالهما واستمع جيدًا — ثم ادعُ لهما بعد المكالمة.',
    },
  }),
  family_time: s({
    id: 'family_time',
    act: 'sit',
    at: 0.3,
    art: 'family',
    time: 'sunset',
    duas: ['family_dua'],
    title: { en: 'An evening with family', bn: 'পরিবারের সাথে সন্ধ্যা', ar: 'مساء مع الأهل' },
    text: {
      en: 'No screens for a while. Tea, stories, a little laughter — the people at home are the first ones owed your best.',
      bn: 'কিছুক্ষণ কোনো স্ক্রিন নয়। চা, গল্প, একটু হাসি — ঘরের মানুষেরাই আপনার সেরাটা পাওয়ার প্রথম হকদার।',
      ar: 'بلا شاشات لبعض الوقت. شاي وحكايات وضحكات — أهل البيت أولى الناس بأحسن ما عندك.',
    },
  }),
  work_end: s({
    id: 'work_end',
    act: 'walk',
    at: 0.5,
    art: 'office',
    time: 'sunset',
    duas: ['kaffarah'],
    title: { en: 'The workday ends', bn: 'অফিস শেষ', ar: 'انتهاء الدوام' },
    text: {
      en: 'Laptop closed, desk tidied. Whatever was said in today’s meetings, close the sitting with these words before you leave.',
      bn: 'ল্যাপটপ বন্ধ, ডেস্ক গোছানো। আজকের মিটিংয়ে যা-ই বলা হোক, বের হওয়ার আগে এই কথাগুলো দিয়ে বৈঠক শেষ করুন।',
      ar: 'أُغلق الحاسوب ورُتّب المكتب. مهما قيل في اجتماعات اليوم، اختم المجلس بهذه الكلمات قبل أن تخرج.',
    },
  }),
  school_end: s({
    id: 'school_end',
    act: 'walk',
    at: 0.5,
    art: 'school',
    time: 'day',
    duas: ['kaffarah'],
    title: { en: 'Classes are over', bn: 'ক্লাস শেষ', ar: 'انتهت الدروس' },
    text: {
      en: 'The bell rings and the bags are packed. Close the day’s sitting with these words, then head out.',
      bn: 'ঘণ্টা বাজল, ব্যাগ গোছানো হলো। এই কথাগুলো দিয়ে আজকের বৈঠক শেষ করুন, তারপর বেরিয়ে পড়ুন।',
      ar: 'دقّ الجرس وجُمعت الحقائب. اختم مجلس اليوم بهذه الكلمات ثم انطلق.',
    },
  }),
};

// the prayer moments
Object.assign(SCENES, SALAH_SCENES);

// the thirty day events are scenes too
for (const { slot: _slot, ...ev } of DAY_EVENTS) SCENES[ev.id] = ev;

/** The shape of a day. Entries starting with '?' are choices (see choices.ts). */
export const DAY_TEMPLATE = ['wake', 'toilet', 'wudu', '?pray_fajr', 'dress', 'mirror', '?morning', '?midday', '?afternoon', 'home', '?evening', 'sleep'];
