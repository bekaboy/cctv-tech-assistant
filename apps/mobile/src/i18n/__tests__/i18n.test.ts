import { copy, jobsOnDevice, stageKeys, stageLabel, stageProgress, t } from '../index';

describe('bilingual copy', () => {
  it('keeps English and Amharic key sets identical', () => {
    expect(Object.keys(copy.am).sort()).toEqual(Object.keys(copy.en).sort());
  });

  it('has no exclamation marks or banned marketing words', () => {
    const banned = /seamless|cutting-edge|next-gen|empower|supercharge|ai-powered|welcome back/i;
    for (const dictionary of Object.values(copy)) {
      for (const value of Object.values(dictionary)) {
        expect(value).not.toMatch(/!/);
        expect(value).not.toMatch(banned);
      }
    }
  });

  it('names all eight job stages in both locales', () => {
    expect(stageKeys).toHaveLength(8);
    for (const locale of ['en', 'am'] as const) {
      for (let index = 0; index < stageKeys.length; index += 1) {
        expect(stageLabel(locale, index)).not.toBe('');
      }
    }
  });

  it('formats stage progress in the active locale', () => {
    expect(stageProgress('en', 2, 8)).toBe('Stage 2 of 8');
    expect(stageProgress('am', 2, 8)).toBe('ደረጃ 2 ከ 8');
    expect(t('am', 'onDevice')).toBe('በዚህ መሣሪያ ላይ');
  });

  it('pluralizes the device job count in English', () => {
    expect(jobsOnDevice('en', 1)).toBe('1 job on this device');
    expect(jobsOnDevice('en', 2)).toBe('2 jobs on this device');
    expect(jobsOnDevice('am', 1)).toBe('1 ሥራ በዚህ መሣሪያ ላይ');
  });
});
