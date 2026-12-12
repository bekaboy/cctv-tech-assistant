export type Locale = 'en' | 'am';

export type LocaleCopy = {
  appName: string;
  tabFind: string;
  tabLibrary: string;
  tabSaved: string;
  tabTools: string;
  tabMore: string;

  back: string;
  close: string;
  clear: string;
  cancel: string;
  retry: string;
  loading: string;
  loadFailed: string;
  notFound: string;
  unknown: string;

  search: string;
  scan: string;
  save: string;
  saved: string;
  remove: string;
  viewAll: string;
  showMore: string;
  showLess: string;
  results: string;
  devices: string;
  deviceSingular: string;
  brands: string;
  source: string;
  sources: string;
  officialLink: string;
  officialLinks: string;
  openLink: string;
  linkOpenFailed: string;

  kindCamera: string;
  kindRecorder: string;
  kindNetwork: string;
  cameras: string;
  recorders: string;
  networkDevices: string;
  allDevices: string;

  findTitle: string;
  findIntro: string;
  searchLabel: string;
  searchPlaceholder: string;
  scanLabel: string;
  scanHint: string;
  browseByType: string;
  browseByTypeBody: string;
  recentlyViewed: string;
  noRecents: string;
  savedShortcut: string;
  noSavedShortcut: string;
  noResultsTitle: string;
  noResultsBody: string;
  searchOfflineNote: string;
  searchExamples: string;
  exampleQueryOne: string;
  exampleQueryTwo: string;
  exampleQueryThree: string;
  searchFailed: string;

  libraryTitle: string;
  libraryIntro: string;
  catalogueCoverage: string;
  browseByCategory: string;
  topBrands: string;
  librarySourceNote: string;
  browseKind: string;
  browseBrand: string;
  browseEmpty: string;
  browseEmptyBody: string;
  browseLoading: string;
  browseLoadMore: string;
  browseShowing: string;
  devicesLoadFailed: string;

  deviceTitle: string;
  deviceNotFound: string;
  technicalSpecs: string;
  noSpecifications: string;
  noSpecificationsBody: string;
  specificationCoverage: string;
  sourceClaimsNote: string;
  compatibility: string;
  noCompatibility: string;
  noCompatibilityBody: string;
  compatibilityNote: string;
  aliases: string;
  alsoKnownAs: string;
  lifecycle: string;
  releaseYear: string;
  endSale: string;
  endSupport: string;
  lastVerified: string;
  dataset: string;
  primarySource: string;
  sourceCount: string;
  saveDevice: string;
  removeDevice: string;
  wiringForDevice: string;
  openWiring: string;
  linksOpenNote: string;
  noLinks: string;
  noLinksBody: string;
  missingFields: string;
  missingFieldsBody: string;
  specificationsUnknown: string;
  sourceClaimShort: string;

  guidesTitle: string;
  guidesIntro: string;
  guideRead: string;
  guideSourcesNote: string;
  guideNotFound: string;
  noGuides: string;
  guideCategoryInstallation: string;
  guideCategoryField: string;
  guideCategoryNetwork: string;
  guideCategoryReference: string;
  guideCategorySafety: string;

  wiringTitle: string;
  wiringIntro: string;
  wiringSafety: string;
  wiringSafetyBody: string;
  wiringCheckLabel: string;
  wiringPoePlate: string;
  wiringAnalogPlate: string;
  wiringNetworkPlate: string;
  wiringPoeCaption: string;
  wiringAnalogCaption: string;
  wiringNetworkCaption: string;
  wiringOpenGuide: string;
  wiringLegendPower: string;
  wiringLegendData: string;
  wiringPowerAndData: string;
  wiringVideo: string;
  wiringLowVoltagePower: string;
  wiringPowerPair: string;

  toolsTitle: string;
  toolsIntro: string;
  toolPoe: string;
  toolPoeBody: string;
  toolStorage: string;
  toolStorageBody: string;
  toolSubnet: string;
  toolSubnetBody: string;
  toolWiring: string;
  toolWiringBody: string;
  toolGuides: string;
  toolGuidesBody: string;

  calculate: string;
  reset: string;
  result: string;
  poeBudgetLabel: string;
  poeLoadLabel: string;
  poeCountLabel: string;
  poeTotal: string;
  poeHeadroom: string;
  poeUtilisation: string;
  poeOverBudget: string;
  poeWithinBudget: string;
  poeAssumption: string;
  poeInvalid: string;

  storageBitrate: string;
  storageCameras: string;
  storageDays: string;
  storageHours: string;
  storageTotal: string;
  storageHeadroom: string;
  storageAssumption: string;
  storageInvalid: string;
  enterPositiveNumber: string;
  enterNonNegativeNumber: string;
  enterPositiveWhole: string;
  enterHoursRange: string;

  subnetAddress: string;
  subnetPrefix: string;
  subnetNetwork: string;
  subnetBroadcast: string;
  subnetFirst: string;
  subnetLast: string;
  subnetHosts: string;
  subnetInvalid: string;
  subnetNote: string;
  enterIpv4: string;
  enterPrefixRange: string;

  scanTitle: string;
  scanIntro: string;
  scanPermissionTitle: string;
  scanPermissionBody: string;
  scanAllow: string;
  scanUnavailable: string;
  scanUnavailableBody: string;
  scanFrameHint: string;
  scanFormats: string;
  scanManualLabel: string;
  scanManualPlaceholder: string;
  scanAction: string;
  scanNoCandidatesTitle: string;
  scanNoCandidatesBody: string;
  scanResultTitle: string;
  scanAgain: string;
  scanTorchOn: string;
  scanTorchOff: string;
  scanCodeLabel: string;
  scanSearchCode: string;
  scanPrivacy: string;
  scanWebNote: string;
  scanPermissionDenied: string;
  scanLooking: string;
  scanEnterManually: string;

  savedTitle: string;
  savedIntro: string;
  savedEmptyTitle: string;
  savedEmptyBody: string;
  savedBrowse: string;
  recentsTitle: string;
  recentsEmpty: string;
  savedOnDevice: string;

  moreTitle: string;
  moreIntro: string;
  languageLabel: string;
  languageBody: string;
  english: string;
  amharic: string;
  catalogueSection: string;
  catalogueVersionLabel: string;
  catalogueBuiltLabel: string;
  catalogueDevicesLabel: string;
  catalogueBrandsLabel: string;
  catalogueSchemaLabel: string;
  dataSection: string;
  dataBody: string;
  dataCredentials: string;
  dataPrices: string;
  dataSources: string;
  sourcesSection: string;
  sourcesBody: string;
  viewSources: string;
  aboutSection: string;
  aboutBody: string;
  aboutLicence: string;
  webPreviewNote: string;
  translationNote: string;
  catalogueWarning: string;
  openSourceLicences: string;

  sourcesTitle: string;
  sourcesIntro: string;
  bundled: string;
  linkOnly: string;
  licence: string;
  attribution: string;
  sourceNote: string;
  noSources: string;
  openSource: string;
  sourceBundledBody: string;
  sourceLinkOnlyBody: string;
  sourceCountLabel: string;
  sourcesLoadFailed: string;

  statusAvailable: string;
  statusAnnounced: string;
  statusDiscontinued: string;

  compatSourceClaim: string;
  compatDocumented: string;
  compatLikely: string;
  compatLimitation: string;
  compatInsufficient: string;
};

