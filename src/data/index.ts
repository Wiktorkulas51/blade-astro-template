import { z } from 'zod';
import { defaultLocale, locales, type Locale } from '../i18n/config';
import { localizeHref } from '../i18n/routes';
import { noOrphans } from '../utils/typography';
import bookingJson from './booking.json';
import {
  barbersSchema,
  bookingDataSchema,
  bookingUiSchema,
  breadcrumbsSchema,
  companySchema,
  cookieConsentSchema,
  ctaSectionSchema,
  floatingBarSchema,
  footerSchema,
  formMessagesSchema,
  gallerySchema,
  headerSchema,
  locationSchema,
  heroSchema,
  legalSchema,
  lightboxSchema,
  pageSchema,
  paginationSchema,
  processSchema,
  productsSchema,
  proofSchema,
  seoSchema,
  servicesSchema,
  siteSchema,
  testimonialsSchema,
} from './schemas';

// Treść każdego języka leży w src/data/<kod>/ w tej samej strukturze plików.
const files = import.meta.glob<unknown>('./*/{global,navigation,pages,sections}/*.json', {
  eager: true,
  import: 'default',
});

const contentFiles = {
  site: ['global/site', siteSchema],
  company: ['global/company', companySchema],
  seo: ['global/seo', seoSchema],
  cookieConsent: ['global/cookie-consent', cookieConsentSchema],
  floatingBar: ['global/floating-bar', floatingBarSchema],
  formMessages: ['global/form-messages', formMessagesSchema],
  legal: ['global/legal', legalSchema],
  lightbox: ['global/lightbox', lightboxSchema],
  breadcrumbs: ['navigation/breadcrumbs', breadcrumbsSchema],
  pagination: ['navigation/pagination', paginationSchema],
  header: ['navigation/header', headerSchema],
  footer: ['navigation/footer', footerSchema],
  hero: ['sections/hero', heroSchema],
  services: ['sections/services', servicesSchema],
  testimonials: ['sections/testimonials', testimonialsSchema],
  proof: ['sections/proof', proofSchema],
  processSteps: ['sections/process', processSchema],
  cta: ['sections/cta', ctaSectionSchema],
  barbers: ['sections/barbers', barbersSchema],
  gallery: ['sections/gallery', gallerySchema],
  products: ['sections/products', productsSchema],
  booking: ['sections/booking', bookingUiSchema],
  location: ['sections/location', locationSchema],
  aboutPage: ['pages/about', pageSchema],
  contactPage: ['pages/contact', pageSchema],
  cookiesPage: ['pages/cookies', pageSchema],
  privacyPage: ['pages/privacy-policy', pageSchema],
  servicesPage: ['pages/services', pageSchema],
  servicesServiceOnePage: ['pages/services-service-one', pageSchema],
  servicesServiceTwoPage: ['pages/services-service-two', pageSchema],
  servicesServiceThreePage: ['pages/services-service-three', pageSchema],
  termsPage: ['pages/terms', pageSchema],
  workPage: ['pages/work', pageSchema],
} as const satisfies Record<string, readonly [string, z.ZodType]>;

export type Content = { [K in keyof typeof contentFiles]: z.infer<(typeof contentFiles)[K][1]> };

// Linki w JSON-ach są kanoniczne (ścieżki z języka angielskiego), więc tłumaczymy je przy ładowaniu.
function localizeLinks(value: unknown, locale: Locale): unknown {
  if (Array.isArray(value)) return value.map((item) => localizeLinks(item, locale));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        typeof item === 'string' && (key === 'href' || key.endsWith('Href'))
          ? localizeHref(item, locale)
          : localizeLinks(item, locale),
      ]),
    );
  }
  return value;
}

// Adresy, pliki i numery trafiają też do atrybutów i skryptów, więc zostają bez twardych spacji.
const TECHNICAL_KEY = /^(id|slug|icon|value|type|src|image|url|email|phone|href)$|(Href|Url|Src|Image|Id|Phone)$/;

/** Polskie teksty bez spójników i jednostek na początku lub końcu wiersza. Robimy to raz, dla całej treści. */
function polishTypography(value: unknown, key = ''): unknown {
  if (typeof value === 'string') return TECHNICAL_KEY.test(key) || value.startsWith('/') ? value : noOrphans(value);
  if (Array.isArray(value)) return value.map((item) => polishTypography(item, key));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, polishTypography(item, name)]));
  }
  return value;
}

const cache = new Map<Locale, Content>();

/** Treść w danym języku. Plik, którego brakuje w tym języku, pochodzi z języka domyślnego. */
export function getContent(locale: Locale): Content {
  const cached = cache.get(locale);
  if (cached) return cached;
  const entries = Object.entries(contentFiles).map(([key, [file, schema]]) => {
    const raw = files[`./${locale}/${file}.json`] ?? files[`./${defaultLocale}/${file}.json`];
    if (raw === undefined) throw new Error(`Brak pliku treści ${defaultLocale}/${file}.json`);
    try {
      const localized = localizeLinks(schema.parse(raw), locale);
      return [key, locale === 'pl' ? polishTypography(localized) : localized];
    } catch (error) {
      throw new Error(`Błędna treść ${locale}/${file}.json: ${(error as Error).message}`);
    }
  });
  const content = Object.fromEntries(entries) as Content;
  cache.set(locale, content);
  return content;
}

/** Dane rezerwacji (barberzy, usługi, sloty) wspólne dla wszystkich języków. */
export const bookingData = bookingDataSchema.parse(bookingJson);

// Walidacja przy buildzie: zły plik w dowolnym języku zatrzymuje build z czytelnym błędem.
for (const locale of locales) getContent(locale);
