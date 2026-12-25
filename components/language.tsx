import { setLocale } from '@/app/actions';
import { dict, type Locale } from '@/lib/i18n';

export const LanguageSwitch = ({ locale }: { locale: Locale }) => (
  <form action={setLocale} className="segmented inline" role="group" aria-label={dict(locale).common.language}>
    <button name="locale" value="en" lang="en" aria-pressed={locale === 'en'}>English</button>
    <button name="locale" value="ar" lang="ar" aria-pressed={locale === 'ar'}>العربية</button>
  </form>
);