const en: LocaleCopy = {
  appName: 'CCTV Device Library',
  tabFind: 'Find',
  tabLibrary: 'Library',
  tabSaved: 'Saved',
  tabTools: 'Tools',
  tabMore: 'More',

  back: 'Back',
  close: 'Close',
  clear: 'Clear',
  cancel: 'Cancel',
  retry: 'Try again',
  loading: 'Loading',
  loadFailed: 'The catalogue could not be opened on this device.',
  notFound: 'Not found',
  unknown: 'Unknown',

  search: 'Search',
  scan: 'Scan',
  save: 'Save',
  saved: 'Saved',
  remove: 'Remove',
  viewAll: 'View all',
  showMore: 'Show more',
  showLess: 'Show less',
  results: 'results',
  devices: 'devices',
  deviceSingular: 'device',
  brands: 'brands',
  source: 'Source',
  sources: 'Sources',
  officialLink: 'Official link',
  officialLinks: 'Official links',
  openLink: 'Open link',
  linkOpenFailed: 'This link could not be opened on this device.',

  kindCamera: 'Camera',
  kindRecorder: 'Recorder',
  kindNetwork: 'Network device',
  cameras: 'Cameras',
  recorders: 'Recorders',
  networkDevices: 'Network devices',
  allDevices: 'All devices',

  findTitle: 'Find a device',
  findIntro: 'Search the offline catalogue by brand, model, or device type.',
  searchLabel: 'Search devices',
  searchPlaceholder: 'Brand or model, for example DS-2CD2143',
  scanLabel: 'Scan model label',
  scanHint: 'Read a QR or barcode on the device or box',
  browseByType: 'Browse by type',
  browseByTypeBody: 'Open a category and narrow it by brand.',
  recentlyViewed: 'Recently viewed',
  noRecents: 'Devices you open appear here.',
  savedShortcut: 'Saved devices',
  noSavedShortcut: 'Save devices to keep them here.',
  noResultsTitle: 'No matching device',
  noResultsBody:
    'Try a shorter model, another brand, or browse a category. Unknown devices stay unknown; no specifications are guessed.',
  searchOfflineNote: 'Search works without a connection.',
  searchExamples: 'Examples',
  exampleQueryOne: 'Hikvision dome',
  exampleQueryTwo: 'PoE switch',
  exampleQueryThree: '4 channel NVR',
  searchFailed: 'Search could not run. Try again.',

  libraryTitle: 'Library',
  libraryIntro: 'Device records, categories, and brands in the bundled catalogue.',
  catalogueCoverage: 'Catalogue coverage',
  browseByCategory: 'Browse by category',
  topBrands: 'Top brands',
  librarySourceNote:
    'Built from CC0 public datasets. Manufacturer photos and manuals are linked, never copied into the app.',
  browseKind: 'Browse',
  browseBrand: 'Brand',
  browseEmpty: 'No devices in this view',
  browseEmptyBody: 'Choose another category or brand, or search by model.',
  browseLoading: 'Loading devices',
  browseLoadMore: 'Load more',
  browseShowing: 'Showing',
  devicesLoadFailed: 'Devices could not be loaded. Try again.',

  deviceTitle: 'Device',
  deviceNotFound: 'This device is not in the bundled catalogue.',
  technicalSpecs: 'Technical specifications',
  noSpecifications: 'No specifications listed',
  noSpecificationsBody:
    'The source does not list usable specifications for this record. Nothing is filled in by the app.',
  specificationCoverage: 'Specification coverage',
  sourceClaimsNote: 'Specifications are source claims, not field measurements.',
  compatibility: 'Compatibility',
  noCompatibility: 'No compatibility claims',
  noCompatibilityBody:
    'This record has no source-backed compatibility statement. Test the combination before relying on it.',
  compatibilityNote:
    'Compatibility is shown only when a source states it. A missing row means unknown, not incompatible.',
  aliases: 'Aliases',
  alsoKnownAs: 'Also known as',
  lifecycle: 'Lifecycle',
  releaseYear: 'Release year',
  endSale: 'End of sale',
  endSupport: 'End of support',
  lastVerified: 'Last source check',
  dataset: 'Dataset',
  primarySource: 'Primary source',
  sourceCount: 'Source count',
  saveDevice: 'Save device',
  removeDevice: 'Remove from saved',
  wiringForDevice: 'Wiring reference',
  openWiring: 'Open wiring reference',
  linksOpenNote: 'Official links open outside the app.',
  noLinks: 'No official links',
  noLinksBody: 'The source does not provide a usable official link for this record.',
  missingFields: 'Not listed',
  missingFieldsBody: 'Fields the source does not state are left blank.',
  specificationsUnknown: 'Specification fields the source does not state are shown as not listed.',
  sourceClaimShort: 'Source claim',

  guidesTitle: 'Field guides',
  guidesIntro: 'Short guides written for this app. Official manuals stay with their manufacturers.',
  guideRead: 'Read guide',
  guideSourcesNote: 'These guides are authored reference notes, not manufacturer manuals.',
  guideNotFound: 'This guide is not in the bundled catalogue.',
  noGuides: 'No field guides are bundled in this catalogue.',
  guideCategoryInstallation: 'Installation',
  guideCategoryField: 'Field work',
  guideCategoryNetwork: 'Network',
  guideCategoryReference: 'Reference',
  guideCategorySafety: 'Safety',

  wiringTitle: 'Wiring reference',
  wiringIntro:
    'Common low-voltage layouts. Confirm every pinout on the device label or official manual before connecting power.',
  wiringSafety: 'Safety',
  wiringSafetyBody:
    'Work dead where possible. Confirm polarity, supply rating, and cable voltage drop. Do not connect mains wiring unless you are qualified to do so.',
  wiringCheckLabel: 'Check before power',
  wiringPoePlate: 'PoE camera run',
  wiringAnalogPlate: 'Analog camera and DVR',
  wiringNetworkPlate: 'Recorder, switch, and router',
  wiringPoeCaption: 'Camera data and power share one Ethernet cable from a PoE switch or injector.',
  wiringAnalogCaption: 'Video arrives on coax. Power arrives on a separate low-voltage pair.',
  wiringNetworkCaption: 'Cameras and recorder share the switch. The router stays on the network edge.',
  wiringOpenGuide: 'Read the wiring guide',
  wiringLegendPower: 'Power',
  wiringLegendData: 'Data',
  wiringPowerAndData: 'Power and data',
  wiringVideo: 'Video',
  wiringLowVoltagePower: 'Low-voltage power',
  wiringPowerPair: 'Power pair',

  toolsTitle: 'Tools',
  toolsIntro: 'Calculators and references for common field checks.',
  toolPoe: 'PoE budget',
  toolPoeBody: 'Compare camera load with switch or injector budget.',
  toolStorage: 'Storage estimate',
  toolStorageBody: 'Estimate recorder disk size from bitrate and retention.',
  toolSubnet: 'IPv4 subnet',
  toolSubnetBody: 'Find the network, host range, and broadcast address.',
  toolWiring: 'Wiring reference',
  toolWiringBody: 'PoE, analog, and network connection plates.',
  toolGuides: 'Field guides',
  toolGuidesBody: 'Installation, network, and safety notes.',

  calculate: 'Calculate',
  reset: 'Reset',
  result: 'Result',
  poeBudgetLabel: 'Switch or injector budget (W)',
  poeLoadLabel: 'Load per device (W)',
  poeCountLabel: 'Device count',
  poeTotal: 'Total load',
  poeHeadroom: 'Headroom',
  poeUtilisation: 'Budget used',
  poeOverBudget: 'Over budget',
  poeWithinBudget: 'Within budget',
  poeAssumption: 'Use the rated PoE budget, not the power supply size. Long cable runs lose power.',
  poeInvalid: 'Enter a positive budget and count, and a load of zero or more.',

  storageBitrate: 'Bitrate per camera (Mbps)',
  storageCameras: 'Camera count',
  storageDays: 'Retention (days)',
  storageHours: 'Recording hours per day',
  storageTotal: 'Estimated storage',
  storageHeadroom: 'With 10 percent headroom',
  storageAssumption:
    'Decimal terabytes, continuous recording. Motion recording, audio, and recorder overhead are not modelled.',
  storageInvalid: 'Enter positive values and at most 24 hours per day.',
  enterPositiveNumber: 'Enter a number greater than zero.',
  enterNonNegativeNumber: 'Enter zero or more.',
  enterPositiveWhole: 'Enter a positive whole number.',
  enterHoursRange: 'Enter between 1 and 24 hours.',

  subnetAddress: 'IPv4 address',
  subnetPrefix: 'Prefix length',
  subnetNetwork: 'Network',
  subnetBroadcast: 'Broadcast',
  subnetFirst: 'First host',
  subnetLast: 'Last host',
  subnetHosts: 'Usable hosts',
  subnetInvalid: 'Enter a valid IPv4 address and a prefix from 0 to 32.',
  subnetNote: 'This is arithmetic only. It does not scan, ping, or change any device.',
  enterIpv4: 'Enter a valid IPv4 address.',
  enterPrefixRange: 'Enter a prefix from 0 to 32.',

  scanTitle: 'Scan a label',
  scanIntro: 'Read a QR or barcode on the device or its box. The code is used only as local search text.',
  scanPermissionTitle: 'Camera permission',
  scanPermissionBody: 'The camera is used to read a printed code. No photo is stored or uploaded.',
  scanAllow: 'Allow camera',
  scanUnavailable: 'Camera unavailable',
  scanUnavailableBody: 'No usable camera was found. Enter the code or model below instead.',
  scanFrameHint: 'Place the code inside the frame',
  scanFormats: 'QR, EAN, Code 128, and Code 39',
  scanManualLabel: 'Code or model',
  scanManualPlaceholder: 'Enter printed code or model',
  scanAction: 'Search this code',
  scanNoCandidatesTitle: 'No model in this code',
  scanNoCandidatesBody: 'The code did not contain a model-like string. Search the printed text or type the model.',
  scanResultTitle: 'Catalogue matches',
  scanAgain: 'Scan again',
  scanTorchOn: 'Turn torch on',
  scanTorchOff: 'Turn torch off',
  scanCodeLabel: 'Scanned code',
  scanSearchCode: 'Search scanned code',
  scanPrivacy: 'Codes stay on this device. URLs in a code are never opened.',
  scanWebNote: 'Camera scanning is not available in the web preview. Enter the printed code or model below.',
  scanPermissionDenied: 'Camera permission was denied. Enter the code or model below.',
  scanLooking: 'Looking for a code',
  scanEnterManually: 'Enter code manually',

  savedTitle: 'Saved',
  savedIntro: 'Devices you keep for field work, stored on this device.',
  savedEmptyTitle: 'Nothing saved yet',
  savedEmptyBody: 'Open a device and save it to keep its specifications close.',
  savedBrowse: 'Browse the catalogue',
  recentsTitle: 'Recently viewed',
  recentsEmpty: 'Viewed devices appear here.',
  savedOnDevice: 'Saved on this device only. No account or sync.',

  moreTitle: 'More',
  moreIntro: 'Language, catalogue details, sources, and data handling.',
  languageLabel: 'Language',
  languageBody: 'Interface language. Model numbers and standards stay as written.',
  english: 'English',
  amharic: 'አማርኛ',
  catalogueSection: 'Catalogue',
  catalogueVersionLabel: 'Catalogue version',
  catalogueBuiltLabel: 'Built',
  catalogueDevicesLabel: 'Devices',
  catalogueBrandsLabel: 'Brands',
  catalogueSchemaLabel: 'Format',
  dataSection: 'Data handling',
  dataBody:
    'The catalogue is read-only and bundled with the app. Saved devices and recent views stay on this device.',
  dataCredentials: 'No camera credentials, default passwords, or network scanning.',
  dataPrices: 'No prices or stock data. The app does not invent either.',
  dataSources: 'Specifications and compatibility are source claims, not measurements.',
  sourcesSection: 'Sources and licences',
  sourcesBody: 'See the bundled datasets and the sources kept as links.',
  viewSources: 'View sources',
  aboutSection: 'About',
  aboutBody: 'An offline device library for CCTV and network technicians working in the field.',
  aboutLicence: 'Bundled datasets are CC0. Original drawings and guides are part of this app.',
  webPreviewNote: 'Web preview uses a representative sample, not the full catalogue.',
  translationNote: 'Amharic technical review is pending. Model identifiers stay in Latin script.',
  catalogueWarning: 'Specifications are source claims, not field measurements.',
  openSourceLicences: 'Source and licence details',

  sourcesTitle: 'Sources',
  sourcesIntro: 'Bundled data is listed with its licence. Link-only sources are not copied into the app.',
  bundled: 'Bundled',
  linkOnly: 'Link only',
  licence: 'Licence',
  attribution: 'Attribution',
  sourceNote: 'Note',
  noSources: 'No sources are listed.',
  openSource: 'Open source page',
  sourceBundledBody: 'Bundled data used to build the offline catalogue.',
  sourceLinkOnlyBody: 'Reference source kept as a link. Its content is not bundled.',
  sourceCountLabel: 'sources',
  sourcesLoadFailed: 'Sources could not be loaded. Try again.',

  statusAvailable: 'Available',
  statusAnnounced: 'Announced',
  statusDiscontinued: 'Discontinued',

  compatSourceClaim: 'Source claim',
  compatDocumented: 'Documented compatible',
  compatLikely: 'Likely compatible, test required',
  compatLimitation: 'Known limitation',
  compatInsufficient: 'Insufficient data',
};

