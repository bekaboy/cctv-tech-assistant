export type Locale = 'en' | 'am';

export type LocaleCopy = {
  appName: string;
  todayTitle: string;
  next: string;
  currentJob: string;
  continueSurvey: string;
  scanEquipment: string;
  gateLabel: string;
  gateValue: string;
  dueToday: string;
  jobs: string;
  sampleData: string;
  sampleNote: string;
  offlineNote: string;
  lastSync: string;
  notSynced: string;
  onDevice: string;
  waitingToSync: string;
  synced: string;
  needsAttention: string;
  updated: string;
  scope: string;
  quoteVersion: string;
  noJobsTitle: string;
  noJobsBody: string;
  createLead: string;
  previewNotice: string;
  visitClean: string;
  visitCheck: string;
  stageLead: string;
  stageSurvey: string;
  stageDesign: string;
  stageQuote: string;
  stageInstall: string;
  stageCommission: string;
  stageHandover: string;
  stageMaintain: string;
  statusComplete: string;
  statusCurrent: string;
  statusLocked: string;
  jobBekele: string;
  jobMeskel: string;
  jobCmc: string;
  placeBekele: string;
  placeMeskel: string;
  placeCmc: string;
};

const en: LocaleCopy = {
  appName: 'CCTV Technician Assistant',
  todayTitle: 'Today',
  next: 'Next',
  currentJob: 'Current job',
  continueSurvey: 'Continue survey',
  scanEquipment: 'Scan equipment',
  gateLabel: 'Next required',
  gateValue: 'Record room risks and camera positions',
  dueToday: 'Scheduled today',
  jobs: 'Jobs',
  sampleData: 'Sample data',
  sampleNote: 'Reference screen for Piece 0. Values are sample data, not a live job.',
  offlineNote: 'Works offline. Changes sync when a connection returns.',
  lastSync: 'Last sync',
  notSynced: 'Not synced yet',
  onDevice: 'On this device',
  waitingToSync: 'waiting to sync',
  synced: 'Synced',
  needsAttention: 'Needs attention',
  updated: 'Updated',
  scope: '6 cameras · 1 recorder',
  quoteVersion: 'Quote v2',
  noJobsTitle: 'No jobs on this device',
  noJobsBody: 'A lead appears here after it is created or assigned to you.',
  createLead: 'Create a lead',
  previewNotice: 'Piece 0 preview. This action connects in a later build piece.',
  visitClean: 'Quarterly camera clean',
  visitCheck: 'Recording and retention check',
  stageLead: 'Lead',
  stageSurvey: 'Survey',
  stageDesign: 'Design',
  stageQuote: 'Quote',
  stageInstall: 'Install',
  stageCommission: 'Commission',
  stageHandover: 'Handover',
  stageMaintain: 'Maintain',
  statusComplete: 'Complete',
  statusCurrent: 'Current',
  statusLocked: 'Locked',
  jobBekele: 'Bekele Residence',
  jobMeskel: 'Meskel Square Retail',
  jobCmc: 'CMC Office Block',
  placeBekele: 'Bekele Residence, Bole',
  placeMeskel: 'Meskel Square Retail, Kirkos',
  placeCmc: 'CMC Office Block, Yeka',
};

const am: LocaleCopy = {
  appName: 'የሲሲቲቪ ቴክኒሻን አጋዥ',
  todayTitle: 'ዛሬ',
  next: 'ቀጣይ',
  currentJob: 'የአሁኑ ሥራ',
  continueSurvey: 'ምርመራውን ይቀጥሉ',
  scanEquipment: 'መሣሪያ ይቃኙ',
  gateLabel: 'የሚያስፈልገው',
  gateValue: 'የክፍል አደጋዎችንና የካሜራ ቦታዎችን ይመዝግቡ',
  dueToday: 'ዛሬ የተያዙ',
  jobs: 'ሥራዎች',
  sampleData: 'የናሙና ውሂብ',
  sampleNote: 'የ Piece 0 መነሻ ገጽ። እሴቶቹ የናሙና ውሂብ ናቸው፣ ንቁ ሥራ አይደሉም።',
  offlineNote: 'ያለ ኢንተርኔት ይሰራል። ግንኙነት ሲኖር ለውጦች ይመሳሰላሉ።',
  lastSync: 'መጨረሻ የተመሳሰለ',
  notSynced: 'እስካሁን አልተመሳሰለም',
  onDevice: 'በዚህ መሣሪያ ላይ',
  waitingToSync: 'ለማመሳሰል በመጠበቅ',
  synced: 'ተመሳስሏል',
  needsAttention: 'ትኩረት ይፈልጋል',
  updated: 'ተዘምኗል',
  scope: '6 ካሜራዎች · 1 መቅጃ',
  quoteVersion: 'የዋጋ ማቅረቢያ v2',
  noJobsTitle: 'በዚህ መሣሪያ ላይ ሥራ የለም',
  noJobsBody: 'መስክ ሥራ ሲፈጠር ወይም ሲመደብ እዚህ ይታያል።',
  createLead: 'አዲስ ጥያቄ ይፍጠሩ',
  previewNotice: 'የ Piece 0 ቅድመ እይታ። ይህ ተግባር በቀጣይ የግንባታ ክፍል ይገናኛል።',
  visitClean: 'የሩብ ዓመት የካሜራ ጽዳት',
  visitCheck: 'የቀረጻና የማከማቻ ማጣራት',
  stageLead: 'የመጀመሪያ ጥያቄ',
  stageSurvey: 'የጣቢያ ምርመራ',
  stageDesign: 'ንድፍ',
  stageQuote: 'የዋጋ ማቅረቢያ',
  stageInstall: 'መትከል',
  stageCommission: 'ሙከራና ማረጋገጫ',
  stageHandover: 'ማስረከብ',
  stageMaintain: 'ጥገና',
  statusComplete: 'ተጠናቅቋል',
  statusCurrent: 'የአሁኑ',
  statusLocked: 'ተቆልፏል',
  jobBekele: 'የበቀለ መኖሪያ ቤት',
  jobMeskel: 'የመስቀል አደባባይ መደብር',
  jobCmc: 'የሲኤምሲ ጽሕፈት ቤት',
  placeBekele: 'የበቀለ መኖሪያ ቤት፣ ቦሌ',
  placeMeskel: 'የመስቀል አደባባይ መደብር፣ ቂርቆስ',
  placeCmc: 'የሲኤምሲ ጽሕፈት ቤት፣ የካ',
};

export const copy: Record<Locale, LocaleCopy> = { en, am };

export function t(locale: Locale, key: keyof LocaleCopy): string {
  return copy[locale][key];
}

export const stageKeys = [
  'stageLead',
  'stageSurvey',
  'stageDesign',
  'stageQuote',
  'stageInstall',
  'stageCommission',
  'stageHandover',
  'stageMaintain',
] as const satisfies readonly (keyof LocaleCopy)[];

export function stageLabel(locale: Locale, index: number): string {
  return t(locale, stageKeys[index] ?? 'stageLead');
}

export function stageProgress(locale: Locale, current: number, total: number): string {
  return locale === 'am' ? `ደረጃ ${current} ከ ${total}` : `Stage ${current} of ${total}`;
}
