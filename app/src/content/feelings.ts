import type { Dua } from './duas';
import type { L10n } from '@/lib/i18n';

/**
 * Duas for how you feel. Only from the Qur'an, Sahih al-Bukhari, Sahih Muslim and
 * Jami at-Tirmidhi; Muslim numbers follow Fuad Abdul-Baqi (as on sunnah.com).
 * Needs scholarly review like the rest of the content.
 */
export const FEELING_DUAS: Record<string, Dua & { trBn: string }> = {
  yunus: {
    id: 'yunus',
    ar: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    tr: 'La ilaha illa anta subhanaka inni kuntu minaz-zalimin',
    trBn: 'লা ইলাহা ইল্লা আনতা সুবহানাকা ইন্নী কুনতু মিনায যোয়ালিমীন',
    en: 'There is no god but You. Glory be to You — I was truly among the wrongdoers.',
    bn: 'তুমি ছাড়া কোনো ইলাহ নেই। তুমি পবিত্র — নিশ্চয়ই আমি ছিলাম জালিমদের একজন।',
    when: { en: 'The dua of Yunus (AS) in the belly of the whale. No Muslim calls with it in any matter but Allah answers him.', bn: 'মাছের পেটে ইউনুস (আ.)-এর দোয়া। যে মুসলিম কোনো বিষয়ে এ দিয়ে দোয়া করে, আল্লাহ তা কবুল করেন।', ar: 'دعوة ذي النون في بطن الحوت، لم يدعُ بها مسلم في شيء إلا استجاب الله له.' },
    source: 'Quran 21:87; Jami at-Tirmidhi 3505',
  },
  karb: {
    id: 'karb',
    ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ',
    tr: "La ilaha illallahul-'Azimul-Halim, la ilaha illallahu Rabbul-'Arshil-'Azim, la ilaha illallahu Rabbus-samawati wa Rabbul-ardi wa Rabbul-'Arshil-Karim",
    trBn: 'লা ইলাহা ইল্লাল্লাহুল আযীমুল হালীম, লা ইলাহা ইল্লাল্লাহু রব্বুল আরশিল আযীম, লা ইলাহা ইল্লাল্লাহু রব্বুস সামাওয়াতি ওয়া রব্বুল আরদি ওয়া রব্বুল আরশিল কারীম',
    en: 'There is no god but Allah, the Mighty, the Forbearing. There is no god but Allah, Lord of the mighty Throne. There is no god but Allah, Lord of the heavens, Lord of the earth and Lord of the noble Throne.',
    bn: 'আল্লাহ ছাড়া কোনো ইলাহ নেই, তিনি মহান, সহনশীল। আল্লাহ ছাড়া কোনো ইলাহ নেই, তিনি মহান আরশের রব। আল্লাহ ছাড়া কোনো ইলাহ নেই, তিনি আসমানসমূহের রব, জমিনের রব ও সম্মানিত আরশের রব।',
    when: { en: 'The Prophet ﷺ said this in times of distress.', bn: 'বিপদ ও কষ্টের সময় নবী ﷺ এটি বলতেন।', ar: 'كان النبي ﷺ يقوله عند الكرب.' },
    source: 'Sahih al-Bukhari 6346; Sahih Muslim 2730',
  },
  ya_hayyu: {
    id: 'ya_hayyu',
    ar: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
    tr: 'Ya Hayyu ya Qayyum, bi-rahmatika astaghith',
    trBn: 'ইয়া হাইয়ু ইয়া কাইয়ূম, বিরহমাতিকা আসতাগীস',
    en: 'O Ever-Living, O Sustainer of all — in Your mercy I seek relief.',
    bn: 'হে চিরঞ্জীব, হে সবকিছুর ধারক — তোমার রহমতের মাধ্যমে আমি সাহায্য চাই।',
    when: { en: 'Whenever something distressed the Prophet ﷺ.', bn: 'কোনো বিষয় নবী ﷺ-কে কষ্ট দিলে তিনি এটি বলতেন।', ar: 'كان النبي ﷺ يقوله إذا كربه أمر.' },
    source: 'Jami at-Tirmidhi 3524',
  },
  hasbunallah: {
    id: 'hasbunallah',
    ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    tr: "Hasbunallahu wa ni'mal-wakil",
    trBn: 'হাসবুনাল্লাহু ওয়া নি‘মাল ওয়াকীল',
    en: 'Allah is enough for us, and He is the best One to trust.',
    bn: 'আল্লাহই আমাদের জন্য যথেষ্ট, আর তিনি কতই না উত্তম কর্মবিধায়ক।',
    when: { en: 'Said by Ibrahim (AS) when thrown into the fire, and by the Prophet ﷺ when told a great army had gathered.', bn: 'আগুনে নিক্ষিপ্ত হওয়ার সময় ইবরাহিম (আ.) এবং বিশাল বাহিনীর খবর শুনে নবী ﷺ এটি বলেছিলেন।', ar: 'قالها إبراهيم حين أُلقي في النار، وقالها محمد ﷺ حين قيل إن الناس قد جمعوا لكم.' },
    source: 'Quran 3:173; Sahih al-Bukhari 4563',
  },
  hasbiyallah: {
    id: 'hasbiyallah',
    ar: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    tr: "Hasbiyallahu la ilaha illa Huwa, 'alayhi tawakkaltu wa Huwa Rabbul-'Arshil-'Azim",
    trBn: 'হাসবিয়াল্লাহু লা ইলাহা ইল্লা হুয়া, আলাইহি তাওয়াক্কালতু ওয়া হুয়া রব্বুল আরশিল আযীম',
    en: 'Allah is enough for me. There is no god but Him. In Him I put my trust, and He is Lord of the mighty Throne.',
    bn: 'আল্লাহই আমার জন্য যথেষ্ট। তিনি ছাড়া কোনো ইলাহ নেই। তাঁরই উপর ভরসা করি, আর তিনি মহান আরশের রব।',
    when: { en: 'When you feel the weight of things — hand them to Allah.', bn: 'যখন সবকিছু ভারী লাগে — আল্লাহর উপর ছেড়ে দিন।', ar: 'إذا أثقلتك الأمور فتوكّل على الله.' },
    source: 'Quran 9:129',
  },
  ayyub: {
    id: 'ayyub',
    ar: 'أَنِّي مَسَّنِيَ الضُّرُّ وَأَنْتَ أَرْحَمُ الرَّاحِمِينَ',
    tr: 'Anni massaniyad-durru wa Anta arhamur-rahimin',
    trBn: 'আন্নী মাসসানিয়াদ দুররু ওয়া আনতা আরহামুর রাহিমীন',
    en: 'Hardship has touched me, and You are the Most Merciful of the merciful.',
    bn: 'আমি কষ্টে পড়েছি, আর তুমি দয়ালুদের মধ্যে সর্বশ্রেষ্ঠ দয়ালু।',
    when: { en: 'The call of Ayyub (AS) in his long illness — and Allah removed his hardship.', bn: 'দীর্ঘ অসুস্থতায় আইয়ুব (আ.)-এর ডাক — আল্লাহ তাঁর কষ্ট দূর করেছিলেন।', ar: 'نداء أيوب عليه السلام في مرضه، فكشف الله ما به من ضر.' },
    source: 'Quran 21:83',
  },
  yaqub: {
    id: 'yaqub',
    ar: 'إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ',
    tr: 'Innama ashku bath-thi wa huzni ilallah',
    trBn: 'ইন্নামা আশকূ বাসসী ওয়া হুযনী ইলাল্লাহ',
    en: 'I only complain of my sorrow and grief to Allah.',
    bn: 'আমি আমার দুঃখ ও বেদনার অভিযোগ কেবল আল্লাহর কাছেই করি।',
    when: { en: 'Yaqub (AS), grieving for Yusuf, poured his heart out to Allah alone.', bn: 'ইউসুফের শোকে ইয়াকুব (আ.) তাঁর মনের কষ্ট কেবল আল্লাহকে জানিয়েছিলেন।', ar: 'قالها يعقوب عليه السلام في حزنه على يوسف.' },
    source: 'Quran 12:86',
  },
  adam: {
    id: 'adam',
    ar: 'رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ',
    tr: 'Rabbana zalamna anfusana wa il-lam taghfir lana wa tarhamna lanakunanna minal-khasirin',
    trBn: 'রব্বানা যোয়ালামনা আনফুসানা ওয়া ইল্লাম তাগফির লানা ওয়া তারহামনা লানাকূনান্না মিনাল খাসিরীন',
    en: 'Our Lord, we have wronged ourselves. If You do not forgive us and have mercy on us, we will surely be among the losers.',
    bn: 'হে আমাদের রব, আমরা নিজেদের উপর জুলুম করেছি। তুমি যদি আমাদের ক্ষমা না করো ও দয়া না করো, আমরা অবশ্যই ক্ষতিগ্রস্ত হব।',
    when: { en: 'The repentance of Adam and Hawwa (AS) after their mistake.', bn: 'ভুলের পর আদম ও হাওয়া (আ.)-এর তওবা।', ar: 'توبة آدم وحواء عليهما السلام.' },
    source: 'Quran 7:23',
  },
  sabr: {
    id: 'sabr',
    ar: 'رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ',
    tr: "Rabbana afrigh 'alayna sabran wa tawaffana muslimin",
    trBn: 'রব্বানা আফরিগ আলাইনা সাবরাও ওয়া তাওয়াফফানা মুসলিমীন',
    en: 'Our Lord, pour patience upon us and let us die as Muslims.',
    bn: 'হে আমাদের রব, আমাদের উপর ধৈর্য ঢেলে দাও এবং মুসলিম হিসেবে মৃত্যু দাও।',
    when: { en: 'When a trial feels too heavy to carry.', bn: 'যখন পরীক্ষা বহন করা কঠিন মনে হয়।', ar: 'عند البلاء الشديد.' },
    source: 'Quran 7:126',
  },
  sharh_sadr: {
    id: 'sharh_sadr',
    ar: 'رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي، وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي، يَفْقَهُوا قَوْلِي',
    tr: "Rabbish-rahli sadri, wa yassirli amri, wahlul 'uqdatam-min lisani, yafqahu qawli",
    trBn: 'রব্বিশ রাহলী সাদরী, ওয়া ইয়াসসিরলী আমরী, ওয়াহলুল উকদাতাম মিল লিসানী, ইয়াফকাহূ কাওলী',
    en: 'My Lord, open my chest for me, make my task easy for me, and untie the knot from my tongue so they understand my words.',
    bn: 'হে আমার রব, আমার বুক প্রশস্ত করে দাও, আমার কাজ সহজ করে দাও, আর আমার জিহ্বার জড়তা দূর করে দাও, যাতে তারা আমার কথা বোঝে।',
    when: { en: 'Musa (AS) before facing Pharaoh — before an exam, an interview or a hard talk.', bn: 'ফেরাউনের সামনে যাওয়ার আগে মূসা (আ.) — পরীক্ষা, ইন্টারভিউ বা কঠিন কথার আগে।', ar: 'دعاء موسى قبل لقاء فرعون — قبل امتحان أو مقابلة.' },
    source: 'Quran 20:25–28',
  },
  muqallib: {
    id: 'muqallib',
    ar: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
    tr: "Ya Muqallibal-qulub, thabbit qalbi 'ala dinik",
    trBn: 'ইয়া মুকাল্লিবাল কুলূব, সাব্বিত কালবী আলা দীনিক',
    en: 'O Turner of hearts, keep my heart firm on Your religion.',
    bn: 'হে অন্তরসমূহের পরিবর্তনকারী, আমার অন্তরকে তোমার দ্বীনের উপর অটল রাখো।',
    when: { en: 'The Prophet ﷺ said this often.', bn: 'নবী ﷺ এটি প্রায়ই বলতেন।', ar: 'كان النبي ﷺ يكثر أن يقوله.' },
    source: 'Jami at-Tirmidhi 2140',
  },
  parents: {
    id: 'parents',
    ar: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    tr: 'Rabbir-hamhuma kama rabbayani saghira',
    trBn: 'রব্বির হামহুমা কামা রব্বাইয়ানী সাগীরা',
    en: 'My Lord, have mercy on them both as they raised me when I was small.',
    bn: 'হে আমার রব, তাঁদের প্রতি দয়া করো, যেমন তাঁরা ছোটবেলায় আমাকে লালন-পালন করেছেন।',
    when: { en: 'For your parents — alive or passed away.', bn: 'মা-বাবার জন্য — জীবিত বা মৃত।', ar: 'للوالدين أحياءً وأمواتًا.' },
    source: 'Quran 17:24',
  },
  shukr: {
    id: 'shukr',
    ar: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ',
    tr: "Rabbi awzi'ni an ashkura ni'matakal-lati an'amta 'alayya wa 'ala walidayya wa an a'mala salihan tardah",
    trBn: 'রব্বি আওযি‘নী আন আশকুরা নি‘মাতাকাল্লাতী আন‘আমতা আলাইয়া ওয়া আলা ওয়ালিদাইয়া ওয়া আন আ‘মালা সালিহান তারদাহু',
    en: 'My Lord, inspire me to be grateful for the blessings You gave me and my parents, and to do good that pleases You.',
    bn: 'হে আমার রব, আমাকে সামর্থ্য দাও যেন আমি তোমার নেয়ামতের শোকর করি, যা তুমি আমাকে ও আমার মা-বাবাকে দিয়েছ, এবং এমন নেক কাজ করি যা তুমি পছন্দ করো।',
    when: { en: 'Sulayman (AS), smiling with joy at Allah’s gifts.', bn: 'আল্লাহর নেয়ামতে খুশি হয়ে সুলাইমান (আ.)-এর দোয়া।', ar: 'دعاء سليمان عليه السلام شاكرًا لنعم الله.' },
    source: 'Quran 27:19',
  },
  zakariya: {
    id: 'zakariya',
    ar: 'رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنْتَ خَيْرُ الْوَارِثِينَ',
    tr: 'Rabbi la tadharni fardan wa Anta khayrul-warithin',
    trBn: 'রব্বি লা তাযারনী ফারদাও ওয়া আনতা খাইরুল ওয়ারিসীন',
    en: 'My Lord, do not leave me alone, and You are the best of inheritors.',
    bn: 'হে আমার রব, আমাকে একা রেখো না, আর তুমিই সর্বোত্তম উত্তরাধিকারী।',
    when: { en: 'Zakariya (AS), old and alone, called — and Allah answered him.', bn: 'বৃদ্ধ ও একা জাকারিয়া (আ.) ডেকেছিলেন — আল্লাহ সাড়া দিয়েছিলেন।', ar: 'نادى زكريا ربه وحيدًا فاستجاب له.' },
    source: 'Quran 21:89',
  },
  shifa: {
    id: 'shifa',
    ar: 'أَذْهِبِ الْبَأْسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
    tr: "Adhhibil-ba'sa Rabban-nas, ishfi wa Antash-Shafi, la shifa'a illa shifa'uk, shifa'an la yughadiru saqama",
    trBn: 'আযহিবিল বা’সা রব্বান নাস, ইশফি ওয়া আনতাশ শাফী, লা শিফাআ ইল্লা শিফাউকা, শিফাআল লা ইউগাদিরু সাকামা',
    en: 'Take away the illness, Lord of the people. Heal — You are the Healer. There is no healing but Your healing, a healing that leaves no sickness.',
    bn: 'হে মানুষের রব, কষ্ট দূর করো। আরোগ্য দাও — তুমিই আরোগ্যদাতা। তোমার আরোগ্য ছাড়া কোনো আরোগ্য নেই, এমন আরোগ্য যা কোনো রোগ বাকি রাখে না।',
    when: { en: 'The Prophet ﷺ said it for the sick — for yourself or someone you love.', bn: 'নবী ﷺ অসুস্থদের জন্য এটি বলতেন — নিজের বা প্রিয়জনের জন্য।', ar: 'كان النبي ﷺ يرقي به المريض.' },
    source: 'Sahih al-Bukhari 5675',
  },
};

