import {
  copy,
  t,
  categoryLabel,
  kindLabel,
  statusLabel,
  compatibilityLabel,
  guideCategoryLabel,
  guideTitle,
  resultCount,
  deviceCount,
} from '../index';

describe('i18n', () => {
  test('English copy exists for all keys', () => {
    expect(typeof t('en', 'appName')).toBe('string');
    expect(typeof t('en', 'tabFind')).toBe('string');
    expect(typeof t('en', 'tabLibrary')).toBe('string');
    expect(typeof t('en', 'tabSaved')).toBe('string');
    expect(typeof t('en', 'tabTools')).toBe('string');
    expect(typeof t('en', 'tabMore')).toBe('string');
    expect(typeof t('en', 'search')).toBe('string');
    expect(typeof t('en', 'scan')).toBe('string');
  });

  test('Amharic copy exists for all keys', () => {
    expect(typeof t('am', 'appName')).toBe('string');
    expect(typeof t('am', 'tabFind')).toBe('string');
    expect(typeof t('am', 'tabLibrary')).toBe('string');
    expect(typeof t('am', 'tabSaved')).toBe('string');
    expect(typeof t('am', 'tabTools')).toBe('string');
    expect(typeof t('am', 'tabMore')).toBe('string');
    expect(typeof t('am', 'search')).toBe('string');
    expect(typeof t('am', 'scan')).toBe('string');
  });

  test('English and Amharic copy have identical non-empty key sets', () => {
    expect(Object.keys(copy.en).sort()).toEqual(Object.keys(copy.am).sort());
    for (const [locale, values] of Object.entries(copy)) {
      for (const [key, value] of Object.entries(values)) {
        expect(`${locale}.${key}`).not.toBe('');
        expect(value.trim().length).toBeGreaterThan(0);
      }
    }
  });

  test('guideTitle prefers an available Amharic title', () => {
    expect(guideTitle('en', { titleEn: 'Site survey', titleAm: 'የቦታ ጥናት' })).toBe('Site survey');
    expect(guideTitle('am', { titleEn: 'Site survey', titleAm: 'የቦታ ጥናት' })).toBe('የቦታ ጥናት');
    expect(guideTitle('am', { titleEn: 'Site survey', titleAm: '' })).toBe('Site survey');
  });

  test('deviceCount uses the singular only for one device', () => {
    expect(deviceCount('en', 1)).toBe('1 device');
    expect(deviceCount('en', 2)).toBe('2 devices');
    expect(deviceCount('am', 1)).toBe('1 መሣሪያ');
    expect(deviceCount('am', 2)).toBe('2 መሣሪያዎች');
  });

  test('categoryLabel translates known categories', () => {
    expect(categoryLabel('en', 'bullet')).toBe('Bullet');
    expect(categoryLabel('am', 'bullet')).toBe('ቡሌት');
    expect(categoryLabel('en', 'dome')).toBe('Dome');
    expect(categoryLabel('am', 'dome')).toBe('ዶም');
    expect(categoryLabel('en', 'ptz')).toBe('PTZ');
    expect(categoryLabel('am', 'ptz')).toBe('PTZ');
    expect(categoryLabel('en', 'nvr')).toBe('NVR');
    expect(categoryLabel('am', 'nvr')).toBe('NVR');
    expect(categoryLabel('en', 'access_point')).toBe('Access point');
  });

  test('categoryLabel falls back to formatted key', () => {
    expect(categoryLabel('en', 'unknown_category')).toBe('Unknown category');
  });

  test('kindLabel works for all kinds', () => {
    expect(kindLabel('en', 'camera')).toBe('Camera');
    expect(kindLabel('am', 'camera')).toBe('ካሜራ');
    expect(kindLabel('en', 'recorder')).toBe('Recorder');
    expect(kindLabel('am', 'recorder')).toBe('መቅጃ');
    expect(kindLabel('en', 'network')).toBe('Network device');
    expect(kindLabel('am', 'network')).toBe('የኔትወርክ መሣሪያ');
  });

  test('statusLabel translates status values', () => {
    expect(statusLabel('en', 'available')).toBe('Available');
    expect(statusLabel('am', 'available')).toBe('ይገኛል');
    expect(statusLabel('en', 'announced')).toBe('Announced');
    expect(statusLabel('am', 'announced')).toBe('ተገልጿል');
    expect(statusLabel('en', 'discontinued')).toBe('Discontinued');
    expect(statusLabel('am', 'discontinued')).toBe('ተቋርጧል');
    expect(statusLabel('en', null)).toBeNull();
    expect(statusLabel('en', 'unknown')).toBeNull();
  });

  test('compatibilityLabel translates states', () => {
    expect(compatibilityLabel('en', 'source_claim')).toBe('Source claim');
    expect(compatibilityLabel('am', 'source_claim')).toBe('የምንጭ መግለጫ');
    expect(compatibilityLabel('en', 'documented_compatible')).toBe('Documented compatible');
    expect(compatibilityLabel('am', 'documented_compatible')).toBe('በሰነድ የተረጋገጠ ተኳሃኝ');
    expect(compatibilityLabel('en', 'likely_compatible_test_required')).toBe('Likely compatible, test required');
    expect(compatibilityLabel('en', 'known_limitation')).toBe('Known limitation');
    expect(compatibilityLabel('en', 'insufficient_data')).toBe('Insufficient data');
  });

  test('guideCategoryLabel translates guide categories', () => {
    expect(guideCategoryLabel('en', 'installation')).toBe('Installation');
    expect(guideCategoryLabel('am', 'installation')).toBe('መትከል');
    expect(guideCategoryLabel('en', 'field')).toBe('Field work');
    expect(guideCategoryLabel('am', 'field')).toBe('የመስክ ሥራ');
    expect(guideCategoryLabel('en', 'network')).toBe('Network');
    expect(guideCategoryLabel('am', 'network')).toBe('ኔትወርክ');
    expect(guideCategoryLabel('en', 'reference')).toBe('Reference');
    expect(guideCategoryLabel('am', 'reference')).toBe('ማጣቀሻ');
    expect(guideCategoryLabel('en', 'safety')).toBe('Safety');
    expect(guideCategoryLabel('am', 'safety')).toBe('ደህንነት');
  });

  test('resultCount formats correctly', () => {
    expect(resultCount('en', 1)).toBe('1 results');
    expect(resultCount('en', 5)).toBe('5 results');
    expect(resultCount('am', 1)).toBe('1 ውጤቶች');
    expect(resultCount('am', 5)).toBe('5 ውጤቶች');
  });
});
