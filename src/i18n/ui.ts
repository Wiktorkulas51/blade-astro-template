import { defaultLocale, type Locale } from './config';

const en = {
  'contact.callUs': 'Call us',
  'contact.writeEmail': 'Write an email',
  'cookieConsent.accept': 'Accept',
  'cookieConsent.descriptionIntro': 'We use cookies to improve your browsing experience. By using this site you agree to our',
  'cookieConsent.essential': 'Essential',
  'cookieConsent.policyLink': 'privacy policy',
  'cookieConsent.settings': 'Cookie settings',
  'cookieConsent.title': 'Privacy and cookies',
  'pageHero.breadcrumbs': 'Breadcrumb',
  'pageHero.scrollToContent': 'Scroll to content',
  'serviceSidebar.contactText': 'Call us and describe what you need. We will tell you which service fits.',
  'serviceSidebar.contactTitle': 'Not sure which service you need?',
  'serviceSidebar.navLabel': 'Our services',
  'serviceSidebar.title': 'Our services',
  'blade.bookingName': 'Your name',
  'blade.bookingPhone': 'Phone',
  'blade.bookingConsentBefore': 'By booking, you agree to be contacted about this visit and confirm you have read the',
  'blade.bookingConsentLink': 'privacy policy',
  'blade.bookingErrorName': 'Enter your name.',
  'blade.bookingErrorPhone': 'Enter a phone number with at least 9 digits.',
  'blade.bookingErrorPick': 'Choose a service and a time first.',
  'blade.bookingNotChosen': 'Not chosen yet',
  'blade.bookingDoneTitle': 'Visit booked',
  'blade.bookingDoneText': 'See you {day} at {time}. We will call {phone} if anything changes.',
  'blade.bookingAgain': 'Book another visit',
  'blade.bookingChange': 'Change',
  'blade.pageGoBook': 'Book this service',
  'blade.directions': 'Get directions',
};

type UiKey = keyof typeof en;

const dictionaries: Record<Locale, Partial<Record<UiKey, string>>> = {
  en,
  pl: {
    'contact.callUs': 'Zadzwoń',
    'contact.writeEmail': 'Napisz e-mail',
    'cookieConsent.accept': 'Akceptuję',
    'cookieConsent.descriptionIntro': 'Używamy plików cookie, aby poprawić wygodę przeglądania. Korzystając ze strony, zgadzasz się na naszą',
    'cookieConsent.essential': 'Niezbędne',
    'cookieConsent.policyLink': 'politykę prywatności',
    'cookieConsent.settings': 'Ustawienia cookies',
    'cookieConsent.title': 'Prywatność i cookies',
    'pageHero.breadcrumbs': 'Ścieżka nawigacji',
    'pageHero.scrollToContent': 'Przewiń do treści',
    'serviceSidebar.contactText': 'Zadzwoń i opisz, czego potrzebujesz. Podpowiemy, która usługa będzie najlepsza.',
    'serviceSidebar.contactTitle': 'Nie wiesz, której usługi potrzebujesz?',
    'serviceSidebar.navLabel': 'Nasze usługi',
    'serviceSidebar.title': 'Nasze usługi',
    'blade.bookingName': 'Imię',
    'blade.bookingPhone': 'Telefon',
    'blade.bookingConsentBefore': 'Rezerwując, zgadzasz się na kontakt w sprawie tej wizyty i potwierdzasz, że znasz naszą',
    'blade.bookingConsentLink': 'politykę prywatności',
    'blade.bookingErrorName': 'Wpisz imię.',
    'blade.bookingErrorPhone': 'Wpisz numer telefonu, co najmniej 9 cyfr.',
    'blade.bookingErrorPick': 'Najpierw wybierz usługę i godzinę.',
    'blade.bookingNotChosen': 'Jeszcze nie wybrano',
    'blade.bookingDoneTitle': 'Wizyta zarezerwowana',
    'blade.bookingDoneText': 'Czekamy {day} o {time}. Jeśli coś się zmieni, zadzwonimy pod {phone}.',
    'blade.bookingAgain': 'Zarezerwuj kolejną wizytę',
    'blade.bookingChange': 'Zmień',
    'blade.pageGoBook': 'Zarezerwuj tę usługę',
    'blade.directions': 'Prowadź do nas',
  },
};

/** Słownik krótkich tekstów interfejsu. Brakujący klucz bierze z angielskiego. */
export function useTranslations(locale: Locale) {
  return (key: UiKey): string => dictionaries[locale]?.[key] ?? dictionaries[defaultLocale]?.[key] ?? en[key];
}