export type Feeling = { id: string; icon: string; name: L10n; keys: string; duas: string[]; note?: L10n };

const HELP_NOTE: L10n = {
  en: 'If this feeling stays, or you think of hurting yourself, please talk to someone you trust or a doctor today. Seeking help is also tawakkul.',
  bn: 'এই অনুভূতি যদি থেকে যায়, বা নিজের ক্ষতির কথা মনে আসে, আজই কোনো বিশ্বস্ত মানুষ বা ডাক্তারের সাথে কথা বলুন। সাহায্য চাওয়াও তাওয়াক্কুল।',
  ar: 'إن دام هذا الشعور أو خطر لك إيذاء نفسك فتحدّث اليوم مع من تثق به أو مع طبيب. طلب العون من التوكل أيضًا.',
};

/** search words cover English, Bangla (both scripts people type) and Arabic */
export const FEELINGS: Feeling[] = [
  { id: 'sad', icon: '😢', name: { en: 'Sad', bn: 'মন খারাপ', ar: 'حزين' }, keys: 'sad sadness depressed depression down unhappy cry crying heartbroken upset low mon kharap dukkho দুঃখ মন খারাপ কষ্ট কান্না বিষণ্ণ ডিপ্রেশন ডিপ্রেসড হতাশ حزن حزين اكتئاب', duas: ['yaqub', 'anxiety', 'yunus', 'ya_hayyu'], note: HELP_NOTE },
  { id: 'anxious', icon: '😟', name: { en: 'Anxious or worried', bn: 'দুশ্চিন্তা ও টেনশন', ar: 'قلق' }, keys: 'anxious anxiety worried worry stress stressed nervous overthinking panic restless future tension chinta দুশ্চিন্তা চিন্তা টেনশন অস্থির উদ্বেগ স্ট্রেস قلق هم توتر', duas: ['anxiety', 'hasbiyallah', 'karb', 'ya_hayyu'] },
  { id: 'hopeless', icon: '😞', name: { en: 'Hopeless or empty', bn: 'হতাশ ও শূন্য', ar: 'يائس' }, keys: 'hopeless depressed depression empty lost give up tired of life numb worthless hotash হতাশ হতাশা আশাহীন শূন্য ক্লান্ত ডিপ্রেশন يأس يائس فراغ', duas: ['yunus', 'karb', 'ya_hayyu', 'hasbiyallah'], note: HELP_NOTE },
  { id: 'angry', icon: '😠', name: { en: 'Angry', bn: 'রাগ', ar: 'غاضب' }, keys: 'angry anger mad rage furious frustrated irritated annoyed rag রাগ রাগান্বিত বিরক্ত ক্ষোভ غضب غاضب', duas: ['anger'] },
  { id: 'afraid', icon: '😨', name: { en: 'Afraid', bn: 'ভয়', ar: 'خائف' }, keys: 'afraid fear scared frightened danger enemy unsafe dark bhoy ভয় আতঙ্ক শঙ্কা বিপদ خوف خائف', duas: ['hasbunallah', 'new_place', 'hasbiyallah'] },
  { id: 'sick', icon: '🤒', name: { en: 'Sick or in pain', bn: 'অসুস্থ বা ব্যথা', ar: 'مريض' }, keys: 'sick ill illness pain hurt fever disease hospital headache healing cure osustho অসুস্থ অসুখ ব্যথা জ্বর রোগ হাসপাতাল مرض مريض ألم شفاء', duas: ['shifa', 'pain', 'ayyub', 'visit_sick'] },
  { id: 'grief', icon: '🥀', name: { en: 'Lost someone or something', bn: 'প্রিয় কিছু হারিয়েছি', ar: 'فقدان' }, keys: 'grief death died loss lost someone funeral mourning passed away bereaved shok মৃত্যু শোক হারানো মারা গেছে ইন্তেকাল مصيبة وفاة فقد', duas: ['calamity', 'sabr', 'yaqub'] },
  { id: 'guilty', icon: '😔', name: { en: 'Guilty, I made a mistake', bn: 'অনুতপ্ত, ভুল করেছি', ar: 'نادم' }, keys: 'guilty guilt sin sinned regret sorry mistake shame repent tawbah forgive forgiveness gunah গুনাহ পাপ অনুতপ্ত ভুল লজ্জা তওবা ক্ষমা ذنب توبة ندم استغفار', duas: ['sayyid', 'adam', 'yunus', 'astaghfirullah'] },
  { id: 'money', icon: '💸', name: { en: 'Money worries or debt', bn: 'টাকার চিন্তা ও ঋণ', ar: 'دَين ورزق' }, keys: 'money debt loan poor poverty job work rizq income broke bills taka rin টাকা ঋণ ধার চাকরি রিজিক অভাব দারিদ্র্য দেনা دين رزق فقر عمل', duas: ['debt', 'musa_dua', 'anxiety'] },
  { id: 'lonely', icon: '🫂', name: { en: 'Lonely', bn: 'একা লাগছে', ar: 'وحيد' }, keys: 'lonely alone loneliness isolated nobody friendless left out eka একা নিঃসঙ্গ একাকী কেউ নেই وحدة وحيد', duas: ['zakariya', 'musa_dua', 'yaqub'] },
  { id: 'grateful', icon: '😊', name: { en: 'Happy and grateful', bn: 'খুশি ও কৃতজ্ঞ', ar: 'شاكر' }, keys: 'happy grateful thankful blessed joy good news success khushi shukriya খুশি শুকরিয়া কৃতজ্ঞ আনন্দ সুখবর সফল شكر سعيد فرح', duas: ['shukr', 'alhamdulillah'] },
  { id: 'confused', icon: '🤔', name: { en: 'Confused, need guidance', bn: 'দ্বিধা, পথ চাই', ar: 'حائر' }, keys: 'confused confusion decision choose guidance doubt lost direction unsure dwidha বিভ্রান্ত সিদ্ধান্ত দ্বিধা পথ হেদায়েত সন্দেহ حيرة هداية', duas: ['huda', 'muqallib', 'sharh_sadr'] },
  { id: 'exam', icon: '📚', name: { en: 'Exam or big task ahead', bn: 'পরীক্ষা বা বড় কাজ', ar: 'امتحان' }, keys: 'exam test study studies interview presentation speech nervous result school university porikkha পরীক্ষা পড়া পড়াশোনা ইন্টারভিউ রেজাল্ট امتحان دراسة', duas: ['sharh_sadr', 'rabbi_zidni'] },
  { id: 'hardship', icon: '🌧', name: { en: 'Going through hardship', bn: 'কঠিন সময় যাচ্ছে', ar: 'شدة' }, keys: 'hardship hard difficult struggle problem trial test patience overwhelmed tired bipod কঠিন বিপদ সমস্যা পরীক্ষা ধৈর্য সবর ক্লান্ত شدة بلاء صبر', duas: ['sabr', 'karb', 'hasbiyallah', 'ayyub'] },
  { id: 'family', icon: '👨‍👩‍👧', name: { en: 'For my family', bn: 'পরিবারের জন্য', ar: 'لأهلي' }, keys: 'family parents mother father mom dad children kids spouse wife husband marriage poribar পরিবার মা বাবা সন্তান স্বামী স্ত্রী বিয়ে أهل والدين أولاد', duas: ['parents', 'family_dua'] },
  { id: 'weak_iman', icon: '🕯', name: { en: 'My iman feels weak', bn: 'ঈমান দুর্বল লাগছে', ar: 'ضعف الإيمان' }, keys: 'weak faith iman lazy laziness distant far from allah prayer motivation doubt iman ঈমান দুর্বল অলস অলসতা নামাজে মন নেই إيمان كسل', duas: ['muqallib', 'huda', 'anxiety'] },
];