const am: LocaleCopy = {
  appName: 'የሲሲቲቪ መሣሪያ ቤተ-መጽሐፍት',
  tabFind: 'ፈልግ',
  tabLibrary: 'ማውጫ',
  tabSaved: 'የተቀመጡ',
  tabTools: 'መሣሪያ',
  tabMore: 'ተጨማሪ',

  back: 'ተመለስ',
  close: 'ዝጋ',
  clear: 'አጽዳ',
  cancel: 'ሰርዝ',
  retry: 'እንደገና ይሞክሩ',
  loading: 'በመጫን ላይ',
  loadFailed: 'ካታሎጉ በዚህ መሣሪያ ላይ ሊከፈት አልቻለም።',
  notFound: 'አልተገኘም',
  unknown: 'ያልታወቀ',

  search: 'ፍለጋ',
  scan: 'ቃኝ',
  save: 'አስቀምጥ',
  saved: 'ተቀምጧል',
  remove: 'አስወግድ',
  viewAll: 'ሁሉንም ይመልከቱ',
  showMore: 'ተጨማሪ አሳይ',
  showLess: 'ያነሰ አሳይ',
  results: 'ውጤቶች',
  devices: 'መሣሪያዎች',
  deviceSingular: 'መሣሪያ',
  brands: 'ብራንዶች',
  source: 'ምንጭ',
  sources: 'ምንጮች',
  officialLink: 'ይፋዊ አገናኝ',
  officialLinks: 'ይፋዊ አገናኞች',
  openLink: 'አገናኙን ክፈት',
  linkOpenFailed: 'ይህ አገናኝ በዚህ መሣሪያ ላይ ሊከፈት አልቻለም።',

  kindCamera: 'ካሜራ',
  kindRecorder: 'መቅጃ',
  kindNetwork: 'የኔትወርክ መሣሪያ',
  cameras: 'ካሜራዎች',
  recorders: 'መቅጃዎች',
  networkDevices: 'የኔትወርክ መሣሪያዎች',
  allDevices: 'ሁሉም መሣሪያዎች',

  findTitle: 'መሣሪያ ይፈልጉ',
  findIntro: 'ካታሎጉን በብራንድ፣ በሞዴል ወይም በመሣሪያ ዓይነት ይፈልጉ።',
  searchLabel: 'መሣሪያዎችን ይፈልጉ',
  searchPlaceholder: 'ብራንድ ወይም ሞዴል፣ ለምሳሌ DS-2CD2143',
  scanLabel: 'የሞዴል መለያ ይቃኙ',
  scanHint: 'በመሣሪያው ወይም በሳጥኑ ላይ ያለውን QR ወይም ባርኮድ ያንብቡ',
  browseByType: 'በዓይነት ያስሱ',
  browseByTypeBody: 'ምድብ ይክፈቱና በብራንድ ያጥብቁ።',
  recentlyViewed: 'በቅርቡ የታዩ',
  noRecents: 'የከፈቷቸው መሣሪያዎች እዚህ ይታያሉ።',
  savedShortcut: 'የተቀመጡ መሣሪያዎች',
  noSavedShortcut: 'መሣሪያዎችን አስቀምጠው እዚህ ያቆዩ።',
  noResultsTitle: 'ተመሳሳይ መሣሪያ አልተገኘም',
  noResultsBody:
    'አጭር ሞዴል፣ ሌላ ብራንድ ወይም ምድብ ይሞክሩ። ያልታወቁ መሣሪያዎች ያልታወቁ ሆነው ይቆያሉ፤ ዝርዝር መረጃ አይገመትም።',
  searchOfflineNote: 'ፍለጋው ያለ ኢንተርኔት ይሰራል።',
  searchExamples: 'ምሳሌዎች',
  exampleQueryOne: 'Hikvision dome',
  exampleQueryTwo: 'PoE switch',
  exampleQueryThree: '4 channel NVR',
  searchFailed: 'ፍለጋው ሊሠራ አልቻለም። እንደገና ይሞክሩ።',

  libraryTitle: 'ማውጫ',
  libraryIntro: 'በተካተተው ካታሎግ ውስጥ የመሣሪያ መዝገቦች፣ ምድቦችና ብራንዶች።',
  catalogueCoverage: 'የካታሎግ ሽፋን',
  browseByCategory: 'በምድብ ያስሱ',
  topBrands: 'ዋና ብራንዶች',
  librarySourceNote:
    'ከCC0 ይፋዊ የውሂብ ስብስቦች የተገነባ። የአምራች ፎቶዎችና መመሪያዎች በአገናኝ ብቻ ይታያሉ፣ ወደ መተግበሪያው አይቀዳም።',
  browseKind: 'ያስሱ',
  browseBrand: 'ብራንድ',
  browseEmpty: 'በዚህ እይታ መሣሪያ የለም',
  browseEmptyBody: 'ሌላ ምድብ ወይም ብራንድ ይምረጡ፣ ወይም በሞዴል ይፈልጉ።',
  browseLoading: 'መሣሪያዎች በመጫን ላይ',
  browseLoadMore: 'ተጨማሪ ጫን',
  browseShowing: 'በማሳየት ላይ',
  devicesLoadFailed: 'መሣሪያዎቹ ሊጫኑ አልቻሉም። እንደገና ይሞክሩ።',

  deviceTitle: 'መሣሪያ',
  deviceNotFound: 'ይህ መሣሪያ በተካተተው ካታሎግ ውስጥ የለም።',
  technicalSpecs: 'የቴክኒክ ዝርዝር',
  noSpecifications: 'የተዘረዘረ ዝርዝር የለም',
  noSpecificationsBody:
    'ምንጩ ለዚህ መዝገብ ጠቃሚ ዝርዝር አልዘረዘረም። መተግበሪያው ምንም አይሞላም።',
  specificationCoverage: 'የዝርዝር ሽፋን',
  sourceClaimsNote: 'ዝርዝሩ የምንጭ መግለጫ ነው፣ የመስክ መለኪያ አይደለም።',
  compatibility: 'ተኳሃኝነት',
  noCompatibility: 'የተኳሃኝነት መግለጫ የለም',
  noCompatibilityBody:
    'ይህ መዝገብ በምንጭ የተደገፈ የተኳሃኝነት መግለጫ የለውም። ከመተማመንዎ በፊት ጥምሩን ይፈትኑ።',
  compatibilityNote:
    'ተኳሃኝነት የሚታየው ምንጭ ሲገልጸው ብቻ ነው። የጎደለ ረድፍ ማለት ያልታወቀ ነው፣ ተኳሃኝ አይደለም ማለት አይደለም።',
  aliases: 'ሌሎች ስሞች',
  alsoKnownAs: 'በተጨማሪ የሚታወቅ',
  lifecycle: 'የሕይወት ዑደት',
  releaseYear: 'የተለቀቀበት ዓመት',
  endSale: 'የሽያጭ መጨረሻ',
  endSupport: 'የድጋፍ መጨረሻ',
  lastVerified: 'የመጨረሻ የምንጭ ማረጋገጫ',
  dataset: 'የውሂብ ስብስብ',
  primarySource: 'ዋና ምንጭ',
  sourceCount: 'የምንጮች ብዛት',
  saveDevice: 'መሣሪያውን አስቀምጥ',
  removeDevice: 'ከተቀመጡት አስወግድ',
  wiringForDevice: 'የሽቦ ማጣቀሻ',
  openWiring: 'የሽቦ ማጣቀሻውን ክፈት',
  linksOpenNote: 'ይፋዊ አገናኞች ከመተግበሪያው ውጭ ይከፈታሉ።',
  noLinks: 'ይፋዊ አገናኝ የለም',
  noLinksBody: 'ምንጩ ለዚህ መዝገብ ጠቃሚ ይፋዊ አገናኝ አልሰጠም።',
  missingFields: 'አልተዘረዘረም',
  missingFieldsBody: 'ምንጩ ያልገለጸው መስክ ባዶ ሆኖ ይቀራል።',
  specificationsUnknown: 'ምንጩ ያልገለጻቸው የዝርዝር መስኮች አልተዘረዘሩም ተብለው ይታያሉ።',
  sourceClaimShort: 'የምንጭ መግለጫ',

  guidesTitle: 'የመስክ መመሪያዎች',
  guidesIntro: 'ለዚህ መተግበሪያ የተጻፉ አጭር መመሪያዎች። ይፋዊ መመሪያዎች ከአምራቾቻቸው ጋር ይቆያሉ።',
  guideRead: 'መመሪያውን አንብብ',
  guideSourcesNote: 'እነዚህ መመሪያዎች ለዚህ መተግበሪያ የተዘጋጁ ማጣቀሻዎች ናቸው፣ የአምራች መመሪያ አይደሉም።',
  guideNotFound: 'ይህ መመሪያ በተካተተው ካታሎግ ውስጥ የለም።',
  noGuides: 'በዚህ ካታሎግ ውስጥ ምንም የመስክ መመሪያ አልተካተተም።',
  guideCategoryInstallation: 'መትከል',
  guideCategoryField: 'የመስክ ሥራ',
  guideCategoryNetwork: 'ኔትወርክ',
  guideCategoryReference: 'ማጣቀሻ',
  guideCategorySafety: 'ደህንነት',

  wiringTitle: 'የሽቦ ማጣቀሻ',
  wiringIntro:
    'የተለመዱ የዝቅተኛ ቮልቴጅ አቀራረቦች። ኃይል ከመስጠትዎ በፊት በመሣሪያው መለያ ወይም በይፋዊ መመሪያ ላይ ያለውን የፒን አቀራረብ ያረጋግጡ።',
  wiringSafety: 'ደህንነት',
  wiringSafetyBody:
    'በተቻለ መጠን ኃይል አቋርጠው ይሥሩ። ፖላሪቲ፣ የኃይል ምንጭ አቅምና የሽቦ ቮልት መውረድ ያረጋግጡ። ብቁ ካልሆኑ የኤሌክትሪክ ሽቦ አያገናኙ።',
  wiringCheckLabel: 'ከኃይል በፊት ያረጋግጡ',
  wiringPoePlate: 'የPoE ካሜራ መስመር',
  wiringAnalogPlate: 'አናሎግ ካሜራና DVR',
  wiringNetworkPlate: 'መቅጃ፣ ስዊችና ራውተር',
  wiringPoeCaption: 'የካሜራ ውሂብና ኃይል ከPoE ስዊች ወይም ኢንጀክተር በአንድ የኤተርኔት ሽቦ ይጓጓዛሉ።',
  wiringAnalogCaption: 'ቪዲዮ በኮአክስ ይመጣል። ኃይል በተለየ የዝቅተኛ ቮልቴጅ ጥንድ ይመጣል።',
  wiringNetworkCaption: 'ካሜራዎችና መቅጃው ስዊቹን ይጋራሉ። ራውተሩ በኔትወርክ ጠርዝ ላይ ይቆያል።',
  wiringOpenGuide: 'የሽቦ መመሪያውን አንብብ',
  wiringLegendPower: 'ኃይል',
  wiringLegendData: 'ውሂብ',
  wiringPowerAndData: 'ኃይልና ውሂብ',
  wiringVideo: 'ቪዲዮ',
  wiringLowVoltagePower: 'ዝቅተኛ ቮልቴጅ',
  wiringPowerPair: 'የኃይል ጥንድ',

  toolsTitle: 'መሣሪያዎች',
  toolsIntro: 'ለተለመዱ የመስክ ማረጋገጫዎች ስሌቶችና ማጣቀሻዎች።',
  toolPoe: 'የPoE በጀት',
  toolPoeBody: 'የካሜራ ጫናን ከስዊች ወይም ከኢንጀክተር በጀት ጋር ያነጻጽሩ።',
  toolStorage: 'የማከማቻ ግምት',
  toolStorageBody: 'ከቢትሬትና ከማቆያ ጊዜ የመቅጃ ዲስክ መጠን ይገምቱ።',
  toolSubnet: 'IPv4 ንዑስ ኔትወርክ',
  toolSubnetBody: 'ኔትወርኩን፣ የአስተናጋጅ ክልሉንና የብሮድካስት አድራሻውን ይፈልጉ።',
  toolWiring: 'የሽቦ ማጣቀሻ',
  toolWiringBody: 'የPoE፣ አናሎግና ኔትወርክ ግንኙነት አቀራረቦች።',
  toolGuides: 'የመስክ መመሪያዎች',
  toolGuidesBody: 'የመትከል፣ የኔትወርክና የደህንነት ማስታወሻዎች።',

  calculate: 'አስላ',
  reset: 'እንደገና አስጀምር',
  result: 'ውጤት',
  poeBudgetLabel: 'የስዊች ወይም ኢንጀክተር በጀት (W)',
  poeLoadLabel: 'ጫና በአንድ መሣሪያ (W)',
  poeCountLabel: 'የመሣሪያ ብዛት',
  poeTotal: 'ጠቅላላ ጫና',
  poeHeadroom: 'ቀሪ አቅም',
  poeUtilisation: 'የተጠቀመ በጀት',
  poeOverBudget: 'ከበጀት በላይ',
  poeWithinBudget: 'በበጀት ውስጥ',
  poeAssumption: 'የተጠቀሰውን የPoE በጀት ይጠቀሙ፣ የኃይል ምንጩን መጠን አይደለም። ረዥም ሽቦ ኃይል ያጣል።',
  poeInvalid: 'አዎንታዊ በጀትና ብዛት፣ እንዲሁም ዜሮ ወይም ከዚያ በላይ ጫና ያስገቡ።',

  storageBitrate: 'ቢትሬት በአንድ ካሜራ (Mbps)',
  storageCameras: 'የካሜራ ብዛት',
  storageDays: 'የማቆያ ጊዜ (ቀናት)',
  storageHours: 'የቀረጻ ሰዓት በቀን',
  storageTotal: 'የሚገመት ማከማቻ',
  storageHeadroom: 'ከ10 በመቶ ተጨማሪ አቅም ጋር',
  storageAssumption:
    'በአስርዮሽ ቴራባይት፣ ቀጣይ ቀረጻ። የእንቅስቃሴ ቀረጻ፣ ድምጽና የመቅጃ ተጨማሪ ጫና አልተቆጠረም።',
  storageInvalid: 'አዎንታዊ እሴቶችንና በቀን ቢበዛ 24 ሰዓት ያስገቡ።',
  enterPositiveNumber: 'ከዜሮ በላይ ቁጥር ያስገቡ።',
  enterNonNegativeNumber: 'ዜሮ ወይም ከዚያ በላይ ቁጥር ያስገቡ።',
  enterPositiveWhole: 'አዎንታዊ ሙሉ ቁጥር ያስገቡ።',
  enterHoursRange: 'ከ1 እስከ 24 ሰዓት ያስገቡ።',

  subnetAddress: 'የIPv4 አድራሻ',
  subnetPrefix: 'የቅድመ ቁልፍ ርዝመት',
  subnetNetwork: 'ኔትወርክ',
  subnetBroadcast: 'ብሮድካስት',
  subnetFirst: 'የመጀመሪያ አስተናጋጅ',
  subnetLast: 'የመጨረሻ አስተናጋጅ',
  subnetHosts: 'ጥቅም ላይ የሚውሉ አስተናጋጆች',
  subnetInvalid: 'ትክክለኛ የIPv4 አድራሻና ከ0 እስከ 32 ቅድመ ቁልፍ ያስገቡ።',
  subnetNote: 'ይህ ስሌት ብቻ ነው። ምንም መሣሪያ አይቃኝም፣ አይጠራም፣ አይለወጥም።',
  enterIpv4: 'ትክክለኛ የIPv4 አድራሻ ያስገቡ።',
  enterPrefixRange: 'ከ0 እስከ 32 ቅድመ ቁጥር ያስገቡ።',

  scanTitle: 'መለያ ይቃኙ',
  scanIntro: 'በመሣሪያው ወይም በሳጥኑ ላይ ያለውን QR ወይም ባርኮድ ያንብቡ። ኮዱ እንደ አካባቢ ፍለጋ ጽሑፍ ብቻ ይጠቀማል።',
  scanPermissionTitle: 'የካሜራ ፈቃድ',
  scanPermissionBody: 'ካሜራው የታተመ ኮድ ለማንበብ ብቻ ይጠቀማል። ፎቶ አይቀመጥም፣ አይላክም።',
  scanAllow: 'ካሜራ ይፍቀዱ',
  scanUnavailable: 'ካሜራ አይገኝም',
  scanUnavailableBody: 'ጥቅም ላይ የሚውል ካሜራ አልተገኘም። ከዚህ በታች ኮዱን ወይም ሞዴሉን ያስገቡ።',
  scanFrameHint: 'ኮዱን በማዕቀፉ ውስጥ ያድርጉ',
  scanFormats: 'QR፣ EAN፣ Code 128 እና Code 39',
  scanManualLabel: 'ኮድ ወይም ሞዴል',
  scanManualPlaceholder: 'የታተመ ኮድ ወይም ሞዴል ያስገቡ',
  scanAction: 'ይህን ኮድ ፈልግ',
  scanNoCandidatesTitle: 'በዚህ ኮድ ውስጥ ሞዴል የለም',
  scanNoCandidatesBody: 'ኮዱ ከሞዴል ጋር የሚመሳሰል ጽሑፍ አልያዘም። የታተመውን ጽሑፍ ይፈልጉ ወይም ሞዴሉን ይተይቡ።',
  scanResultTitle: 'የካታሎግ ውጤቶች',
  scanAgain: 'እንደገና ቃኝ',
  scanTorchOn: 'ብርሃን አብራ',
  scanTorchOff: 'ብርሃን አጥፋ',
  scanCodeLabel: 'የተቃኘ ኮድ',
  scanSearchCode: 'የተቃኘውን ኮድ ፈልግ',
  scanPrivacy: 'ኮዶች በዚህ መሣሪያ ላይ ይቆያሉ። በኮድ ውስጥ ያሉ አገናኞች ፈጽሞ አይከፈቱም።',
  scanWebNote: 'በድረ-ገጽ ቅድመ-እይታ የካሜራ ቃና አይገኝም። የታተመውን ኮድ ወይም ሞዴሉን ከዚህ በታች ያስገቡ።',
  scanPermissionDenied: 'የካሜራ ፈቃድ ተከልክሏል። ከዚህ በታች ኮዱን ወይም ሞዴሉን ያስገቡ።',
  scanLooking: 'ኮድ በመፈለግ ላይ',
  scanEnterManually: 'ኮድ በእጅ ያስገቡ',

  savedTitle: 'የተቀመጡ',
  savedIntro: 'ለመስክ ሥራ የሚያስቀምጧቸው መሣሪያዎች፣ በዚህ መሣሪያ ላይ።',
  savedEmptyTitle: 'እስካሁን ምንም አልተቀመጠም',
  savedEmptyBody: 'መሣሪያ ከፍተው ዝርዝሩን በቅርብ ለማቆየት ያስቀምጡት።',
  savedBrowse: 'ካታሎጉን ያስሱ',
  recentsTitle: 'በቅርቡ የታዩ',
  recentsEmpty: 'የተመለከቷቸው መሣሪያዎች እዚህ ይታያሉ።',
  savedOnDevice: 'በዚህ መሣሪያ ላይ ብቻ ተቀምጧል። አካውንት ወይም ማመሳሰል የለም።',

  moreTitle: 'ተጨማሪ',
  moreIntro: 'ቋንቋ፣ የካታሎግ ዝርዝር፣ ምንጮችና የውሂብ አያያዝ።',
  languageLabel: 'ቋንቋ',
  languageBody: 'የገጽታ ቋንቋ። የሞዴል ቁጥሮችና መመዘኛዎች እንደተጻፉ ይቆያሉ።',
  english: 'English',
  amharic: 'አማርኛ',
  catalogueSection: 'ካታሎግ',
  catalogueVersionLabel: 'የካታሎግ ስሪት',
  catalogueBuiltLabel: 'የተገነባበት',
  catalogueDevicesLabel: 'መሣሪያዎች',
  catalogueBrandsLabel: 'ብራንዶች',
  catalogueSchemaLabel: 'ቅርጸት',
  dataSection: 'የውሂብ አያያዝ',
  dataBody: 'ካታሎጉ ተነባቢ ብቻ ነው፣ ከመተግበሪያው ጋር ይቀመጣል። የተቀመጡ መሣሪያዎችና የቅርብ እይታዎች በዚህ መሣሪያ ላይ ይቆያሉ።',
  dataCredentials: 'የካሜራ ምስክርነቶች፣ ነባሪ የይለፍ ቃላት ወይም የኔትወርክ ቃና የለም።',
  dataPrices: 'የዋጋ ወይም የክምችት ውሂብ የለም። መተግበሪያው ሁለቱንም አይፈጥርም።',
  dataSources: 'ዝርዝርና ተኳሃኝነት የምንጭ መግለጫ ነው፣ መለኪያ አይደለም።',
  sourcesSection: 'ምንጮችና ፈቃዶች',
  sourcesBody: 'የተካተቱትን የውሂብ ስብስቦችና በአገናኝ የተቀመጡ ምንጮች ይመልከቱ።',
  viewSources: 'ምንጮችን ይመልከቱ',
  aboutSection: 'ስለ መተግበሪያው',
  aboutBody: 'በመስክ ለሚሠሩ የሲሲቲቪና የኔትወርክ ቴክኒሻኖች ከመስመር ውጭ የመሣሪያ ቤተ-መጽሐፍት።',
  aboutLicence: 'የተካተቱ የውሂብ ስብስቦች CC0 ናቸው። ዋናዎቹ ሥዕሎችና መመሪያዎች የዚህ መተግበሪያ አካል ናቸው።',
  webPreviewNote: 'የድር ቅድመ እይታ ሙሉውን ካታሎግ አይደለም፣ ወኪል ናሙና ይጠቀማል።',
  translationNote: 'የአማርኛ የቴክኒክ ግምገማ በመካሄድ ላይ ነው። የሞዴል መለያዎች በላቲን ፊደል ይቆያሉ።',
  catalogueWarning: 'ዝርዝሩ የምንጭ መግለጫ ነው፣ የመስክ መለኪያ አይደለም።',
  openSourceLicences: 'የምንጭና ፈቃድ ዝርዝር',

  sourcesTitle: 'ምንጮች',
  sourcesIntro: 'የተካተተው ውሂብ ከፈቃዱ ጋር ተዘርዝሯል። በአገናኝ ብቻ ያሉ ምንጮች ወደ መተግበሪያው አይቀዳሙም።',
  bundled: 'ተካትቷል',
  linkOnly: 'በአገናኝ ብቻ',
  licence: 'ፈቃድ',
  attribution: 'ምስጋና',
  sourceNote: 'ማስታወሻ',
  noSources: 'ምንም ምንጭ አልተዘረዘረም።',
  openSource: 'የምንጭ ገጽ ክፈት',
  sourceBundledBody: 'ከመስመር ውጭ ካታሎጉን ለመገንባት የተጠቀመ የተካተተ ውሂብ።',
  sourceLinkOnlyBody: 'በአገናኝ የተቀመጠ ማጣቀሻ ምንጭ። ይዘቱ አልተካተተም።',
  sourceCountLabel: 'ምንጮች',
  sourcesLoadFailed: 'ምንጮቹ ሊጫኑ አልቻሉም። እንደገና ይሞክሩ።',

  statusAvailable: 'ይገኛል',
  statusAnnounced: 'ተገልጿል',
  statusDiscontinued: 'ተቋርጧል',

  compatSourceClaim: 'የምንጭ መግለጫ',
  compatDocumented: 'በሰነድ የተረጋገጠ ተኳሃኝ',
  compatLikely: 'ተኳሃኝ ይመስላል፣ ሙከራ ያስፈልጋል',
  compatLimitation: 'የታወቀ ገደብ',
  compatInsufficient: 'በቂ ውሂብ የለም',
};

