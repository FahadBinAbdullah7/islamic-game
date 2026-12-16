import type { Dua } from './duas';
import type { L10n } from '@/lib/i18n';

/**
 * Duas for how you feel, from the Qur'an and authentic hadith (Bukhari, Muslim, Tirmidhi, and
 * a few from Abu Dawud, Ibn Majah and al-Muwatta); Muslim numbers follow Fuad Abdul-Baqi (as on sunnah.com).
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
    when: {
      en: 'The dua of Yunus (AS) in the belly of the whale. No Muslim calls with it in any matter but Allah answers him.',
      bn: 'মাছের পেটে ইউনুস (আ.)-এর দোয়া। যে মুসলিম কোনো বিষয়ে এ দিয়ে দোয়া করে, আল্লাহ তা কবুল করেন।',
      ar: 'دعوة ذي النون في بطن الحوت، لم يدعُ بها مسلم في شيء إلا استجاب الله له.',
    },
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
    when: {
      en: 'Said by Ibrahim (AS) when thrown into the fire, and by the Prophet ﷺ when told a great army had gathered.',
      bn: 'আগুনে নিক্ষিপ্ত হওয়ার সময় ইবরাহিম (আ.) এবং বিশাল বাহিনীর খবর শুনে নবী ﷺ এটি বলেছিলেন।',
      ar: 'قالها إبراهيم حين أُلقي في النار، وقالها محمد ﷺ حين قيل إن الناس قد جمعوا لكم.',
    },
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
    when: {
      en: 'The call of Ayyub (AS) in his long illness — and Allah removed his hardship.',
      bn: 'দীর্ঘ অসুস্থতায় আইয়ুব (আ.)-এর ডাক — আল্লাহ তাঁর কষ্ট দূর করেছিলেন।',
      ar: 'نداء أيوب عليه السلام في مرضه، فكشف الله ما به من ضر.',
    },
    source: 'Quran 21:83',
  },
  yaqub: {
    id: 'yaqub',
    ar: 'إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ',
    tr: 'Innama ashku bath-thi wa huzni ilallah',
    trBn: 'ইন্নামা আশকূ বাসসী ওয়া হুযনী ইলাল্লাহ',
    en: 'I only complain of my sorrow and grief to Allah.',
    bn: 'আমি আমার দুঃখ ও বেদনার অভিযোগ কেবল আল্লাহর কাছেই করি।',
    when: {
      en: 'Yaqub (AS), grieving for Yusuf, poured his heart out to Allah alone.',
      bn: 'ইউসুফের শোকে ইয়াকুব (আ.) তাঁর মনের কষ্ট কেবল আল্লাহকে জানিয়েছিলেন।',
      ar: 'قالها يعقوب عليه السلام في حزنه على يوسف.',
    },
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
    when: {
      en: 'Musa (AS) before facing Pharaoh — before an exam, an interview or a hard talk.',
      bn: 'ফেরাউনের সামনে যাওয়ার আগে মূসা (আ.) — পরীক্ষা, ইন্টারভিউ বা কঠিন কথার আগে।',
      ar: 'دعاء موسى قبل لقاء فرعون — قبل امتحان أو مقابلة.',
    },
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
    when: {
      en: 'Zakariya (AS), old and alone, called — and Allah answered him.',
      bn: 'বৃদ্ধ ও একা জাকারিয়া (আ.) ডেকেছিলেন — আল্লাহ সাড়া দিয়েছিলেন।',
      ar: 'نادى زكريا ربه وحيدًا فاستجاب له.',
    },
    source: 'Quran 21:89',
  },
  shifa: {
    id: 'shifa',
    ar: 'أَذْهِبِ الْبَأْسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
    tr: "Adhhibil-ba'sa Rabban-nas, ishfi wa Antash-Shafi, la shifa'a illa shifa'uk, shifa'an la yughadiru saqama",
    trBn: 'আযহিবিল বা’সা রব্বান নাস, ইশফি ওয়া আনতাশ শাফী, লা শিফাআ ইল্লা শিফাউকা, শিফাআল লা ইউগাদিরু সাকামা',
    en: 'Take away the illness, Lord of the people. Heal — You are the Healer. There is no healing but Your healing, a healing that leaves no sickness.',
    bn: 'হে মানুষের রব, কষ্ট দূর করো। আরোগ্য দাও — তুমিই আরোগ্যদাতা। তোমার আরোগ্য ছাড়া কোনো আরোগ্য নেই, এমন আরোগ্য যা কোনো রোগ বাকি রাখে না।',
    when: {
      en: 'The Prophet ﷺ said it for the sick — for yourself or someone you love.',
      bn: 'নবী ﷺ অসুস্থদের জন্য এটি বলতেন — নিজের বা প্রিয়জনের জন্য।',
      ar: 'كان النبي ﷺ يرقي به المريض.',
    },
    source: 'Sahih al-Bukhari 5675',
  },
  wind_storm: {
    id: 'wind_storm',
    ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا، وَخَيْرَ مَا فِيهَا، وَخَيْرَ مَا أُرْسِلَتْ بِهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا، وَشَرِّ مَا فِيهَا، وَشَرِّ مَا أُرْسِلَتْ بِهِ',
    tr: "Allahumma inni as'aluka khayraha, wa khayra ma fiha, wa khayra ma ursilat bih, wa a'udhu bika min sharriha, wa sharri ma fiha, wa sharri ma ursilat bih",
    trBn: 'আল্লাহুম্মা ইন্নী আসআলুকা খাইরাহা, ওয়া খাইরা মা ফীহা, ওয়া খাইরা মা উরসিলাত বিহী, ওয়া আঊযু বিকা মিন শাররিহা, ওয়া শাররি মা ফীহা, ওয়া শাররি মা উরসিলাত বিহী',
    en: 'O Allah, I ask You for its good, the good within it and the good it was sent with; and I seek refuge in You from its evil, the evil within it and the evil it was sent with.',
    bn: 'হে আল্লাহ, আমি তোমার কাছে এর কল্যাণ, এর ভেতরের কল্যাণ ও যে কল্যাণসহ এটি পাঠানো হয়েছে তা চাই; আর এর অনিষ্ট, এর ভেতরের অনিষ্ট ও যে অনিষ্টসহ এটি পাঠানো হয়েছে তা থেকে তোমার আশ্রয় চাই।',
    when: { en: 'Whenever a strong wind blew, the Prophet ﷺ said this.', bn: 'জোরে বাতাস বইলে নবী ﷺ এটি বলতেন।', ar: 'كان النبي ﷺ يقوله إذا عصفت الريح.' },
    source: 'Sahih Muslim 899',
  },
  bed: {
    id: 'bed',
    ar: 'بِاسْمِكَ رَبِّ وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، إِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ',
    tr: "Bismika Rabbi wada'tu janbi, wa bika arfa'uh. In amsakta nafsi farhamha, wa in arsaltaha fahfazha bima tahfazu bihi 'ibadakas-salihin",
    trBn: 'বিসমিকা রব্বী ওয়াদা’তু জামবী, ওয়া বিকা আরফাউহু। ইন আমসাকতা নাফসী ফারহামহা, ওয়া ইন আরসালতাহা ফাহফাযহা বিমা তাহফাযু বিহী ইবাদাকাস সালিহীন',
    en: 'In Your name, my Lord, I lie down and by You I rise. If You take my soul, have mercy on it; and if You send it back, protect it as You protect Your righteous servants.',
    bn: 'হে আমার রব, তোমার নামে আমি শুয়ে পড়লাম, তোমার সাহায্যেই উঠব। যদি আমার প্রাণ রেখে দাও, তাকে দয়া করো; আর যদি ফিরিয়ে দাও, তাকে রক্ষা করো যেভাবে তুমি তোমার নেক বান্দাদের রক্ষা করো।',
    when: { en: 'When you lie down to sleep.', bn: 'ঘুমানোর জন্য শুয়ে পড়ার সময়।', ar: 'عند الاضطجاع للنوم.' },
    source: 'Sahih al-Bukhari 6320',
  },
  newlywed: {
    id: 'newlywed',
    ar: 'بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
    tr: "Barakallahu laka, wa baraka 'alayka, wa jama'a baynakuma fi khayr",
    trBn: 'বারাকাল্লাহু লাকা, ওয়া বারাকা আলাইকা, ওয়া জামাআ বাইনাকুমা ফী খাইর',
    en: 'May Allah bless you, send blessings upon you, and bring you both together in goodness.',
    bn: 'আল্লাহ তোমাকে বরকত দিন, তোমার ওপর বরকত বর্ষণ করুন এবং তোমাদের দুজনকে কল্যাণে একত্র রাখুন।',
    when: { en: 'For a newly married couple — or for your own marriage.', bn: 'নবদম্পতির জন্য — বা নিজের বিয়ের জন্য।', ar: 'للمتزوج حديثًا.' },
    source: 'Jami at-Tirmidhi 1091',
  },
  dhurriyya: {
    id: 'dhurriyya',
    ar: 'رَبِّ هَبْ لِي مِنْ لَدُنْكَ ذُرِّيَّةً طَيِّبَةً إِنَّكَ سَمِيعُ الدُّعَاءِ',
    tr: "Rabbi hab li min ladunka dhurriyyatan tayyibah, innaka sami'ud-du'a",
    trBn: 'রব্বি হাব লী মিল লাদুনকা যুররিয়্যাতান তাইয়্যিবাহ, ইন্নাকা সামীউদ দুআ',
    en: 'My Lord, grant me from Yourself good offspring. You hear every prayer.',
    bn: 'হে আমার রব, তোমার পক্ষ থেকে আমাকে পবিত্র সন্তান দান করো। নিশ্চয়ই তুমি দোয়া শ্রবণকারী।',
    when: { en: 'The dua of Zakariya (AS) for a child.', bn: 'সন্তানের জন্য যাকারিয়া (আ.)-এর দোয়া।', ar: 'دعاء زكريا عليه السلام للولد.' },
    source: 'Quran 3:38',
  },
  bismillah_protect: {
    id: 'bismillah_protect',
    ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    tr: "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama', wa Huwas-Sami'ul-'Alim",
    trBn: 'বিসমিল্লাহিল্লাযী লা ইয়াদুররু মাআসমিহী শাইউন ফিল আরদি ওয়ালা ফিস সামাই, ওয়া হুয়াস সামীউল আলীম',
    en: 'In the name of Allah, with whose name nothing on earth or in the heavens can cause harm. He is the All-Hearing, the All-Knowing.',
    bn: 'আল্লাহর নামে, যাঁর নামের সাথে আসমান ও জমিনে কোনো কিছুই ক্ষতি করতে পারে না। তিনি সর্বশ্রোতা, সর্বজ্ঞ।',
    when: {
      en: 'Three times in the morning and three in the evening: nothing will harm you.',
      bn: 'সকালে তিনবার ও সন্ধ্যায় তিনবার: কোনো কিছু ক্ষতি করবে না।',
      ar: 'ثلاثًا في الصباح وثلاثًا في المساء.',
    },
    source: 'Jami at-Tirmidhi 3388',
  },
  ghill: {
    id: 'ghill',
    ar: 'رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِلَّذِينَ آمَنُوا رَبَّنَا إِنَّكَ رَءُوفٌ رَحِيمٌ',
    tr: "Rabbanaghfir lana wa li-ikhwaninal-ladhina sabaquna bil-iman, wa la taj'al fi qulubina ghillal-lilladhina amanu, Rabbana innaka Ra'ufur-Rahim",
    trBn: 'রব্বানাগফির লানা ওয়া লিইখওয়ানিনাল্লাযীনা সাবাকূনা বিল ঈমান, ওয়ালা তাজআল ফী কুলূবিনা গিল্লাল লিল্লাযীনা আমানূ, রব্বানা ইন্নাকা রাঊফুর রাহীম',
    en: 'Our Lord, forgive us and our brothers who came before us in faith, and put no bitterness in our hearts toward those who believe. Our Lord, You are Kind and Merciful.',
    bn: 'হে আমাদের রব, আমাদের ও আমাদের আগে যারা ঈমান এনেছে সেই ভাইদের ক্ষমা করো, আর মুমিনদের প্রতি আমাদের অন্তরে কোনো বিদ্বেষ রেখো না। হে আমাদের রব, তুমি দয়ালু, পরম করুণাময়।',
    when: { en: 'To clear the heart of envy and grudges.', bn: 'অন্তর থেকে হিংসা ও বিদ্বেষ দূর করতে।', ar: 'لتطهير القلب من الغل والحسد.' },
    source: 'Quran 59:10',
  },
  nuh: {
    id: 'nuh',
    ar: 'أَنِّي مَغْلُوبٌ فَانْتَصِرْ',
    tr: 'Anni maghlubun fantasir',
    trBn: 'আন্নী মাগলূবুন ফানতাসির',
    en: 'I am overpowered, so help me.',
    bn: 'আমি পরাজিত, অতএব তুমি সাহায্য করো।',
    when: { en: 'The dua of Nuh (AS) when his people overpowered him.', bn: 'কওম যখন নূহ (আ.)-কে কোণঠাসা করেছিল, তখন তাঁর দোয়া।', ar: 'دعاء نوح عليه السلام.' },
    source: 'Quran 54:10',
  },
  good_end: {
    id: 'good_end',
    ar: 'فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ أَنْتَ وَلِيِّي فِي الدُّنْيَا وَالْآخِرَةِ تَوَفَّنِي مُسْلِمًا وَأَلْحِقْنِي بِالصَّالِحِينَ',
    tr: 'Fatiras-samawati wal-ard, anta waliyyi fid-dunya wal-akhirah, tawaffani muslimaw-wa alhiqni bis-salihin',
    trBn: 'ফাতিরাস সামাওয়াতি ওয়াল আরদ, আনতা ওয়ালিয়্যী ফিদ দুনইয়া ওয়াল আখিরাহ, তাওয়াফফানী মুসলিমাও ওয়া আলহিকনী বিস সালিহীন',
    en: 'Creator of the heavens and the earth, You are my protector in this world and the next. Let me die as a Muslim and join me with the righteous.',
    bn: 'হে আসমান ও জমিনের স্রষ্টা, দুনিয়া ও আখিরাতে তুমিই আমার অভিভাবক। আমাকে মুসলিম অবস্থায় মৃত্যু দাও এবং নেককারদের সাথে মিলিত করো।',
    when: { en: 'The dua of Yusuf (AS) for a good ending.', bn: 'উত্তম পরিণতির জন্য ইউসুফ (আ.)-এর দোয়া।', ar: 'دعاء يوسف عليه السلام لحسن الخاتمة.' },
    source: 'Quran 12:101',
  },
  istikhara: {
    id: 'istikhara',
    ar: 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ. اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَٰذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَٰذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ',
    tr: "Allahumma inni astakhiruka bi-'ilmik, wa astaqdiruka bi-qudratik, wa as'aluka min fadlikal-'azim, fa-innaka taqdiru wa la aqdir, wa ta'lamu wa la a'lam, wa anta 'allamul-ghuyub. Allahumma in kunta ta'lamu anna hadhal-amra khayrul-li fi dini wa ma'ashi wa 'aqibati amri faqdurhu li wa yassirhu li thumma barik li fih. Wa in kunta ta'lamu anna hadhal-amra sharrul-li fi dini wa ma'ashi wa 'aqibati amri fasrifhu 'anni wasrifni 'anh, waqdur liyal-khayra haythu kan, thumma ardini bih",
    trBn: 'আল্লাহুম্মা ইন্নী আসতাখীরুকা বিইলমিকা, ওয়া আসতাকদিরুকা বিকুদরাতিকা, ওয়া আসআলুকা মিন ফাদলিকাল আযীম, ফাইন্নাকা তাকদিরু ওয়ালা আকদিরু, ওয়া তা’লামু ওয়ালা আ’লামু, ওয়া আনতা আল্লামুল গুয়ূব। আল্লাহুম্মা ইন কুনতা তা’লামু আন্না হাযাল আমরা খাইরুল লী ফী দীনী ওয়া মাআশী ওয়া আকিবাতি আমরী ফাকদুরহু লী ওয়া ইয়াসসিরহু লী সুম্মা বারিক লী ফীহি। ওয়া ইন কুনতা তা’লামু আন্না হাযাল আমরা শাররুল লী ফী দীনী ওয়া মাআশী ওয়া আকিবাতি আমরী ফাসরিফহু আন্নী ওয়াসরিফনী আনহু, ওয়াকদুর লিয়াল খাইরা হাইসু কানা, সুম্মা আরদিনী বিহী',
    en: 'O Allah, I ask You to guide me by Your knowledge and to empower me by Your power, and I ask You of Your great bounty: You are able and I am not; You know and I do not; You know the unseen. O Allah, if You know this matter is good for me in my religion, my life and my end, then decree it for me, make it easy, and bless it. And if You know it is bad for me in my religion, my life and my end, turn it away from me and turn me away from it, decree good for me wherever it is, and make me content with it.',
    bn: 'হে আল্লাহ, আমি তোমার জ্ঞানের মাধ্যমে কল্যাণ চাই, তোমার শক্তির মাধ্যমে শক্তি চাই, আর তোমার মহান অনুগ্রহ চাই: তুমি সক্ষম, আমি অক্ষম; তুমি জানো, আমি জানি না; তুমিই অদৃশ্যের জ্ঞানী। হে আল্লাহ, যদি তুমি জানো এই কাজটি আমার দ্বীন, জীবিকা ও পরিণামের জন্য কল্যাণকর, তবে তা আমার জন্য নির্ধারণ করো, সহজ করো এবং বরকত দাও। আর যদি জানো এটি আমার দ্বীন, জীবিকা ও পরিণামের জন্য ক্ষতিকর, তবে তা আমার থেকে ফিরিয়ে দাও এবং আমাকে তা থেকে ফিরিয়ে রাখো, যেখানে কল্যাণ আছে তা আমার জন্য নির্ধারণ করো, তারপর তাতে আমাকে সন্তুষ্ট রাখো।',
    when: {
      en: 'Istikhara: pray two rak‘ahs, then say this, naming your matter at “this matter”.',
      bn: 'ইস্তিখারা: দুই রাকাত নামাজ পড়ে এটি বলুন, “এই কাজ” বলার সময় নিজের বিষয়টি মনে করুন।',
      ar: 'الاستخارة: صلِّ ركعتين ثم قل هذا وسمِّ حاجتك.',
    },
    source: 'Sahih al-Bukhari 1166, 6382',
  },
  tahajjud: {
    id: 'tahajjud',
    ar: 'اللَّهُمَّ لَكَ الْحَمْدُ، أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ، لَكَ مُلْكُ السَّمَاوَاتِ وَالْأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ، أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ، وَلَكَ الْحَمْدُ، أَنْتَ الْحَقُّ، وَوَعْدُكَ الْحَقُّ، وَلِقَاؤُكَ حَقٌّ، وَقَوْلُكَ حَقٌّ، وَالْجَنَّةُ حَقٌّ، وَالنَّارُ حَقٌّ، وَالنَّبِيُّونَ حَقٌّ، وَمُحَمَّدٌ ﷺ حَقٌّ، وَالسَّاعَةُ حَقٌّ، اللَّهُمَّ لَكَ أَسْلَمْتُ، وَبِكَ آمَنْتُ، وَعَلَيْكَ تَوَكَّلْتُ، وَإِلَيْكَ أَنَبْتُ، وَبِكَ خَاصَمْتُ، وَإِلَيْكَ حَاكَمْتُ، فَاغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ، وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ، أَنْتَ الْمُقَدِّمُ وَأَنْتَ الْمُؤَخِّرُ، لَا إِلَٰهَ إِلَّا أَنْتَ',
    tr: "Allahumma lakal-hamd, anta qayyimus-samawati wal-ardi wa man fihinn; wa lakal-hamd, laka mulkus-samawati wal-ardi wa man fihinn; wa lakal-hamd, anta nurus-samawati wal-ard; wa lakal-hamd, antal-haqq, wa wa'dukal-haqq, wa liqa'uka haqq, wa qawluka haqq, wal-jannatu haqq, wan-naru haqq, wan-nabiyyuna haqq, wa Muhammadun ﷺ haqq, was-sa'atu haqq. Allahumma laka aslamtu, wa bika amantu, wa 'alayka tawakkaltu, wa ilayka anabtu, wa bika khasamtu, wa ilayka hakamtu, faghfir li ma qaddamtu wa ma akhkhartu, wa ma asrartu wa ma a'lantu, antal-muqaddimu wa antal-mu'akhkhir, la ilaha illa ant",
    trBn: 'আল্লাহুম্মা লাকাল হামদ, আনতা কাইয়্যিমুস সামাওয়াতি ওয়াল আরদি ওয়া মান ফীহিন্না; ওয়া লাকাল হামদ, লাকা মুলকুস সামাওয়াতি ওয়াল আরদি ওয়া মান ফীহিন্না; ওয়া লাকাল হামদ, আনতা নূরুস সামাওয়াতি ওয়াল আরদ; ওয়া লাকাল হামদ, আনতাল হাক্ক, ওয়া ওয়া’দুকাল হাক্ক, ওয়া লিকাউকা হাক্ক, ওয়া কাওলুকা হাক্ক, ওয়াল জান্নাতু হাক্ক, ওয়ান নারু হাক্ক, ওয়ান নাবিয়্যূনা হাক্ক, ওয়া মুহাম্মাদুন ﷺ হাক্ক, ওয়াস সাআতু হাক্ক। আল্লাহুম্মা লাকা আসলামতু, ওয়া বিকা আমানতু, ওয়া আলাইকা তাওয়াক্কালতু, ওয়া ইলাইকা আনাবতু, ওয়া বিকা খাসামতু, ওয়া ইলাইকা হাকামতু, ফাগফির লী মা কাদ্দামতু ওয়া মা আখখারতু, ওয়া মা আসরারতু ওয়া মা আ’লানতু, আনতাল মুকাদ্দিমু ওয়া আনতাল মুআখখিরু, লা ইলাহা ইল্লা আনতা',
    en: 'O Allah, all praise is Yours: You sustain the heavens and the earth and all in them. All praise is Yours: Yours is the dominion of the heavens and the earth and all in them. All praise is Yours: You are the Light of the heavens and the earth. All praise is Yours: You are the Truth, Your promise is true, meeting You is true, Your word is true, Paradise is true, the Fire is true, the prophets are true, Muhammad ﷺ is true, and the Hour is true. O Allah, to You I submit, in You I believe, on You I rely, to You I turn, by You I argue, and to You I bring my judgment. So forgive me what I have done before and after, in secret and in the open. You bring forward and You put back. There is no god but You.',
    bn: 'হে আল্লাহ, সব প্রশংসা তোমার: তুমি আসমান, জমিন ও এর সবকিছুর ধারক। সব প্রশংসা তোমার: আসমান, জমিন ও এর সবকিছুর রাজত্ব তোমার। সব প্রশংসা তোমার: তুমি আসমান ও জমিনের নূর। সব প্রশংসা তোমার: তুমিই সত্য, তোমার প্রতিশ্রুতি সত্য, তোমার সাক্ষাৎ সত্য, তোমার কথা সত্য, জান্নাত সত্য, জাহান্নাম সত্য, নবীগণ সত্য, মুহাম্মাদ ﷺ সত্য, কিয়ামত সত্য। হে আল্লাহ, তোমার কাছেই আত্মসমর্পণ করলাম, তোমার ওপর ঈমান আনলাম, তোমার ওপর ভরসা করলাম, তোমার দিকে ফিরলাম, তোমার সাহায্যে বিতর্ক করি, তোমার কাছেই ফয়সালা চাই। অতএব আমার আগের-পরের, গোপন-প্রকাশ্য সব গুনাহ ক্ষমা করো। তুমিই অগ্রসরকারী, তুমিই পশ্চাদপসরণকারী। তুমি ছাড়া কোনো ইলাহ নেই।',
    when: { en: 'When the Prophet ﷺ rose at night for Tahajjud, he said this.', bn: 'নবী ﷺ রাতে তাহাজ্জুদের জন্য উঠলে এটি বলতেন।', ar: 'كان النبي ﷺ يقوله إذا قام من الليل يتهجد.' },
    source: 'Sahih al-Bukhari 1120',
  },
  munzal: {
    id: 'munzal',
    ar: 'رَبِّ أَنْزِلْنِي مُنْزَلًا مُبَارَكًا وَأَنْتَ خَيْرُ الْمُنْزِلِينَ',
    tr: 'Rabbi anzilni munzalam-mubarakaw-wa anta khayrul-munzilin',
    trBn: 'রব্বি আনযিলনী মুনযালাম মুবারাকাও ওয়া আনতা খাইরুল মুনযিলীন',
    en: 'My Lord, settle me in a blessed place, for You are the best to settle (us).',
    bn: 'হে আমার রব, আমাকে বরকতময় স্থানে অবতরণ করাও, তুমিই শ্রেষ্ঠ অবতরণকারী।',
    when: {
      en: 'Nuh (AS) was told to say it — for a blessed home and a good place to settle.',
      bn: 'নূহ (আ.)-কে এটি বলতে বলা হয়েছিল — বরকতময় ঘর ও ভালো আবাসের জন্য।',
      ar: 'أُمر نوح عليه السلام أن يقوله — لمنزل مبارك.',
    },
    source: 'Quran 23:29',
  },
};

export type Feeling = { id: string; name: L10n; keys: string; duas: string[]; note?: L10n };

const HELP_NOTE: L10n = {
  en: 'If this feeling stays, or you think of hurting yourself, please talk to someone you trust or a doctor today. Seeking help is also tawakkul.',
  bn: 'এই অনুভূতি যদি থেকে যায়, বা নিজের ক্ষতির কথা মনে আসে, আজই কোনো বিশ্বস্ত মানুষ বা ডাক্তারের সাথে কথা বলুন। সাহায্য চাওয়াও তাওয়াক্কুল।',
  ar: 'إن دام هذا الشعور أو خطر لك إيذاء نفسك فتحدّث اليوم مع من تثق به أو مع طبيب. طلب العون من التوكل أيضًا.',
};

/** search words cover English, Bangla (both scripts people type) and Arabic */
export const FEELINGS: Feeling[] = [
  {
    id: 'sad',
    name: { en: 'Sad', bn: 'মন খারাপ', ar: 'حزين' },
    keys: 'sad sadness depressed depression down unhappy cry crying heartbroken upset low mon kharap dukkho দুঃখ মন খারাপ কষ্ট কান্না বিষণ্ণ ডিপ্রেশন ডিপ্রেসড হতাশ حزن حزين اكتئاب',
    duas: ['yaqub', 'anxiety', 'yunus', 'ya_hayyu'],
    note: HELP_NOTE,
  },
  {
    id: 'anxious',
    name: { en: 'Anxious or worried', bn: 'দুশ্চিন্তা ও টেনশন', ar: 'قلق' },
    keys: 'anxious anxiety worried worry stress stressed nervous overthinking panic restless future tension chinta দুশ্চিন্তা চিন্তা টেনশন অস্থির উদ্বেগ স্ট্রেস قلق هم توتر',
    duas: ['anxiety', 'hasbiyallah', 'karb', 'ya_hayyu'],
  },
  {
    id: 'hopeless',
    name: { en: 'Hopeless or empty', bn: 'হতাশ ও শূন্য', ar: 'يائس' },
    keys: 'hopeless depressed depression empty lost give up tired of life numb worthless hotash হতাশ হতাশা আশাহীন শূন্য ক্লান্ত ডিপ্রেশন يأس يائس فراغ',
    duas: ['yunus', 'karb', 'ya_hayyu', 'hasbiyallah'],
    note: HELP_NOTE,
  },
  {
    id: 'angry',
    name: { en: 'Angry', bn: 'রাগ', ar: 'غاضب' },
    keys: 'angry anger mad rage furious frustrated irritated annoyed rag রাগ রাগান্বিত বিরক্ত ক্ষোভ غضب غاضب',
    duas: ['anger'],
  },
  {
    id: 'afraid',
    name: { en: 'Afraid', bn: 'ভয়', ar: 'خائف' },
    keys: 'afraid fear scared frightened danger enemy unsafe dark bhoy ভয় আতঙ্ক শঙ্কা বিপদ خوف خائف',
    duas: ['hasbunallah', 'new_place', 'hasbiyallah'],
  },
  {
    id: 'sick',
    name: { en: 'Sick or in pain', bn: 'অসুস্থ বা ব্যথা', ar: 'مريض' },
    keys: 'sick ill illness pain hurt fever disease hospital headache healing cure osustho অসুস্থ অসুখ ব্যথা জ্বর রোগ হাসপাতাল مرض مريض ألم شفاء',
    duas: ['shifa', 'pain', 'ayyub', 'visit_sick'],
  },
  {
    id: 'grief',
    name: { en: 'Lost someone or something', bn: 'প্রিয় কিছু হারিয়েছি', ar: 'فقدان' },
    keys: 'grief death died loss lost someone funeral mourning passed away bereaved shok মৃত্যু শোক হারানো মারা গেছে ইন্তেকাল مصيبة وفاة فقد',
    duas: ['calamity', 'sabr', 'yaqub'],
  },
  {
    id: 'guilty',
    name: { en: 'Guilty, I made a mistake', bn: 'অনুতপ্ত, ভুল করেছি', ar: 'نادم' },
    keys: 'guilty guilt sin sinned regret sorry mistake shame repent tawbah forgive forgiveness gunah গুনাহ পাপ অনুতপ্ত ভুল লজ্জা তওবা ক্ষমা ذنب توبة ندم استغفار',
    duas: ['sayyid', 'adam', 'yunus', 'astaghfirullah'],
  },
  {
    id: 'money',
    name: { en: 'Money worries or debt', bn: 'টাকার চিন্তা ও ঋণ', ar: 'دَين ورزق' },
    keys: 'money debt loan poor poverty job work rizq income broke bills taka rin টাকা ঋণ ধার চাকরি রিজিক অভাব দারিদ্র্য দেনা دين رزق فقر عمل',
    duas: ['debt', 'musa_dua', 'anxiety'],
  },
  {
    id: 'lonely',
    name: { en: 'Lonely', bn: 'একা লাগছে', ar: 'وحيد' },
    keys: 'lonely alone loneliness isolated nobody friendless left out eka একা নিঃসঙ্গ একাকী কেউ নেই وحدة وحيد',
    duas: ['zakariya', 'musa_dua', 'yaqub'],
  },
  {
    id: 'grateful',
    name: { en: 'Happy and grateful', bn: 'খুশি ও কৃতজ্ঞ', ar: 'شاكر' },
    keys: 'happy grateful thankful blessed joy good news success khushi shukriya খুশি শুকরিয়া কৃতজ্ঞ আনন্দ সুখবর সফল شكر سعيد فرح',
    duas: ['shukr', 'alhamdulillah'],
  },
  {
    id: 'confused',
    name: { en: 'Confused, need guidance', bn: 'দ্বিধা, পথ চাই', ar: 'حائر' },
    keys: 'confused confusion decision choose guidance doubt lost direction unsure dwidha বিভ্রান্ত সিদ্ধান্ত দ্বিধা পথ হেদায়েত সন্দেহ حيرة هداية',
    duas: ['huda', 'muqallib', 'sharh_sadr'],
  },
  {
    id: 'exam',
    name: { en: 'Exam or big task ahead', bn: 'পরীক্ষা বা বড় কাজ', ar: 'امتحان' },
    keys: 'exam test study studies interview presentation speech nervous result school university porikkha পরীক্ষা পড়া পড়াশোনা ইন্টারভিউ রেজাল্ট امتحان دراسة',
    duas: ['sharh_sadr', 'rabbi_zidni'],
  },
  {
    id: 'hardship',
    name: { en: 'Going through hardship', bn: 'কঠিন সময় যাচ্ছে', ar: 'شدة' },
    keys: 'hardship hard difficult struggle problem trial test patience overwhelmed tired bipod কঠিন বিপদ সমস্যা পরীক্ষা ধৈর্য সবর ক্লান্ত شدة بلاء صبر',
    duas: ['sabr', 'karb', 'hasbiyallah', 'ayyub'],
  },
  {
    id: 'family',
    name: { en: 'For my family', bn: 'পরিবারের জন্য', ar: 'لأهلي' },
    keys: 'family parents mother father mom dad children kids spouse wife husband marriage poribar পরিবার মা বাবা সন্তান স্বামী স্ত্রী বিয়ে أهل والدين أولاد',
    duas: ['parents', 'family_dua'],
  },
  {
    id: 'weak_iman',
    name: { en: 'My iman feels weak', bn: 'ঈমান দুর্বল লাগছে', ar: 'ضعف الإيمان' },
    keys: 'weak faith iman lazy laziness distant far from allah prayer motivation doubt iman ঈমান দুর্বল অলস অলসতা নামাজে মন নেই إيمان كسل',
    duas: ['muqallib', 'huda', 'anxiety'],
  },
  {
    id: 'work',
    name: { en: 'Work or looking for a job', bn: 'কাজ বা চাকরি খুঁজছি', ar: 'عمل ووظيفة' },
    keys: 'work job career office boss interview unemployed jobless business rizq chakri kaj চাকরি কাজ অফিস ব্যবসা বেকার ইন্টারভিউ রিজিক عمل وظيفة رزق',
    duas: ['musa_dua', 'rabbana_atina', 'debt'],
  },
  {
    id: 'decision',
    name: { en: 'A big decision', bn: 'বড় সিদ্ধান্ত নিতে হবে', ar: 'قرار مهم' },
    keys: 'decision decide choice choose istikhara marriage proposal job offer siddhanto সিদ্ধান্ত ইস্তিখারা বাছাই استخارة قرار',
    duas: ['istikhara', 'huda'],
  },
  {
    id: 'wronged',
    name: { en: 'Wronged or treated unfairly', bn: 'অন্যায়ের শিকার', ar: 'مظلوم' },
    keys: 'wronged unfair injustice oppressed bullied cheated betrayed abused zulm onnay অন্যায় জুলুম অত্যাচার প্রতারণা ঠকানো ظلم مظلوم',
    duas: ['nuh', 'hasbunallah', 'hasbiyallah'],
  },
  {
    id: 'envy',
    name: { en: 'Jealous or bitter', bn: 'হিংসা বা মনে ক্ষোভ', ar: 'حسد وغل' },
    keys: 'jealous jealousy envy envious bitter grudge hate resentment hingsha হিংসা ঈর্ষা বিদ্বেষ ক্ষোভ حسد غل حقد',
    duas: ['ghill', 'anger'],
  },
  {
    id: 'lazy',
    name: { en: 'Lazy, no motivation', bn: 'অলসতা, মন বসছে না', ar: 'كسل' },
    keys: 'lazy laziness motivation procrastinate procrastination unproductive tired focus olosh অলস অলসতা মনোযোগ ক্লান্ত كسل عجز',
    duas: ['anxiety', 'sharh_sadr'],
  },
  {
    id: 'death',
    name: { en: 'Thinking about death', bn: 'মৃত্যুর কথা ভাবছি', ar: 'تفكر في الموت' },
    keys: 'death die dying grave akhirah afterlife end good ending mrityu মৃত্যু কবর আখিরাত শেষ موت خاتمة قبر',
    duas: ['good_end', 'muqallib'],
  },
  {
    id: 'protection',
    name: { en: 'Protection from harm', bn: 'বিপদ ও ক্ষতি থেকে সুরক্ষা', ar: 'الحفظ من الشر' },
    keys: 'protection protect harm evil eye nazar jinn black magic safe safety hifazat সুরক্ষা নজর বদনজর জিন জাদু নিরাপত্তা حفظ عين حسد سحر',
    duas: ['bismillah_protect', 'new_place', 'hasbiyallah'],
  },
  {
    id: 'storm',
    name: { en: 'Storm, wind or thunder', bn: 'ঝড়, বাতাস বা বজ্রপাত', ar: 'ريح ومطر' },
    keys: 'storm wind thunder lightning rain cyclone flood weather jhor ঝড় বাতাস বজ্রপাত বৃষ্টি ঘূর্ণিঝড় বন্যা ريح مطر عاصفة رعد',
    duas: ['wind_storm', 'rain'],
  },
  {
    id: 'travel',
    name: { en: 'Travelling', bn: 'সফরে আছি', ar: 'سفر' },
    keys: 'travel travelling journey trip car bus train plane flight safor ভ্রমণ সফর যাত্রা গাড়ি বাস ট্রেন বিমান سفر رحلة',
    duas: ['ride_vehicle', 'new_place'],
  },
  {
    id: 'leaving',
    name: { en: 'Leaving home', bn: 'ঘর থেকে বের হচ্ছি', ar: 'الخروج من البيت' },
    keys: 'leaving home going out outside leave house ber বের বাইরে ঘর থেকে خروج البيت',
    duas: ['leave_home', 'bismillah_protect'],
  },
  {
    id: 'sleep',
    name: { en: 'Going to sleep or can’t sleep', bn: 'ঘুমাতে যাচ্ছি বা ঘুম আসছে না', ar: 'النوم' },
    keys: 'sleep sleeping bed night insomnia cant sleep nightmare bad dream ghum ঘুম ঘুমাতে অনিদ্রা দুঃস্বপ্ন রাত نوم أرق',
    duas: ['bed', 'before_sleep'],
  },
  {
    id: 'eating',
    name: { en: 'Eating a meal', bn: 'খাবার খাচ্ছি', ar: 'الطعام' },
    keys: 'eat eating food meal lunch dinner breakfast khabar খাবার খাওয়া ভাত নাস্তা طعام أكل',
    duas: ['before_eating', 'after_eating'],
  },
  {
    id: 'masjid',
    name: { en: 'Going to the masjid', bn: 'মসজিদে যাচ্ছি', ar: 'المسجد' },
    keys: 'masjid mosque prayer salah jamaah mosjid মসজিদ নামাজ জামাত مسجد صلاة',
    duas: ['enter_masjid', 'leave_masjid'],
  },
  {
    id: 'visit_sick',
    name: { en: 'Visiting someone sick', bn: 'অসুস্থকে দেখতে যাচ্ছি', ar: 'عيادة المريض' },
    keys: 'visit sick hospital patient friend relative dekhte রোগী হাসপাতাল দেখতে অসুস্থ عيادة مريض',
    duas: ['visit_sick', 'shifa'],
  },
  {
    id: 'marriage',
    name: { en: 'Marriage', bn: 'বিয়ে ও দাম্পত্য', ar: 'الزواج' },
    keys: 'marriage married wedding spouse wife husband couple biye বিয়ে বিবাহ স্বামী স্ত্রী দাম্পত্য زواج عرس',
    duas: ['newlywed', 'family_dua'],
  },
  {
    id: 'children',
    name: { en: 'Wishing for children', bn: 'সন্তানের আশায়', ar: 'طلب الولد' },
    keys: 'children child baby pregnant pregnancy infertility kids sontan সন্তান বাচ্চা গর্ভ ولد ذرية حمل',
    duas: ['dhurriyya', 'zakariya'],
  },
  {
    id: 'happy',
    name: { en: 'Happy — good news', bn: 'খুশি — ভালো খবর', ar: 'سعيد — خبر سار' },
    keys: 'happy joy glad good news success result passed promotion khushi alhamdulillah খুশি আনন্দ সুখবর ভালো খবর পাস সফল فرح سعيد بشرى نجاح',
    duas: ['good_news', 'shukr', 'alhamdulillah'],
  },
  {
    id: 'disappointed',
    name: { en: 'Disappointed — plans fell through', bn: 'হতাশ — পরিকল্পনা ভেস্তে গেছে', ar: 'خيبة أمل' },
    keys: 'disappointed failed fail rejected bad news plan fell through hotash fail হতাশ ব্যর্থ খারাপ খবর ফেল প্রত্যাখ্যান خيبة فشل رفض',
    duas: ['bad_news', 'sabr', 'hasbiyallah'],
  },
  {
    id: 'overwhelmed',
    name: { en: 'Overwhelmed — too much to do', bn: 'কাজের চাপে দিশেহারা', ar: 'ضغط العمل' },
    keys: 'overwhelmed stress stressed pressure deadline busy too much hard task chap kaj চাপ কাজের চাপ ব্যস্ত কঠিন কাজ ডেডলাইন ضغط مهمة صعبة',
    duas: ['hard_task', 'sharh_sadr', 'hasbunallah'],
  },
  {
    id: 'lost_something',
    name: { en: 'Lost something precious', bn: 'প্রিয় কিছু হারিয়েছি', ar: 'فقدت شيئًا عزيزًا' },
    keys: 'lost loss broke broken damaged stolen harano হারানো হারিয়ে গেছে ভেঙে গেছে চুরি ক্ষতি فقدت ضاع سرق مصيبة',
    duas: ['calamity', 'sabr'],
  },
  {
    id: 'saw_suffering',
    name: { en: 'Seeing someone suffer', bn: 'কাউকে কষ্টে দেখলে', ar: 'رؤية مبتلى' },
    keys: 'suffering disabled poor afflicted beggar seeing someone hurt kosto কষ্টে অসহায় প্রতিবন্ধী গরিব ভিক্ষুক مبتلى فقير',
    duas: ['seeing_afflicted', 'charity'],
  },
  {
    id: 'graves',
    name: { en: 'Visiting the graves', bn: 'কবর জিয়ারত', ar: 'زيارة القبور' },
    keys: 'grave graves graveyard cemetery ziyarat kobor কবর কবরস্থান জিয়ারত قبر مقبرة زيارة',
    duas: ['graves', 'good_end'],
  },
  {
    id: 'farewell',
    name: { en: 'Someone is travelling away', bn: 'কেউ সফরে যাচ্ছে', ar: 'توديع مسافر' },
    keys: 'farewell goodbye bye leaving abroad flight airport someone travelling bidai বিদায় বিদেশ সফর এয়ারপোর্ট وداع مسافر سفر',
    duas: ['traveller_farewell'],
  },
  {
    id: 'thankful_person',
    name: { en: 'Thanking someone who helped', bn: 'কেউ উপকার করলে', ar: 'شكر من أحسن إليك' },
    keys: 'thank you thanks helped favour gift kindness jazakallah dhonnobad ধন্যবাদ উপকার সাহায্য উপহার জাযাকাল্লাহ شكر جزاك الله معروف',
    duas: ['jazak'],
  },
  {
    id: 'love_allah',
    name: { en: 'Loving someone for Allah', bn: 'আল্লাহর জন্য ভালোবাসা', ar: 'الحب في الله' },
    keys: 'love friend brother sister brotherhood love for allah bhalobasha বন্ধু ভাই বোন ভালোবাসা ভ্রাতৃত্ব أحبك في الله أخوة',
    duas: ['love_for_allah'],
  },
  {
    id: 'gathering',
    name: { en: 'After a gathering or chat', bn: 'আড্ডা বা মজলিসের পর', ar: 'بعد المجلس' },
    keys: 'gathering meeting chat gossip backbiting talk adda majlis আড্ডা মজলিস গীবত গল্প আলাপ مجلس غيبة كفارة',
    duas: ['kaffarah', 'astaghfirullah'],
  },
  {
    id: 'admire',
    name: { en: 'Admiring something — evil eye', bn: 'কিছু পছন্দ হলে — বদনজর', ar: 'الإعجاب — العين' },
    keys: 'evil eye nazar admire beautiful mashallah jealous eye bodnojor বদনজর নজর মাশাআল্লাহ সুন্দর عين حسد ما شاء الله',
    duas: ['mashallah', 'bismillah_protect'],
  },
  {
    id: 'rain_weather',
    name: { en: 'Rain and weather', bn: 'বৃষ্টি ও আবহাওয়া', ar: 'المطر والطقس' },
    keys: 'rain raining flood thunder lightning weather brishti বৃষ্টি বন্যা বজ্র মেঘ আবহাওয়া مطر فيضان رعد',
    duas: ['rain', 'thunder', 'rain_stop'],
  },
  {
    id: 'guests',
    name: { en: 'Having guests', bn: 'মেহমান এলে', ar: 'استقبال الضيوف' },
    keys: 'guests guest visitors hosting dawat invitation mehman মেহমান অতিথি দাওয়াত ضيف ضيوف دعوة',
    duas: ['guest_dua', 'after_eating'],
  },
  {
    id: 'new_clothes',
    name: { en: 'Wearing something new', bn: 'নতুন কাপড় পরলে', ar: 'لبس ثوب جديد' },
    keys: 'new clothes dress shirt wear outfit eid clothes notun kapor নতুন কাপড় জামা পোশাক ثوب جديد لباس',
    duas: ['new_clothes', 'wear_clothes'],
  },
  {
    id: 'adhan',
    name: { en: 'Hearing the adhan', bn: 'আযান শুনলে', ar: 'سماع الأذان' },
    keys: 'adhan azan athan call to prayer muezzin ajan আযান আজান মুয়াজ্জিন أذان مؤذن',
    duas: ['after_adhan'],
  },
  {
    id: 'after_salah',
    name: { en: 'After the prayer', bn: 'নামাজের পর', ar: 'بعد الصلاة' },
    keys: 'after prayer salah namaz finished tasbih after salam namajer por নামাজের পর সালাম তাসবিহ بعد الصلاة أذكار',
    duas: ['antas_salam', 'astaghfirullah', 'muqim_salah'],
  },
  {
    id: 'market',
    name: { en: 'Going to the market', bn: 'বাজারে গেলে', ar: 'دخول السوق' },
    keys: 'market shopping shop mall bazar bajar বাজার শপিং দোকান মার্কেট سوق تسوق',
    duas: ['enter_market'],
  },
  {
    id: 'rizq',
    name: { en: 'Looking for a job or income', bn: 'চাকরি বা রিজিকের খোঁজে', ar: 'طلب الرزق والعمل' },
    keys: 'job jobless unemployed income rizq rizik salary interview chakri চাকরি বেকার রিজিক আয় ইন্টারভিউ বেতন رزق عمل وظيفة',
    duas: ['work_rizq', 'musa_dua', 'debt'],
  },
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

/**
 * Turn a reference — "Quran 21:87; Sahih al-Bukhari 6346", or a short one in running text
 * like "(Bukhari 1969)" — into links to quran.com and sunnah.com. A source those sites do not
 * carry (Musnad Ahmad, the Muwatta, Ibn Hibban…) gets a search on dorar.net, the hadith
 * encyclopaedia, for the dua's Arabic text, so every dua can be checked at a source.
 */
export function sourceLinks(source: string, arabic?: string): { label: string; url: string }[] {
  const out: { label: string; url: string }[] = [];
  const add = (label: string, url: string) => out.some((x) => x.url === url) || out.push({ label, url });
  for (const m of source.matchAll(/Qur(?:’|')?an (\d+):(\d+)/g)) add(`Quran ${m[1]}:${m[2]}`, `https://quran.com/${m[1]}/${m[2]}`);
  const books: [RegExp, string, string][] = [
    [/(?:Sahih al-)?Bukhari (\d+)/g, 'bukhari', 'Bukhari'],
    [/(?:Sahih )?Muslim (\d+)/g, 'muslim', 'Muslim'],
    [/(?:Jami at-)?Tirmidhi (\d+)/g, 'tirmidhi', 'Tirmidhi'],
    [/(?:Sunan Abi Dawud|Abu Dawud) (\d+)/g, 'abudawud', 'Abu Dawud'],
    [/(?:Sunan )?Ibn Majah (\d+)/g, 'ibnmajah', 'Ibn Majah'],
    [/(?:Sunan )?an-Nasa'?i (\d+)/g, 'nasai', "an-Nasa'i"],
  ];
  for (const [re, slug, name] of books) for (const m of source.matchAll(re)) add(`${name} ${m[1]}`, `https://sunnah.com/${slug}:${m[1]}`);
  if (!out.length && arabic) {
    const named: [RegExp, string][] = [
      [/Ahmad (\d+)/, 'Ahmad'],
      [/Muwatta ([\d/]+)/, 'Muwatta'],
      [/Ibn Hibban (\d+)/, 'Ibn Hibban'],
      [/Ibn Abi Shaybah (\d+)/, 'Ibn Abi Shaybah'],
      [/Fath al-Bari ([\d/]+)/, 'Fath al-Bari'],
    ];
    const hit = named.map(([re, nm]) => [re.exec(source), nm] as const).find(([m]) => m);
    const label = hit ? `${hit[1]} ${hit[0]![1]}` : source.split(/[(;]/)[0].trim().slice(0, 24);
    const q = arabic
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      .split(/\s+/)
      .slice(0, 8)
      .join(' ');
    add(`${label} · dorar.net`, `https://dorar.net/hadith/search?q=${encodeURIComponent(q)}`);
  }
  return out;
}
