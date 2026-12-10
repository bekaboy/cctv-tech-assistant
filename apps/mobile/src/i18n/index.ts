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
  tabToday: string;
  tabJobs: string;
  tabEquipment: string;
  tabTools: string;
  tabMore: string;
  localOnly: string;
  syncNotConfigured: string;
  nextAction: string;
  myWork: string;
  jobsSearchLabel: string;
  jobsSearchPlaceholder: string;
  jobsEmptySearch: string;
  jobsCountLabel: string;
  newLead: string;
  jobTypeLabel: string;
  jobTypeInstallation: string;
  jobTypeSurvey: string;
  jobTypeService: string;
  jobTypeMaintenance: string;
  stageWord: string;
  overview: string;
  gateChecklist: string;
  activity: string;
  noActivity: string;
  customer: string;
  site: string;
  assignee: string;
  created: string;
  moveToSurvey: string;
  moving: string;
  gateLockedTitle: string;
  gateMissing: string;
  gateLockedBody: string;
  localOnlyJobNote: string;
  back: string;
  activityCreated: string;
  activityStage: string;
  reference: string;
  openJobA11y: string;
  newLeadTitle: string;
  customerSection: string;
  customerName: string;
  customerPhone: string;
  siteSection: string;
  siteName: string;
  siteAddress: string;
  assignmentSection: string;
  assigneeLabel: string;
  consentLabel: string;
  scopeLabel: string;
  scopePlaceholder: string;
  createLeadAction: string;
  fieldRequired: string;
  nameTooShort: string;
  consentRequired: string;
  saveFailed: string;
  saving: string;
  equipmentTitle: string;
  equipmentLockedTitle: string;
  equipmentLockedBody: string;
  equipmentDeferred: string;
  toolsTitle: string;
  toolsLockedBody: string;
  toolsCoverage: string;
  toolsSizing: string;
  toolsQuote: string;
  toolsReports: string;
  notAvailable: string;
  moreTitle: string;
  languageLabel: string;
  storageLabel: string;
  storageBody: string;
  buildLabel: string;
  buildValue: string;
  dataSafetyLabel: string;
  dataSafetyBody: string;
  webPreviewNote: string;
  gateCustomer: string;
  gateSite: string;
  gateConsent: string;
  gateAssignee: string;
  gateSurveyTemplate: string;
  gateSitePhoto: string;
  gateServiceNotes: string;
  gateUnknowns: string;
  openJob: string;
  gateLockedLaterBody: string;
  jobMissing: string;
  loading: string;
  loadFailed: string;
  retry: string;
  advanceFailed: string;
  formErrors: string;
  jobCountOne: string;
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
  offlineNote: 'Works offline. Changes stay on this device; sync is not configured.',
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
  tabToday: 'Today',
  tabJobs: 'Jobs',
  tabEquipment: 'Equipment',
  tabTools: 'Tools',
  tabMore: 'More',
  localOnly: 'Local only',
  syncNotConfigured: 'Sync not configured',
  nextAction: 'Next action',
  myWork: 'My work',
  jobsSearchLabel: 'Search jobs',
  jobsSearchPlaceholder: 'Reference, customer, or site',
  jobsEmptySearch: 'No jobs match this search.',
  jobsCountLabel: 'jobs on this device',
  newLead: 'New lead',
  jobTypeLabel: 'Job type',
  jobTypeInstallation: 'Installation',
  jobTypeSurvey: 'Survey',
  jobTypeService: 'Service',
  jobTypeMaintenance: 'Maintenance',
  stageWord: 'Stage',
  overview: 'Overview',
  gateChecklist: 'Required before moving on',
  activity: 'Activity',
  noActivity: 'No stage changes yet.',
  customer: 'Customer',
  site: 'Site',
  assignee: 'Assignee',
  created: 'Created',
  moveToSurvey: 'Move to survey',
  moving: 'Moving…',
  gateLockedTitle: 'Next stage is locked',
  gateMissing: 'Missing evidence',
  gateLockedBody: 'Survey capture is not built yet, so this job cannot move past Survey.',
  localOnlyJobNote:
    'Saved on this device only. Sync is not configured, so this is not a server record.',
  back: 'Back',
  activityCreated: 'Lead created',
  activityStage: 'Stage changed',
  reference: 'Reference',
  openJobA11y: 'Open job',
  newLeadTitle: 'New lead',
  customerSection: 'Customer',
  customerName: 'Customer name',
  customerPhone: 'Phone',
  siteSection: 'Site',
  siteName: 'Site name',
  siteAddress: 'Address',
  assignmentSection: 'Assignment',
  assigneeLabel: 'Assigned technician',
  consentLabel: 'Customer consents to recording job details',
  scopeLabel: 'Scope note',
  scopePlaceholder: 'Cameras, recorder, rooms, known constraints',
  createLeadAction: 'Create lead',
  fieldRequired: 'Required',
  nameTooShort: 'Enter at least 2 characters.',
  consentRequired: 'Consent is required to record a job.',
  saveFailed: 'Could not save on this device. Try again.',
  saving: 'Saving…',
  equipmentTitle: 'Equipment',
  equipmentLockedTitle: 'Equipment import is not open',
  equipmentLockedBody:
    'The catalogue stays empty until source verification and approval are complete.',
  equipmentDeferred: 'No camera, recorder, or cable records are available in this build.',
  toolsTitle: 'Tools',
  toolsLockedBody:
    'Coverage, sizing, quote, and report tools arrive after the survey model exists.',
  toolsCoverage: 'Coverage planning',
  toolsSizing: 'Storage sizing',
  toolsQuote: 'Quote builder',
  toolsReports: 'Reports',
  notAvailable: 'Not available',
  moreTitle: 'More',
  languageLabel: 'Language',
  storageLabel: 'Storage',
  storageBody:
    'Android is built to use a local SQLite database; that path is not yet verified on a device. This web preview keeps jobs in memory only and loses them on reload.',
  buildLabel: 'Build',
  buildValue: 'Local pilot 0.0.0',
  dataSafetyLabel: 'Data handling',
  dataSafetyBody: 'Do not enter real customer data until privacy review is complete.',
  webPreviewNote: 'Web preview: local memory only.',
  gateCustomer: 'Customer identified',
  gateSite: 'Site identified',
  gateConsent: 'Consent recorded',
  gateAssignee: 'Assignee set',
  gateSurveyTemplate: 'Survey template completed',
  gateSitePhoto: 'Site photos captured',
  gateServiceNotes: 'Service and retention notes',
  gateUnknowns: 'Unknowns recorded',
  openJob: 'Open job',
  gateLockedLaterBody: 'Capture, design, quote, install, and later stages are not built yet.',
  jobMissing: 'Job not found on this device.',
  loading: 'Loading…',
  loadFailed: 'Could not open the local job store.',
  retry: 'Try again',
  advanceFailed: 'Could not move this job. Reload the job and try again.',
  formErrors: 'Check the highlighted fields.',
  jobCountOne: 'job on this device',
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
  offlineNote: 'ያለ ኢንተርኔት ይሰራል። ለውጦች በዚህ መሣሪያ ላይ ይቆያሉ፤ ማመሳሰል አልተዘጋጀም።',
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
  tabToday: 'ዛሬ',
  tabJobs: 'ሥራ',
  tabEquipment: 'እቃ',
  tabTools: 'መሣሪያ',
  tabMore: 'ሌላ',
  localOnly: 'በአካባቢ ብቻ',
  syncNotConfigured: 'ማመሳሰል አልተዘጋጀም',
  nextAction: 'ቀጣይ እርምጃ',
  myWork: 'የእኔ ሥራ',
  jobsSearchLabel: 'ሥራዎችን ይፈልጉ',
  jobsSearchPlaceholder: 'ማጣቀሻ፣ ደንበኛ ወይም ጣቢያ',
  jobsEmptySearch: 'ከዚህ ፍለጋ ጋር የሚዛመድ ሥራ የለም።',
  jobsCountLabel: 'ሥራዎች በዚህ መሣሪያ ላይ',
  newLead: 'አዲስ ጥያቄ',
  jobTypeLabel: 'የሥራ ዓይነት',
  jobTypeInstallation: 'መትከል',
  jobTypeSurvey: 'ምርመራ',
  jobTypeService: 'አገልግሎት',
  jobTypeMaintenance: 'ጥገና',
  stageWord: 'ደረጃ',
  overview: 'አጠቃላይ መግለጫ',
  gateChecklist: 'ከመቀጠል በፊት የሚያስፈልግ',
  activity: 'እንቅስቃሴ',
  noActivity: 'እስካሁን የደረጃ ለውጥ የለም።',
  customer: 'ደንበኛ',
  site: 'ጣቢያ',
  assignee: 'ተመዳቢ',
  created: 'ተፈጥሯል',
  moveToSurvey: 'ወደ ምርመራ ያሸጋግሩ',
  moving: 'በመሸጋገር ላይ…',
  gateLockedTitle: 'ቀጣዩ ደረጃ ተቆልፏል',
  gateMissing: 'የጎደለ ማስረጃ',
  gateLockedBody: 'የምርመራ መዝገብ እስካሁን አልተገነባም፣ ስለዚህ ይህ ሥራ ከምርመራ ማለፍ አይችልም።',
  localOnlyJobNote: 'በዚህ መሣሪያ ላይ ብቻ ተቀምጧል። ማመሳሰል አልተዘጋጀም፣ ስለዚህ ይህ የአገልጋይ መዝገብ አይደለም።',
  back: 'ተመለስ',
  activityCreated: 'ጥያቄ ተፈጥሯል',
  activityStage: 'ደረጃ ተቀይሯል',
  reference: 'ማጣቀሻ',
  openJobA11y: 'ሥራውን ይክፈቱ',
  newLeadTitle: 'አዲስ ጥያቄ',
  customerSection: 'ደንበኛ',
  customerName: 'የደንበኛ ስም',
  customerPhone: 'ስልክ',
  siteSection: 'ጣቢያ',
  siteName: 'የጣቢያ ስም',
  siteAddress: 'አድራሻ',
  assignmentSection: 'ምደባ',
  assigneeLabel: 'የተመደበ ቴክኒሻን',
  consentLabel: 'ደንበኛው የሥራ ዝርዝሮችን ለመመዝገብ ተስማምቷል',
  scopeLabel: 'የሥራ ስፋት ማስታወሻ',
  scopePlaceholder: 'ካሜራዎች፣ መቅጃ፣ ክፍሎች፣ የታወቁ ገደቦች',
  createLeadAction: 'ጥያቄ ፍጠሩ',
  fieldRequired: 'ያስፈልጋል',
  nameTooShort: 'ቢያንስ 2 ፊደሎችን ያስገቡ።',
  consentRequired: 'ሥራ ለመመዝገብ ፈቃድ ያስፈልጋል።',
  saveFailed: 'በዚህ መሣሪያ ላይ ማስቀመጥ አልተቻለም። እንደገና ይሞክሩ።',
  saving: 'በማስቀመጥ ላይ…',
  equipmentTitle: 'እቃዎች',
  equipmentLockedTitle: 'የእቃ ማስገባት አልተከፈተም',
  equipmentLockedBody: 'ምንጩ እስኪረጋገጥና እስኪፈቀድ ድረስ ካታሎጉ ባዶ ሆኖ ይቆያል።',
  equipmentDeferred: 'በዚህ ግንባታ ውስጥ የካሜራ፣ የመቅጃ ወይም የገመድ መዝገቦች የሉም።',
  toolsTitle: 'መሣሪያዎች',
  toolsLockedBody: 'የሽፋን፣ የመጠን፣ የዋጋና የሪፖርት መሣሪያዎች ከምርመራ ሞዴል በኋላ ይመጣሉ።',
  toolsCoverage: 'የሽፋን ዕቅድ',
  toolsSizing: 'የማከማቻ መጠን',
  toolsQuote: 'የዋጋ አዘጋጅ',
  toolsReports: 'ሪፖርቶች',
  notAvailable: 'አይገኝም',
  moreTitle: 'ተጨማሪ',
  languageLabel: 'ቋንቋ',
  storageLabel: 'ማከማቻ',
  storageBody:
    'Android ለአካባቢ SQLite ዳታቤዝ እንዲጠቀም ተገንብቷል፤ ይህ መንገድ በመሣሪያ ላይ እስካሁን አልተረጋገጠም። ይህ የድር ቅድመ እይታ ሥራዎችን በማህደረ ትውስታ ብቻ ይይዛል፣ ገጹ ሲከፋት ይጠፋሉ።',
  buildLabel: 'ግንባታ',
  buildValue: 'የአካባቢ ሙከራ 0.0.0',
  dataSafetyLabel: 'የውሂብ አያያዝ',
  dataSafetyBody: 'የግላዊነት ግምገማ እስኪጠናቀቅ ድረስ እውነተኛ የደንበኛ ውሂብ አያስገቡ።',
  webPreviewNote: 'የድር ቅድመ እይታ፦ በአካባቢ ማህደረ ትውስታ ብቻ።',
  gateCustomer: 'ደንበኛ ተለይቷል',
  gateSite: 'ጣቢያ ተለይቷል',
  gateConsent: 'ፈቃድ ተመዝግቧል',
  gateAssignee: 'ተመዳቢ ተወስኗል',
  gateSurveyTemplate: 'የምርመራ ቅጽ ተሞልቷል',
  gateSitePhoto: 'የጣቢያ ፎቶዎች ተነስተዋል',
  gateServiceNotes: 'የአገልግሎትና የማከማቻ ማስታወሻዎች',
  gateUnknowns: 'ያልታወቁ ነገሮች ተመዝግበዋል',
  openJob: 'ሥራውን ይክፈቱ',
  gateLockedLaterBody: 'ምርመራ፣ ንድፍ፣ ዋጋ፣ መትከልና ተከታይ ደረጃዎች እስካሁን አልተገነቡም።',
  jobMissing: 'ሥራው በዚህ መሣሪያ ላይ አልተገኘም።',
  loading: 'በመጫን ላይ…',
  loadFailed: 'የአካባቢውን የሥራ ማከማቻ መክፈት አልተቻለም።',
  retry: 'እንደገና ይሞክሩ',
  advanceFailed: 'ይህን ሥራ ማሸጋገር አልተቻለም። ሥራውን እንደገና ይጫኑና ይሞክሩ።',
  formErrors: 'የምልክት የተደረገባቸውን መስኮች ያስተካክሉ።',
  jobCountOne: 'ሥራ በዚህ መሣሪያ ላይ',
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

export function jobsOnDevice(locale: Locale, count: number): string {
  return `${count} ${t(locale, count === 1 ? 'jobCountOne' : 'jobsCountLabel')}`;
}