/** find feelings by what someone types ("depressed", "মন খারাপ", "exam") */
export function searchFeelings(q: string): Feeling[] {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return FEELINGS.filter((f) => {
    const hay = `${f.keys} ${f.name.en} ${f.name.bn} ${f.name.ar}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** turn "Quran 21:87; Sahih al-Bukhari 6346" into links to quran.com and sunnah.com */
export function sourceLinks(source: string): { label: string; url: string }[] {
  const out: { label: string; url: string }[] = [];
  for (const m of source.matchAll(/Qur(?:’|')?an (\d+):(\d+)/g)) out.push({ label: `Quran ${m[1]}:${m[2]}`, url: `https://quran.com/${m[1]}/${m[2]}` });
  const books: [RegExp, string, string][] = [
    [/Sahih al-Bukhari (\d+)/g, 'bukhari', 'Bukhari'],
    [/Sahih Muslim (\d+)/g, 'muslim', 'Muslim'],
    [/Jami at-Tirmidhi (\d+)/g, 'tirmidhi', 'Tirmidhi'],
    [/Sunan Abi Dawud (\d+)/g, 'abudawud', 'Abu Dawud'],
    [/Sunan Ibn Majah (\d+)/g, 'ibnmajah', 'Ibn Majah'],
  ];
  for (const [re, slug, name] of books) for (const m of source.matchAll(re)) out.push({ label: `${name} ${m[1]}`, url: `https://sunnah.com/${slug}:${m[1]}` });
  return out;
}