export const copy: Record<Locale, LocaleCopy> = { en, am };

export function t(locale: Locale, key: keyof LocaleCopy): string {
  return copy[locale][key];
}

export function categoryLabel(locale: Locale, category: string): string {
  const labels: Record<string, { en: string; am: string }> = {
    bullet: { en: 'Bullet', am: 'ቡሌት' },
    dome: { en: 'Dome', am: 'ዶም' },
    turret: { en: 'Turret', am: 'ተረት' },
    ptz: { en: 'PTZ', am: 'PTZ' },
    box: { en: 'Box', am: 'ቦክስ' },
    panoramic: { en: 'Panoramic', am: 'ፓኖራሚክ' },
    fisheye: { en: 'Fisheye', am: 'ፊሽአይ' },
    'dual-lens': { en: 'Dual-lens', am: 'ሁለት ሌንስ' },
    doorbell: { en: 'Doorbell', am: 'የበር ደወል' },
    covert: { en: 'Covert', am: 'ድብቅ' },
    floodlight: { en: 'Floodlight', am: 'ፍሎድላይት' },
    nvr: { en: 'NVR', am: 'NVR' },
    dvr: { en: 'DVR', am: 'DVR' },
    hybrid: { en: 'Hybrid recorder', am: 'Hybrid መቅጃ' },
    access_point: { en: 'Access point', am: 'Access point' },
    poe_switch: { en: 'PoE switch', am: 'PoE switch' },
    switch: { en: 'Switch', am: 'Switch' },
    wireless_device: { en: 'Wireless device', am: 'Wireless device' },
    router: { en: 'Router', am: 'Router' },
  };
  const label = labels[category];
  if (label) return label[locale];
  return category.replace(/[_-]+/g, ' ').replace(/^./, c => c.toUpperCase());
}

