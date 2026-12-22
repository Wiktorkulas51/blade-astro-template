import fs from 'node:fs';
import path from 'node:path';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';
import { defaultLocale, locales } from '../i18n/config';
import { routePath, type RouteId } from '../i18n/routes';

const distRoot = path.resolve('dist');
const hasBuild = fs.existsSync(distRoot);
const baseCases: { route: RouteId; dataFile: string; sectionSelector: string }[] = [
  { route: 'about', dataFile: 'about.json', sectionSelector: '.b-text__row' },
  { route: 'contact', dataFile: 'contact.json', sectionSelector: '.b-text__row' },
  { route: 'cookies', dataFile: 'cookies.json', sectionSelector: '.b-text__row' },
  { route: 'privacy-policy', dataFile: 'privacy-policy.json', sectionSelector: '.b-text__row' },
  { route: 'service-two', dataFile: 'services-service-two.json', sectionSelector: '.b-visit__step' },
  { route: 'service-three', dataFile: 'services-service-three.json', sectionSelector: '.b-visit__step' },
  { route: 'service-one', dataFile: 'services-service-one.json', sectionSelector: '.b-visit__step' },
  { route: 'terms', dataFile: 'terms.json', sectionSelector: '.b-text__row' },
  { route: 'work', dataFile: 'work.json', sectionSelector: '.b-text__row' },
];
const pageCases = locales.flatMap((locale) => baseCases.map((item) => ({ ...item, locale, path: routePath(item.route, locale) })));

function getRenderedRoute(routePathname: string): string {
  return path.join(distRoot, ...routePathname.split('/').filter(Boolean), 'index.html');
}

describe.skipIf(!hasBuild)('shared content sections rendered output', () => {
  it.each(pageCases)('$path preserves section order, content and layout classes', ({ path: routePathname, locale, dataFile, sectionSelector }) => {
    const outputPath = getRenderedRoute(routePathname);
    // Tłumaczenie może jeszcze nie istnieć, wtedy strona renderuje się z języka domyślnego.
    const localePath = path.resolve('src/data', locale, 'pages', dataFile);
    const dataPath = fs.existsSync(localePath) ? localePath : path.resolve('src/data', defaultLocale, 'pages', dataFile);
    const pageData = JSON.parse(fs.readFileSync(dataPath, 'utf8')) as {
      sections: Array<{ heading: string; body: string }>;
    };
    const $ = load(fs.readFileSync(outputPath, 'utf8'));
    const renderedSections = $(sectionSelector);

    expect(fs.existsSync(outputPath)).toBe(true);
    expect(renderedSections).toHaveLength(pageData.sections.length);

    pageData.sections.forEach((section, index) => {
      const rendered = renderedSections.eq(index);
      // Blade wiąże krótkie słowa twardą spacją (noOrphans), więc porównujemy bez niej.
      const plain = (text: string) => text.replace(/ /g, ' ').trim();
      expect(plain(rendered.find('h2, h3').first().text())).toBe(section.heading);
      expect(plain(rendered.find('p').text())).toBe(section.body);
    });
  });
});
