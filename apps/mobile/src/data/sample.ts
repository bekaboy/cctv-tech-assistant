import type { LocaleCopy } from '../i18n';

export interface JobSummary {
  number: string;
  titleKey: keyof LocaleCopy;
  placeKey: keyof LocaleCopy;
  stageIndex: number;
  updatedAt: string;
  quoteMinor?: number;
}

export interface VisitSummary {
  titleKey: keyof LocaleCopy;
  placeKey: keyof LocaleCopy;
  startsAt: string;
}

/**
 * Piece 0 reference data. Every value here is sample data and is labelled as
 * such on the screen. No live job is represented.
 */
export const sampleJobs: JobSummary[] = [
  {
    number: 'CCT-1042',
    titleKey: 'jobBekele',
    placeKey: 'placeBekele',
    stageIndex: 1,
    updatedAt: '2026-12-09T06:10:00Z',
  },
  {
    number: 'CCT-1038',
    titleKey: 'jobMeskel',
    placeKey: 'placeMeskel',
    stageIndex: 3,
    updatedAt: '2026-12-08T14:40:00Z',
    quoteMinor: 12640000,
  },
  {
    number: 'CCT-1029',
    titleKey: 'jobCmc',
    placeKey: 'placeCmc',
    stageIndex: 7,
    updatedAt: '2026-12-05T09:15:00Z',
    quoteMinor: 43250000,
  },
];

export const sampleVisits: VisitSummary[] = [
  {
    titleKey: 'visitClean',
    placeKey: 'placeBekele',
    startsAt: '2026-12-09T06:30:00Z',
  },
  {
    titleKey: 'visitCheck',
    placeKey: 'placeMeskel',
    startsAt: '2026-12-09T11:00:00Z',
  },
];

export const sampleLastSyncAt = '2026-12-09T08:32:00Z';
export const sampleTodayAt = '2026-12-09T08:00:00Z';