export function kindLabel(locale: Locale, kind: 'camera' | 'recorder' | 'network'): string {
  return t(locale, kind === 'camera' ? 'kindCamera' : kind === 'recorder' ? 'kindRecorder' : 'kindNetwork');
}

export function kindPlural(locale: Locale, kind: 'camera' | 'recorder' | 'network'): string {
  return t(locale, kind === 'camera' ? 'cameras' : kind === 'recorder' ? 'recorders' : 'networkDevices');
}

export function statusLabel(locale: Locale, status: string | null): string | null {
  if (status === 'available') return t(locale, 'statusAvailable');
  if (status === 'announced') return t(locale, 'statusAnnounced');
  if (status === 'discontinued') return t(locale, 'statusDiscontinued');
  return null;
}

export function compatibilityLabel(locale: Locale, state: string): string {
  if (state === 'documented_compatible') return t(locale, 'compatDocumented');
  if (state === 'likely_compatible_test_required') return t(locale, 'compatLikely');
  if (state === 'known_limitation') return t(locale, 'compatLimitation');
  if (state === 'insufficient_data') return t(locale, 'compatInsufficient');
  return t(locale, 'compatSourceClaim');
}

export function guideTitle(
  locale: Locale,
  guide: { titleEn: string; titleAm: string },
): string {
  return locale === 'am' && guide.titleAm ? guide.titleAm : guide.titleEn;
}

export function guideCategoryLabel(locale: Locale, category: string): string {
  if (category === 'installation') return t(locale, 'guideCategoryInstallation');
  if (category === 'field') return t(locale, 'guideCategoryField');
  if (category === 'network') return t(locale, 'guideCategoryNetwork');
  if (category === 'reference') return t(locale, 'guideCategoryReference');
  if (category === 'safety') return t(locale, 'guideCategorySafety');
  return category;
}

export function resultCount(locale: Locale, count: number): string {
  return `${count} ${t(locale, 'results')}`;
}

export function deviceCount(locale: Locale, count: number): string {
  return `${count} ${t(locale, count === 1 ? 'deviceSingular' : 'devices')}`;
}
