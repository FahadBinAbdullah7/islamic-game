import type { L10n } from '@/lib/i18n';
import type { ArtKind, TimeOfDay } from './scenes';

export type ChoiceOption = { id: string; art: ArtKind; label: L10n; hint: L10n; scenes: string[] };
export type Choice = { id: string; time: TimeOfDay; art: ArtKind; prompt: L10n; options: ChoiceOption[] };

const c = (x: Choice) => x;

/** The forks in the day. The player picks one option; its scenes play next. */
export const CHOICES: Record<string, Choice> = {
  morning: c({
    id: 'morning',
    time: 'morning',
    art: 'street',
    prompt: { en: 'A new morning. Where are you heading?', bn: 'নতুন সকাল। কোথায় যাবেন?', ar: 'صباح جديد. إلى أين تتجه؟' },
    options: [
      {
        id: 'work',
        art: 'office',
        scenes: ['leave', 'ride', 'work'],
        label: { en: 'To work', bn: 'কাজে', ar: 'إلى العمل' },
        hint: { en: 'Earn a halal living', bn: 'হালাল রিজিকের খোঁজে', ar: 'طلبًا للرزق الحلال' },
      },
      {
        id: 'school',
        art: 'school',
        scenes: ['leave', 'ride', 'school'],
        label: { en: 'To school', bn: 'স্কুলে', ar: 'إلى المدرسة' },
        hint: { en: 'Seek beneficial knowledge', bn: 'উপকারী জ্ঞানের খোঁজে', ar: 'طلبًا للعلم النافع' },
      },
      {
        id: 'home',
        art: 'family',
        scenes: ['help_home'],
        label: { en: 'Stay home', bn: 'বাড়িতে থাকি', ar: 'أبقى في البيت' },
        hint: { en: 'Help your family', bn: 'পরিবারকে সাহায্য করুন', ar: 'أعِن أهلك' },
      },
      {
        id: 'travel',
        art: 'bus',
        scenes: ['leave', 'journey', 'arrive'],
        label: { en: 'Go on a journey', bn: 'সফরে যাই', ar: 'أسافر' },
        hint: { en: 'A road to somewhere new', bn: 'নতুন কোথাও যাওয়ার পথ', ar: 'طريق إلى مكان جديد' },
      },
      {
        id: 'business',
        art: 'market',
        scenes: ['leave', 'market'],
        label: { en: 'Open my shop', bn: 'দোকান খুলি', ar: 'أفتح متجري' },
        hint: { en: 'Trade with honesty', bn: 'সততার সাথে ব্যবসা', ar: 'تجارة بصدق' },
      },
      {
        id: 'study',
        art: 'school',
        scenes: ['study_home'],
        label: { en: 'Study at home', bn: 'বাড়িতে পড়াশোনা', ar: 'أذاكر في البيت' },
        hint: { en: 'Exams are coming', bn: 'সামনে পরীক্ষা', ar: 'الامتحانات قادمة' },
      },
    ],
  }),
  midday: c({
    id: 'midday',
    time: 'day',
    art: 'street',
    prompt: { en: 'The sun is high. What will you do?', bn: 'সূর্য মাথার উপরে। কী করবেন?', ar: 'الشمس في كبد السماء. ماذا ستفعل؟' },
    options: [
      {
        id: 'lunch',
        art: 'meal',
        scenes: ['eat', 'ate'],
        label: { en: 'Have lunch', bn: 'দুপুরের খাবার', ar: 'الغداء' },
        hint: { en: 'Eat with gratitude', bn: 'কৃতজ্ঞতার সাথে খান', ar: 'كُل شاكرًا' },
      },
      {
        id: 'market',
        art: 'market',
        scenes: ['market'],
        label: { en: 'Go to the market', bn: 'বাজারে যাই', ar: 'إلى السوق' },
        hint: { en: 'Remember Allah where people forget', bn: 'যেখানে মানুষ ভোলে, সেখানে স্মরণ', ar: 'اذكر الله حيث يغفل الناس' },
      },
      {
        id: 'masjid',
        art: 'masjid_in',
        scenes: ['masjid'],
        label: { en: 'Dhuhr at the masjid', bn: 'মসজিদে যোহর', ar: 'الظهر في المسجد' },
        hint: { en: 'Walk to the house of Allah', bn: 'আল্লাহর ঘরের দিকে', ar: 'امشِ إلى بيت الله' },
      },
      {
        id: 'nap',
        art: 'bed',
        scenes: ['nap'],
        label: { en: 'A short rest', bn: 'একটু বিশ্রাম', ar: 'راحة قصيرة' },
        hint: { en: 'Strength for the afternoon', bn: 'বিকেলের জন্য শক্তি', ar: 'قوة لما بعد الظهر' },
      },
      {
        id: 'call',
        art: 'family',
        scenes: ['call_parents'],
        label: { en: 'Call my parents', bn: 'মা-বাবাকে ফোন', ar: 'أتصل بوالديّ' },
        hint: { en: 'Five minutes that matter', bn: 'পাঁচ মিনিট, অনেক মূল্যবান', ar: 'خمس دقائق ثمينة' },
      },
    ],
  }),
  afternoon: c({
    id: 'afternoon',
    time: 'day',
    art: 'park',
    prompt: { en: 'The afternoon is yours.', bn: 'বিকেলটা আপনার।', ar: 'العصر لك.' },
    options: [
      {
        id: 'sick',
        art: 'sickbed',
        scenes: ['visit_sick'],
        label: { en: 'Visit a sick friend', bn: 'অসুস্থ বন্ধুকে দেখতে', ar: 'عيادة صديق مريض' },
        hint: { en: 'Angels pray for the visitor', bn: 'ফেরেশতারা দোয়া করেন', ar: 'تصلّي عليه الملائكة' },
      },
      {
        id: 'park',
        art: 'park',
        scenes: ['park'],
        label: { en: 'Walk in the park', bn: 'পার্কে হাঁটা', ar: 'نزهة في الحديقة' },
        hint: { en: 'Clouds are gathering…', bn: 'মেঘ জমছে…', ar: 'الغيوم تتجمع…' },
      },
      {
        id: 'friends',
        art: 'friends',
        scenes: ['friends'],
        label: { en: 'Sit with friends', bn: 'বন্ধুদের সাথে বসা', ar: 'مجلس الأصدقاء' },
        hint: { en: 'Good company, good words', bn: 'ভালো সঙ্গ, ভালো কথা', ar: 'صحبة طيبة وكلمة طيبة' },
      },
      {
        id: 'errand',
        art: 'street',
        scenes: ['windstorm', 'shelter'],
        label: { en: 'Run an errand in town', bn: 'শহরে একটা কাজে', ar: 'مشوار في المدينة' },
        hint: { en: 'The wind is picking up…', bn: 'বাতাস বাড়ছে…', ar: 'الريح تشتد…' },
      },
      {
        id: 'study',
        art: 'school',
        scenes: ['study_home'],
        label: { en: 'Study or read', bn: 'পড়াশোনা', ar: 'أذاكر أو أقرأ' },
        hint: { en: 'Knowledge is a light', bn: 'জ্ঞান এক আলো', ar: 'العلم نور' },
      },
    ],
  }),
  evening: c({
    id: 'evening',
    time: 'sunset',
    art: 'home',
    prompt: { en: 'Evening falls. How will you spend it?', bn: 'সন্ধ্যা নামছে। কীভাবে কাটাবেন?', ar: 'حلّ المساء. كيف ستقضيه؟' },
    options: [
      {
        id: 'relatives',
        art: 'relatives',
        scenes: ['relatives'],
        label: { en: 'Visit relatives', bn: 'আত্মীয়ের বাড়ি', ar: 'زيارة الأقارب' },
        hint: { en: 'Keep the ties of kinship', bn: 'আত্মীয়তার বন্ধন রক্ষা', ar: 'صِلة الرحم' },
      },
      {
        id: 'walk',
        art: 'evening',
        scenes: ['evening_walk'],
        label: { en: 'Evening adhkar walk', bn: 'সন্ধ্যার যিকির', ar: 'أذكار المساء' },
        hint: { en: 'Greet the night with remembrance', bn: 'যিকিরে রাতকে স্বাগত', ar: 'استقبل الليل بالذكر' },
      },
      {
        id: 'protect',
        art: 'lantern',
        scenes: ['protect_evening'],
        label: { en: 'Guard the night', bn: 'রাতের সুরক্ষা', ar: 'حصّن ليلتك' },
        hint: { en: 'Three words of protection', bn: 'সুরক্ষার তিনটি বাক্য', ar: 'كلمات الحفظ' },
      },
      {
        id: 'family',
        art: 'family',
        scenes: ['family_time'],
        label: { en: 'Time with family', bn: 'পরিবারের সাথে সময়', ar: 'وقت مع الأهل' },
        hint: { en: 'Tea and stories at home', bn: 'চা আর গল্প', ar: 'شاي وحكايات' },
      },
    ],
  }),
  break_work: c({
    id: 'break_work',
    time: 'day',
    art: 'office',
    prompt: { en: 'Break time at work. What will you do?', bn: 'অফিসে বিরতি। কী করবেন?', ar: 'استراحة في العمل. ماذا ستفعل؟' },
    options: [
      {
        id: 'lunch',
        art: 'meal',
        scenes: ['eat', 'ate'],
        label: { en: 'Lunch', bn: 'দুপুরের খাবার', ar: 'الغداء' },
        hint: { en: 'Eat with gratitude', bn: 'কৃতজ্ঞতার সাথে খান', ar: 'كُل شاكرًا' },
      },
      {
        id: 'pray',
        art: 'masjid_in',
        scenes: ['masjid'],
        label: { en: 'Pray Dhuhr', bn: 'যোহর পড়ি', ar: 'أصلي الظهر' },
        hint: { en: 'The prayer room or the masjid nearby', bn: 'নামাজের ঘর বা কাছের মসজিদ', ar: 'المصلى أو المسجد القريب' },
      },
      {
        id: 'rest',
        art: 'bed',
        scenes: ['nap'],
        label: { en: 'Rest a little', bn: 'একটু বিশ্রাম', ar: 'أرتاح قليلًا' },
        hint: { en: 'Close your eyes for ten minutes', bn: 'দশ মিনিট চোখ বন্ধ', ar: 'أغمض عينيك عشر دقائق' },
      },
      {
        id: 'call',
        art: 'family',
        scenes: ['call_parents'],
        label: { en: 'Call my parents', bn: 'মা-বাবাকে ফোন', ar: 'أتصل بوالديّ' },
        hint: { en: 'Five minutes that matter', bn: 'পাঁচ মিনিট, অনেক মূল্যবান', ar: 'خمس دقائق ثمينة' },
      },
    ],
  }),
  break_school: c({
    id: 'break_school',
    time: 'day',
    art: 'school',
    prompt: { en: 'Break time at school. What will you do?', bn: 'স্কুলে বিরতি। কী করবেন?', ar: 'استراحة في المدرسة. ماذا ستفعل؟' },
    options: [
      {
        id: 'lunch',
        art: 'meal',
        scenes: ['eat', 'ate'],
        label: { en: 'Lunch', bn: 'দুপুরের খাবার', ar: 'الغداء' },
        hint: { en: 'Eat with gratitude', bn: 'কৃতজ্ঞতার সাথে খান', ar: 'كُل شاكرًا' },
      },
      {
        id: 'pray',
        art: 'masjid_in',
        scenes: ['masjid'],
        label: { en: 'Pray Dhuhr', bn: 'যোহর পড়ি', ar: 'أصلي الظهر' },
        hint: { en: 'The prayer room or the masjid nearby', bn: 'নামাজের ঘর বা কাছের মসজিদ', ar: 'المصلى أو المسجد القريب' },
      },
      {
        id: 'rest',
        art: 'bed',
        scenes: ['nap'],
        label: { en: 'Rest a little', bn: 'একটু বিশ্রাম', ar: 'أرتاح قليلًا' },
        hint: { en: 'Close your eyes for ten minutes', bn: 'দশ মিনিট চোখ বন্ধ', ar: 'أغمض عينيك عشر دقائق' },
      },
      {
        id: 'call',
        art: 'family',
        scenes: ['call_parents'],
        label: { en: 'Call my parents', bn: 'মা-বাবাকে ফোন', ar: 'أتصل بوالديّ' },
        hint: { en: 'Five minutes that matter', bn: 'পাঁচ মিনিট, অনেক মূল্যবান', ar: 'خمس دقائق ثمينة' },
      },
    ],
  }),
};
