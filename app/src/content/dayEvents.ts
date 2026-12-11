import type { Scene } from './scenes';

/**
 * Thirty day events, one for each day of the Hijri month, so no two days of a month tell
 * the same story. Each lands at its natural point in the day (`slot`).
 */
export type Slot = 'morning' | 'midday' | 'afternoon' | 'night';
type DayEvent = Scene & { slot: Slot };

const e = (x: DayEvent) => x;

export const DAY_EVENTS: DayEvent[] = [
  e({
    id: 'ev_salam', slot: 'morning', act: 'walk', at: 0.5, art: 'street', time: 'morning', duas: ['salam'],
    title: { en: 'A greeting', bn: 'একটি সালাম', ar: 'تحية' },
    text: {
      en: 'An old man you have never met waits at the corner. Greet him first — the one who begins with salam is closest to Allah.',
      bn: 'মোড়ে এক অচেনা বৃদ্ধ দাঁড়িয়ে। আপনিই আগে সালাম দিন — যে আগে সালাম দেয় সে আল্লাহর সবচেয়ে নিকটবর্তী।',
      ar: 'شيخ لم تلقه من قبل ينتظر عند الناصية. ابدأه بالسلام — فأولى الناس بالله من بدأهم بالسلام.',
    },
  }),
  e({
    id: 'ev_jazak', slot: 'midday', act: 'walk', at: 0.45, art: 'street', time: 'day', duas: ['jazak'],
    title: { en: 'A helping hand', bn: 'সাহায্যের হাত', ar: 'يد العون' },
    text: {
      en: 'Your bags split on the pavement and a stranger kneels to help gather everything. Thank them the way the Prophet ﷺ taught — it is the fullest thanks.',
      bn: 'ফুটপাতে ব্যাগ ছিঁড়ে গেল, এক অচেনা লোক বসে সব কুড়িয়ে দিলেন। নবী ﷺ-এর শেখানো ভাষায় ধন্যবাদ দিন — এটাই পূর্ণ কৃতজ্ঞতা।',
      ar: 'تمزّق كيسك على الرصيف فجثا غريب يجمع معك ما سقط. اشكره كما علّم النبي ﷺ — فهو أبلغ الثناء.',
    },
  }),
  e({
    id: 'ev_wind', slot: 'afternoon', act: 'walk', at: 0.45, art: 'park', time: 'day', fx: 'wind', duas: ['wind'],
    title: { en: 'A strong wind', bn: 'প্রবল বাতাস', ar: 'ريح شديدة' },
    text: {
      en: 'The trees bend, leaves race past and the sky turns grey. The wind is from the mercy of Allah — it brings both. Ask for its good.',
      bn: 'গাছ নুয়ে পড়ছে, পাতা উড়ে যাচ্ছে, আকাশ ধূসর। বাতাস আল্লাহর রহমত থেকে — এতে দুটোই আসে। এর কল্যাণ চান।',
      ar: 'تنحني الأشجار وتتطاير الأوراق ويغبرّ الأفق. الريح من روح الله، تأتي بالرحمة وبالعذاب — فاسأل خيرها.',
    },
  }),
  e({
    id: 'ev_good_news', slot: 'night', act: 'walk', at: 0.4, art: 'family', time: 'night', duas: ['good_news'],
    title: { en: 'Good news', bn: 'সুসংবাদ', ar: 'بشرى' },
    text: {
      en: 'Your phone lights up: the result you were waiting for, and it is good. Before you tell anyone, tell Him.',
      bn: 'ফোনটা জ্বলে উঠল: যে খবরের অপেক্ষায় ছিলেন, ভালো খবর। কাউকে বলার আগে তাঁকে বলুন।',
      ar: 'يضيء هاتفك: النتيجة التي انتظرتها، وهي خير. قبل أن تخبر أحدًا، احمده.',
    },
  }),
  e({
    id: 'ev_first_fruit', slot: 'midday', act: 'walk', at: 0.42, art: 'market', time: 'day', duas: ['first_fruit'],
    title: { en: 'The first fruit', bn: 'মৌসুমের প্রথম ফল', ar: 'باكورة الثمر' },
    text: {
      en: 'The first mangoes of the season are piled high at the stall. When people brought the first fruit to the Prophet ﷺ, he asked for blessing in it.',
      bn: 'দোকানে মৌসুমের প্রথম আম স্তূপ করে রাখা। মানুষ নবী ﷺ-এর কাছে প্রথম ফল আনলে তিনি তাতে বরকতের দোয়া করতেন।',
      ar: 'أولى ثمار الموسم مكدّسة عند البائع. كان الناس إذا رأوا أول الثمر جاؤوا به النبيَّ ﷺ فدعا فيه بالبركة.',
    },
  }),
  e({
    id: 'ev_farewell', slot: 'morning', act: 'walk', at: 0.3, art: 'bus', time: 'morning', duas: ['traveller_farewell'],
    title: { en: 'A friend travels', bn: 'বন্ধুর সফর', ar: 'صديق يسافر' },
    text: {
      en: 'Your friend is leaving for a long journey. Hold his hand at the bus door and leave him in the safest keeping there is.',
      bn: 'আপনার বন্ধু দীর্ঘ সফরে যাচ্ছেন। বাসের দরজায় তার হাত ধরে তাকে সবচেয়ে নিরাপদ হেফাজতে সোপর্দ করুন।',
      ar: 'صديقك راحل في سفر طويل. أمسك يده عند باب الحافلة واستودعه أحفظ الحافظين.',
    },
  }),
  e({
    id: 'ev_laugh', slot: 'afternoon', act: 'sit', at: 0.24, art: 'friends', time: 'day', duas: ['adhak'],
    title: { en: 'Laughter', bn: 'হাসি', ar: 'ضحكة' },
    text: {
      en: 'Your friend laughs until his eyes water at an old memory. Umar once said these words to the Prophet ﷺ when he saw him smiling.',
      bn: 'পুরোনো স্মৃতিতে বন্ধু হাসতে হাসতে চোখে পানি এনে ফেললেন। উমর (রা.) নবী ﷺ-কে হাসতে দেখে এই কথা বলেছিলেন।',
      ar: 'يضحك صديقك من ذكرى قديمة حتى تدمع عيناه. قالها عمر للنبي ﷺ حين رآه يضحك.',
    },
  }),
  e({
    id: 'ev_hard_task', slot: 'morning', act: 'sit', at: 0.3, art: 'office', time: 'morning', duas: ['hard_task'],
    title: { en: 'A hard task', bn: 'কঠিন কাজ', ar: 'مهمة صعبة' },
    text: {
      en: 'Today’s work looks impossible — too much, too complicated. Before you begin, remember who makes things easy.',
      bn: 'আজকের কাজ অসম্ভব মনে হচ্ছে — অনেক বেশি, অনেক জটিল। শুরু করার আগে মনে করুন, কে সহজ করে দেন।',
      ar: 'عمل اليوم يبدو مستحيلًا — كثير ومعقّد. قبل أن تبدأ، تذكّر من ييسّر العسير.',
    },
  }),
  e({
    id: 'ev_thunder', slot: 'afternoon', act: 'walk', at: 0.5, art: 'park', time: 'day', fx: 'storm', duas: ['thunder'],
    title: { en: 'Thunder', bn: 'বজ্রধ্বনি', ar: 'الرعد' },
    text: {
      en: 'A crack of thunder rolls across the sky. Abdullah ibn az-Zubayr would stop talking when he heard it, and say this.',
      bn: 'আকাশজুড়ে বজ্রের গর্জন। আবদুল্লাহ ইবনুয যুবাইর (রা.) বজ্রের শব্দ শুনলে কথা থামিয়ে এটি বলতেন।',
      ar: 'يتدحرج الرعد في السماء. كان عبد الله بن الزبير إذا سمعه ترك الحديث وقال هذا.',
    },
  }),
  e({
    id: 'ev_graves', slot: 'afternoon', act: 'walk', at: 0.4, art: 'graveyard', time: 'day', duas: ['graves'],
    title: { en: 'The graveyard', bn: 'কবরস্থান', ar: 'المقبرة' },
    text: {
      en: 'You pass the graveyard where your grandfather rests. Step in for a moment. Visiting graves reminds the heart of the Hereafter.',
      bn: 'যে কবরস্থানে আপনার দাদা শুয়ে আছেন, তার পাশ দিয়ে যাচ্ছেন। এক মুহূর্ত ভেতরে যান। কবর জিয়ারত অন্তরকে আখিরাতের কথা মনে করিয়ে দেয়।',
      ar: 'تمرّ بالمقبرة التي يرقد فيها جدّك. ادخل لحظة؛ فزيارة القبور تذكّر بالآخرة.',
    },
  }),
  e({
    id: 'ev_rooster', slot: 'morning', act: 'walk', at: 0.5, art: 'home', time: 'morning', duas: ['rooster'],
    title: { en: 'The rooster', bn: 'মোরগের ডাক', ar: 'صياح الديك' },
    text: {
      en: 'A rooster crows from a neighbour’s yard. The Prophet ﷺ said: when you hear it, ask Allah of His bounty — it has seen an angel.',
      bn: 'প্রতিবেশীর উঠান থেকে মোরগ ডাকল। নবী ﷺ বলেছেন: মোরগের ডাক শুনলে আল্লাহর অনুগ্রহ চাও — সে ফেরেশতা দেখেছে।',
      ar: 'يصيح ديك في دار الجيران. قال النبي ﷺ: إذا سمعتم صياح الديكة فاسألوا الله من فضله فإنها رأت ملكًا.',
    },
  }),
  e({
    id: 'ev_anger', slot: 'midday', act: 'walk', at: 0.45, art: 'market', time: 'day', duas: ['anger'],
    title: { en: 'Anger rises', bn: 'রাগ উঠছে', ar: 'الغضب' },
    text: {
      en: 'A shopkeeper cheats you and your face burns. The strong one is not the wrestler, but the one who controls himself when angry.',
      bn: 'দোকানদার ঠকাল, মুখ গরম হয়ে উঠল। শক্তিশালী সে নয় যে কুস্তিতে জেতে, বরং সে যে রাগের সময় নিজেকে সামলায়।',
      ar: 'يغشّك بائع فيحمرّ وجهك. ليس الشديد بالصُّرَعة، إنما الشديد الذي يملك نفسه عند الغضب.',
    },
  }),
  e({
    id: 'ev_charity', slot: 'midday', act: 'walk', at: 0.5, art: 'street', time: 'day', duas: ['charity'],
    title: { en: 'A quiet gift', bn: 'নীরব দান', ar: 'صدقة السرّ' },
    text: {
      en: 'A mother with a child sits by the road. Give quietly, so that your left hand hardly knows what your right hand gave — and ask Him to accept it.',
      bn: 'রাস্তার পাশে শিশুকে নিয়ে এক মা বসে আছেন। নীরবে দিন, যেন ডান হাত কী দিল বাম হাত জানতে না পারে — আর তাঁর কাছে কবুলের দোয়া করুন।',
      ar: 'أمّ وطفلها على قارعة الطريق. تصدّق سرًّا حتى لا تعلم شمالك ما أنفقت يمينك — واسأل الله القبول.',
    },
  }),
  e({
    id: 'ev_kaffarah', slot: 'afternoon', act: 'sit', at: 0.24, art: 'friends', time: 'day', duas: ['kaffarah'],
    title: { en: 'Leaving the gathering', bn: 'মজলিস শেষে', ar: 'ختام المجلس' },
    text: {
      en: 'The talk drifted — a joke too far, a word about someone absent. Before you stand up, say the words that wipe a gathering clean.',
      bn: 'আলাপ বেপথে গেল — একটু বেশি ঠাট্টা, অনুপস্থিত কারও সম্পর্কে একটা কথা। ওঠার আগে সেই বাক্য বলুন যা মজলিসকে পরিষ্কার করে দেয়।',
      ar: 'شطّ الحديث — مزاح زائد، وكلمة عن غائب. قبل أن تقوم، قل ما يكفّر المجلس.',
    },
  }),
  e({
    id: 'ev_sayyid', slot: 'night', act: 'walk', at: 0.55, art: 'evening', time: 'sunset', duas: ['sayyid'],
    title: { en: 'The master of forgiveness', bn: 'সাইয়্যিদুল ইস্তিগফার', ar: 'سيد الاستغفار' },
    text: {
      en: 'The day is almost done and you remember its slips. Whoever says this with certainty in the evening and dies that night enters Jannah.',
      bn: 'দিন প্রায় শেষ, মনে পড়ছে দিনের ভুলগুলো। যে দৃঢ় বিশ্বাসে সন্ধ্যায় এটি বলে এবং সে রাতে মারা যায়, সে জান্নাতে প্রবেশ করবে।',
      ar: 'يكاد اليوم ينقضي وتتذكّر زلّاته. من قالها مساءً موقنًا بها فمات من ليلته دخل الجنة.',
    },
  }),
  e({
    id: 'ev_boat', slot: 'afternoon', act: 'board', at: 0.45, art: 'sea', time: 'day', duas: ['boat'],
    title: { en: 'Crossing the river', bn: 'নদী পারাপার', ar: 'عبور النهر' },
    text: {
      en: 'The ferry rocks as you step aboard. Nuh (as) said these words as the Ark set out over the flood.',
      bn: 'পা রাখতেই খেয়া নৌকা দুলে উঠল। প্লাবনের উপর নৌকা ছাড়ার সময় নূহ (আ.) এই কথা বলেছিলেন।',
      ar: 'تتمايل العبّارة حين تخطو إليها. قالها نوح عليه السلام حين جرت السفينة فوق الطوفان.',
    },
  }),
  e({
    id: 'ev_afflicted', slot: 'midday', act: 'walk', at: 0.45, art: 'street', time: 'day', duas: ['seeing_afflicted'],
    title: { en: 'Someone struggling', bn: 'কষ্টে থাকা মানুষ', ar: 'مبتلى' },
    text: {
      en: 'A man on crutches struggles up the steps. Say this quietly, so he does not hear — then go and hold the door.',
      bn: 'ক্রাচে ভর দিয়ে এক লোক কষ্টে সিঁড়ি উঠছেন। নীরবে এটি বলুন যেন তিনি না শোনেন — তারপর গিয়ে দরজাটা ধরুন।',
      ar: 'رجل على عكازين يصعد الدرج بمشقة. قلها سرًّا كي لا يسمع — ثم امسك له الباب.',
    },
  }),
  e({
    id: 'ev_new_clothes', slot: 'morning', act: 'walk', at: 0.28, art: 'clothes', time: 'morning', duas: ['new_clothes'],
    title: { en: 'Something new', bn: 'নতুন পোশাক', ar: 'ثوب جديد' },
    text: {
      en: 'A gift arrives: a new shirt, still folded crisp. The Prophet ﷺ would name a new garment and then praise Allah with these words.',
      bn: 'উপহার এল: নতুন একটা জামা, ভাঁজ এখনো খাস্তা। নবী ﷺ নতুন পোশাকের নাম নিয়ে এই কথায় আল্লাহর প্রশংসা করতেন।',
      ar: 'وصلت هدية: قميص جديد ما زال مطويًا. كان النبي ﷺ إذا استجدّ ثوبًا سمّاه ثم حمد الله بهذا.',
    },
  }),
  e({
    id: 'ev_love', slot: 'midday', act: 'walk', at: 0.4, art: 'mosque', time: 'day', duas: ['love_for_allah'],
    title: { en: 'Brotherhood', bn: 'ভ্রাতৃত্ব', ar: 'الأخوّة' },
    text: {
      en: 'After the prayer a friend squeezes your shoulder: “I love you for the sake of Allah.” This is how you answer.',
      bn: 'নামাজের পর এক বন্ধু কাঁধে হাত রেখে বললেন: "আমি আল্লাহর জন্য তোমাকে ভালোবাসি।" উত্তর এভাবে দিন।',
      ar: 'بعد الصلاة يربّت صديق على كتفك: «إني أحبك في الله». هكذا تجيبه.',
    },
  }),
  e({
    id: 'ev_anxiety', slot: 'night', act: 'lie', at: 0.45, art: 'bed', time: 'night', duas: ['anxiety'],
    title: { en: 'A restless night', bn: 'অস্থির রাত', ar: 'ليلة قلقة' },
    text: {
      en: 'Sleep will not come; tomorrow’s worries crowd in. The Prophet ﷺ sought refuge from exactly these, one by one.',
      bn: 'ঘুম আসছে না; আগামীকালের দুশ্চিন্তা ভিড় করছে। নবী ﷺ ঠিক এগুলো থেকেই একে একে আশ্রয় চাইতেন।',
      ar: 'يجافيك النوم وتزدحم هموم الغد. كان النبي ﷺ يستعيذ من هذه بعينها، واحدة واحدة.',
    },
  }),
  e({
    id: 'ev_wedding', slot: 'night', act: 'enter', at: 0.48, art: 'relatives', time: 'night', duas: ['wedding'],
    title: { en: 'A wedding', bn: 'বিয়ের অনুষ্ঠান', ar: 'عرس' },
    text: {
      en: 'Your cousin married today and the house glows with lights. Congratulate the groom with the words the Prophet ﷺ used.',
      bn: 'আজ আপনার চাচাতো ভাইয়ের বিয়ে, বাড়ি আলোয় ঝলমল। নবী ﷺ-এর ভাষায় বরকে অভিনন্দন জানান।',
      ar: 'تزوّج ابن عمك اليوم والبيت يتلألأ بالأنوار. هنّئ العريس بما كان النبي ﷺ يهنّئ به.',
    },
  }),
  e({
    id: 'ev_rain_stop', slot: 'afternoon', act: 'walk', at: 0.45, art: 'park', time: 'day', fx: 'rain', duas: ['rain_stop'],
    title: { en: 'Too much rain', bn: 'অতিবৃষ্টি', ar: 'مطر غزير' },
    text: {
      en: 'Three days of rain and the streets are flooding. A man once asked the Prophet ﷺ from the minbar to make it stop — and he prayed this.',
      bn: 'তিন দিন ধরে বৃষ্টি, রাস্তা ডুবে যাচ্ছে। এক ব্যক্তি মিম্বারে থাকা নবী ﷺ-কে বৃষ্টি থামানোর দোয়া করতে বললে তিনি এটি বলেছিলেন।',
      ar: 'ثلاثة أيام من المطر والشوارع تغرق. سأل رجل النبيَّ ﷺ وهو على المنبر أن يستصحي، فدعا بهذا.',
    },
  }),
  e({
    id: 'ev_debt', slot: 'midday', act: 'sit', at: 0.3, art: 'office', time: 'day', duas: ['debt'],
    title: { en: 'Money worries', bn: 'টাকার দুশ্চিন্তা', ar: 'همّ المال' },
    text: {
      en: 'The bills are stacked on the desk and the numbers do not add up. Ali taught this dua and said: even a mountain of debt would be paid.',
      bn: 'ডেস্কে বিলের স্তূপ, হিসাব মিলছে না। আলী (রা.) এই দোয়া শিখিয়ে বলেছিলেন: পাহাড়সম ঋণও আদায় হয়ে যাবে।',
      ar: 'الفواتير مكدّسة على المكتب والحساب لا يستقيم. علّم عليٌّ هذا الدعاء وقال: لو كان عليك مثل جبل دَينًا أدّاه الله عنك.',
    },
  }),
  e({
    id: 'ev_new_place', slot: 'afternoon', act: 'walk', at: 0.55, art: 'mountain', time: 'day', duas: ['new_place'],
    title: { en: 'A new town', bn: 'নতুন শহর', ar: 'بلدة جديدة' },
    text: {
      en: 'You arrive somewhere you have never been. Say this when you stop, and nothing will harm you there until you leave.',
      bn: 'এমন জায়গায় পৌঁছলেন যেখানে আগে কখনো আসেননি। থামার সময় এটি বলুন, চলে যাওয়া পর্যন্ত সেখানে কিছুই ক্ষতি করবে না।',
      ar: 'تصل إلى مكان لم تره قبل. قلها حين تنزل، فلا يضرّك شيء حتى ترتحل منه.',
    },
  }),
  e({
    id: 'ev_guidance', slot: 'morning', act: 'walk', at: 0.5, art: 'mosque', time: 'morning', duas: ['huda'],
    title: { en: 'Asking for guidance', bn: 'হেদায়েতের প্রার্থনা', ar: 'سؤال الهدى' },
    text: {
      en: 'Four short words that hold a whole life: guidance, piety, purity and needing no one but Him. The Prophet ﷺ asked for them often.',
      bn: 'চারটি ছোট শব্দে পুরো জীবন: হেদায়েত, তাকওয়া, পবিত্রতা আর তিনি ছাড়া কারও মুখাপেক্ষী না হওয়া। নবী ﷺ প্রায়ই এগুলো চাইতেন।',
      ar: 'أربع كلمات قصيرة تجمع حياة كاملة: الهدى والتقى والعفاف والغنى. كان النبي ﷺ يكثر سؤالها.',
    },
  }),
  e({
    id: 'ev_bad_news', slot: 'afternoon', act: 'walk', at: 0.4, art: 'family', time: 'day', duas: ['bad_news'],
    title: { en: 'Disappointing news', bn: 'হতাশার খবর', ar: 'خبر مؤسف' },
    text: {
      en: 'The plan you hoped for falls through. The Prophet ﷺ praised Allah for good news — and he praised Him for this too.',
      bn: 'যে পরিকল্পনার আশায় ছিলেন তা ভেস্তে গেল। নবী ﷺ সুখবরে আল্লাহর প্রশংসা করতেন — আর এমন সময়েও।',
      ar: 'يتعثّر الأمر الذي رجوته. كان النبي ﷺ يحمد الله على ما يسرّه — ويحمده على هذا أيضًا.',
    },
  }),
  e({
    id: 'ev_adhan', slot: 'midday', act: 'walk', at: 0.4, art: 'mosque', time: 'day', duas: ['after_adhan'],
    title: { en: 'The call to prayer', bn: 'আজান', ar: 'الأذان' },
    text: {
      en: 'The adhan rises over the rooftops. Repeat after the muadhin, then say this — and the Prophet’s ﷺ intercession is yours.',
      bn: 'ছাদের উপর দিয়ে আজান ভেসে আসছে। মুয়াজ্জিনের সাথে সাথে বলুন, তারপর এটি পড়ুন — নবী ﷺ-এর সুপারিশ আপনার জন্য।',
      ar: 'يعلو الأذان فوق السطوح. ردّد مع المؤذن ثم قل هذا — فتحلّ لك شفاعة النبي ﷺ.',
    },
  }),
  e({
    id: 'ev_pain', slot: 'night', act: 'sit', at: 0.3, art: 'family', time: 'night', duas: ['pain'],
    title: { en: 'An aching knee', bn: 'হাঁটুর ব্যথা', ar: 'ألم في الركبة' },
    text: {
      en: 'You twisted your knee on the stairs and it throbs. Put your hand where it hurts and say this, as the Prophet ﷺ taught Uthman ibn Abi al-As.',
      bn: 'সিঁড়িতে হাঁটু মচকে গেছে, দপদপ করছে। ব্যথার জায়গায় হাত রেখে এটি বলুন, যেমন নবী ﷺ উসমান ইবনু আবিল আস (রা.)-কে শিখিয়েছিলেন।',
      ar: 'التوت ركبتك على الدرج وهي تنبض ألمًا. ضع يدك حيث تألم وقل هذا، كما علّم النبي ﷺ عثمان بن أبي العاص.',
    },
  }),
  e({
    id: 'ev_loss', slot: 'afternoon', act: 'walk', at: 0.45, art: 'home', time: 'day', duas: ['calamity'],
    title: { en: 'Something lost', bn: 'কিছু হারানো', ar: 'فقد' },
    text: {
      en: 'Something precious is broken beyond repair. Umm Salamah said this when she lost her husband — and Allah gave her the Prophet ﷺ.',
      bn: 'প্রিয় কিছু এমনভাবে ভেঙে গেছে যে আর জোড়া লাগবে না। উম্মে সালামা (রা.) স্বামী হারিয়ে এটি বলেছিলেন — আর আল্লাহ তাঁকে নবী ﷺ-কে দান করেছিলেন।',
      ar: 'انكسر شيء عزيز لا يُصلح. قالتها أم سلمة حين فقدت زوجها — فأخلف الله لها رسولَه ﷺ.',
    },
  }),
  e({
    id: 'ev_mashallah', slot: 'morning', act: 'walk', at: 0.5, art: 'park', time: 'morning', duas: ['mashallah'],
    title: { en: 'A garden in bloom', bn: 'ফুলে ভরা বাগান', ar: 'حديقة مزهرة' },
    text: {
      en: 'Your neighbour’s garden has burst into flower overnight. Admire it — and say what the good man in Surat al-Kahf told his friend to say.',
      bn: 'প্রতিবেশীর বাগান রাতারাতি ফুলে ভরে গেছে। মুগ্ধ হোন — আর বলুন সূরা কাহফের সেই নেককার ব্যক্তি তার বন্ধুকে যা বলতে বলেছিলেন।',
      ar: 'أزهرت حديقة جارك بين ليلة وضحاها. تأمّلها — وقل ما قاله الرجل الصالح لصاحبه في سورة الكهف.',
    },
  }),
];
