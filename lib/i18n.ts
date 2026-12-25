export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: unknown): v is Locale => locales.includes(v as Locale);
export const dirOf = (l: Locale) => (l === 'ar' ? 'rtl' : 'ltr');

type Forms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
/** Picks the plural form for n; "#" becomes the number. Digits stay 0-9 in both languages. */
export const plural = (l: Locale, n: number, forms: Forms) =>
  (forms[new Intl.PluralRules(l).select(n)] ?? forms.other).replace('#', String(n));

const en = {
  nav: { main: 'Main', home: 'Home', library: 'Library', channels: 'Channels', settings: 'Settings' },
  common: { back: 'Back', save: 'Save', saved: 'Saved', copy: 'Copy link', copied: 'Copied', signOut: 'Sign out', language: 'Language' },
  login: {
    title: 'Sign in to Rill', intro: 'The videos your family chooses, in one calm place.',
    email: 'Email', send: 'Email me a code', sentTo: 'We sent a code to', code: 'Code from the email',
    verify: 'Sign in', other: 'Use a different email', resend: 'Send a new code',
  },
  welcome: {
    createTitle: 'Set up your family', joinTitle: 'Join your family',
    joinIntro: 'You have an invite. Choose the name your family will see.',
    name: 'Your name', family: 'Family name', create: 'Create family', join: 'Join family', signedInAs: 'Signed in as',
  },
  home: { title: 'Home', empty: 'New videos from your channels will show up here once YouTube is connected.', action: 'See tracked channels' },
  library: { title: 'Library', familyTopics: 'Family topics', myTopics: 'My topics', noSubtopics: 'No subtopics', emptyTopic: 'Nothing filed here yet.', subtopics: 'Subtopics' },
  channels: { title: 'Channels', waiting: 'Details arrive with the first YouTube sync', empty: 'No channels tracked yet.', family: 'Family' },
  settings: {
    you: 'You', theme: 'Appearance', system: 'Match device', light: 'Light', dark: 'Dark',
    familyHeading: 'Family', members: 'Members', admin: 'Admin', member: 'Member', youTag: 'you',
    makeAdmin: 'Make admin', makeMember: 'Make member',
    invites: 'Invites', inviteEmail: 'Email of the person to invite', invite: 'Create invite link',
    inviteReady: 'Send this link yourself. It works once, for 7 days, and only for', pending: 'Waiting to join', expired: 'Expired', removeInvite: 'Cancel invite',
    privacy: 'Your watch history and saved videos are visible only to you. Family admins can’t see them.',
  },
  errors: {
    email: 'Enter a valid email address.', code: 'That code is wrong or has expired. Try again or send a new one.',
    wait: 'Too many tries. Wait a minute, then try again.', name: 'Enter a name of up to 60 characters.',
    family: 'Enter a family name of up to 80 characters.', inviteOnly: 'Rill is invite-only. Ask a family admin for an invite link.',
    invite: 'This invite doesn’t work for this account. It may have expired, been used, or been sent to another email.',
    lastAdmin: 'A family needs at least one admin.', generic: 'Something went wrong. Nothing was changed; please try again.',
    pageTitle: 'This page didn’t load', retry: 'Try again', notFound: 'We couldn’t find that page.', goHome: 'Go to Home',
  },
};
export type Dict = typeof en;
export type ErrorKey = keyof Dict['errors'];

const ar: Dict = {
  nav: { main: 'القائمة الرئيسية', home: 'الرئيسية', library: 'المكتبة', channels: 'القنوات', settings: 'الإعدادات' },
  common: { back: 'رجوع', save: 'حفظ', saved: 'تم الحفظ', copy: 'نسخ الرابط', copied: 'تم النسخ', signOut: 'تسجيل الخروج', language: 'اللغة' },
  login: {
    title: 'الدخول إلى Rill', intro: 'الفيديوهات التي تختارها عائلتك، في مكان واحد هادئ.',
    email: 'البريد الإلكتروني', send: 'أرسل لي رمزًا', sentTo: 'أرسلنا رمزًا إلى', code: 'الرمز الموجود في الرسالة',
    verify: 'دخول', other: 'استخدام بريد آخر', resend: 'إرسال رمز جديد',
  },
  welcome: {
    createTitle: 'أنشئ مساحة عائلتك', joinTitle: 'انضم إلى عائلتك',
    joinIntro: 'لديك دعوة. اختر الاسم الذي سيراه أفراد عائلتك.',
    name: 'اسمك', family: 'اسم العائلة', create: 'إنشاء العائلة', join: 'انضمام', signedInAs: 'مسجل الدخول بحساب',
  },
  home: { title: 'الرئيسية', empty: 'ستظهر هنا الفيديوهات الجديدة من قنواتك بعد ربط YouTube.', action: 'عرض القنوات المتابَعة' },
  library: { title: 'المكتبة', familyTopics: 'مواضيع العائلة', myTopics: 'مواضيعي', noSubtopics: 'لا مواضيع فرعية', emptyTopic: 'لا شيء هنا بعد.', subtopics: 'المواضيع الفرعية' },
  channels: { title: 'القنوات', waiting: 'تصل التفاصيل مع أول مزامنة مع YouTube', empty: 'لا قنوات متابَعة بعد.', family: 'العائلة' },
  settings: {
    you: 'أنت', theme: 'المظهر', system: 'مثل الجهاز', light: 'فاتح', dark: 'داكن',
    familyHeading: 'العائلة', members: 'الأفراد', admin: 'مشرف', member: 'عضو', youTag: 'أنت',
    makeAdmin: 'ترقية إلى مشرف', makeMember: 'تحويل إلى عضو',
    invites: 'الدعوات', inviteEmail: 'بريد الشخص المدعو', invite: 'إنشاء رابط دعوة',
    inviteReady: 'أرسل هذا الرابط بنفسك. يعمل مرة واحدة خلال 7 أيام، وفقط للحساب', pending: 'بانتظار الانضمام', expired: 'منتهية', removeInvite: 'إلغاء الدعوة',
    privacy: 'سجل مشاهدتك وفيديوهاتك المحفوظة لا يراها أحد غيرك، ولا حتى مشرفو العائلة.',
  },
  errors: {
    email: 'أدخل بريدًا إلكترونيًا صحيحًا.', code: 'الرمز غير صحيح أو انتهت صلاحيته. حاول مجددًا أو اطلب رمزًا جديدًا.',
    wait: 'محاولات كثيرة. انتظر دقيقة ثم حاول مجددًا.', name: 'أدخل اسمًا لا يزيد على 60 حرفًا.',
    family: 'أدخل اسمًا للعائلة لا يزيد على 80 حرفًا.', inviteOnly: 'الدخول إلى Rill بالدعوة فقط. اطلب رابط دعوة من مشرف العائلة.',
    invite: 'هذه الدعوة لا تعمل مع هذا الحساب. ربما انتهت أو استُخدمت أو أُرسلت إلى بريد آخر.',
    lastAdmin: 'تحتاج العائلة إلى مشرف واحد على الأقل.', generic: 'حدث خطأ ولم يتغير شيء. حاول مجددًا.',
    pageTitle: 'لم يتم تحميل الصفحة', retry: 'إعادة المحاولة', notFound: 'لم نجد هذه الصفحة.', goHome: 'إلى الرئيسية',
  },
};

export const dict = (l: Locale): Dict => (l === 'ar' ? ar : en);
export const subtopicCount = (l: Locale, n: number) => n === 0 ? dict(l).library.noSubtopics : l === 'ar'
  ? plural(l, n, { one: 'موضوع فرعي واحد', two: 'موضوعان فرعيان', few: '# مواضيع فرعية', many: '# موضوعًا فرعيًا', other: '# موضوع فرعي' })
  : plural(l, n, { one: '# subtopic', other: '# subtopics' });
