import type { Locale } from '../i18n';
import {
  formatCount,
  formatDecimal,
  formatWeightGrams,
  humanizeKey,
  sentenceCase,
} from './format';
import { SPEC_KEYS } from './spec';
import type { DeviceKind } from './types';

interface Label {
  en: string;
  am: string;
}

const LABELS: Record<string, Label> = {
  res: { en: 'Resolution', am: 'ሪዞሉሽን' },
  sensor: { en: 'Sensor', am: 'ሴንሰር' },
  lens: { en: 'Lens', am: 'ሌንስ' },
  fov: { en: 'Field of view', am: 'የእይታ መስክ' },
  night: { en: 'Night vision', am: 'የሌሊት እይታ' },
  power: { en: 'Power', am: 'ኃይል' },
  psrc: { en: 'Power sources', am: 'የኃይል ምንጮች' },
  conn: { en: 'Connections', am: 'ግንኙነቶች' },
  proto: { en: 'Protocols', am: 'ፕሮቶኮሎች' },
  video: { en: 'Video', am: 'ቪዲዮ' },
  audio: { en: 'Audio', am: 'ድምጽ' },
  storage: { en: 'Storage', am: 'ማከማቻ' },
  ptz: { en: 'Pan and tilt', am: 'የመዞርና የማዘንበል' },
  ip: { en: 'Ingress protection', am: 'የውሃና የተቧድን መከላከያ' },
  ik: { en: 'Impact protection', am: 'የድብደባ መከላከያ' },
  env: { en: 'Environment', am: 'አካባቢ' },
  temp: { en: 'Operating temperature', am: 'የሥራ ሙቀት' },
  dims: { en: 'Dimensions', am: 'ልኬቶች' },
  wt_g: { en: 'Weight', am: 'ክብደት' },
  soc: { en: 'System on chip', am: 'የሲስተም ቺፕ' },
  cloud: { en: 'Cloud dependency', am: 'የደመና ጥገኝነት' },
  markets: { en: 'Markets', am: 'ገበያዎች' },
  status: { en: 'Lifecycle status', am: 'የሕይወት ዑደት ሁኔታ' },
  year: { en: 'Release year', am: 'የተለቀቀበት ዓመት' },
  eos: { en: 'End of sale', am: 'የሽያጭ መጨረሻ' },
  eol: { en: 'End of support', am: 'የድጋፍ መጨረሻ' },
  gen: { en: 'Generation', am: 'ትውልድ' },
  ndaa: { en: 'NDAA restriction', am: 'የNDAA ገደብ' },
  features: { en: 'Features', am: 'ባህሪያት' },
  ch: { en: 'Channels', am: 'ቻናሎች' },
  rec_kind: { en: 'Recorder type', am: 'የመቅረጫ ዓይነት' },
  analog: { en: 'Analog channels', am: 'አናሎግ ቻናሎች' },
  outputs: { en: 'Video outputs', am: 'የቪዲዮ ውጤቶች' },
  net: { en: 'Network', am: 'ኔትወርክ' },
  poe: { en: 'PoE', am: 'PoE' },
  bw: { en: 'Bandwidth', am: 'ባንድዊድዝ' },
  alarm: { en: 'Alarm inputs/outputs', am: 'የአላርም ግቤት/ውጤት' },
  usb: { en: 'USB', am: 'USB' },
  remote: { en: 'Remote access', am: 'የርቀት መዳረሻ' },
  wt_cond: { en: 'Operating weight', am: 'የሥራ ክብደት' },
  form: { en: 'Form factor', am: 'ቅርጽ' },
  compat: { en: 'Compatibility claims', am: 'የተኳሃኝነት መግለጫዎች' },
  desc: { en: 'Description', am: 'መግለጫ' },
  part: { en: 'Part number', am: 'የክፍል ቁጥር' },
  u: { en: 'Rack units', am: 'የራክ አሃዶች' },
  full: { en: 'Full depth', am: 'ሙሉ ጥልቀት' },
  wt: { en: 'Weight', am: 'ክብደት' },
  ports: { en: 'Ports', am: 'ወደቦች' },
  eth: { en: 'Ethernet ports', am: 'የኤተርኔት ወደቦች' },
  eth_types: { en: 'Ethernet types', am: 'የኤተርኔት ዓይነቶች' },
  wifi_n: { en: 'Wi-Fi', am: 'Wi-Fi' },
  wifi_types: { en: 'Wi-Fi standards', am: 'የWi-Fi መመዘኛዎች' },
  radios: { en: 'Radios', am: 'ራዲዮዎች' },
  io: { en: 'Other ports', am: 'ሌሎች ወደቦች' },
  lenses: { en: 'Lenses', am: 'ሌንሶች' },
  focal: { en: 'Focal length', am: 'የትኩረት ርዝመት' },
  aperture: { en: 'Aperture', am: 'አፐርቸር' },
  type: { en: 'Type', am: 'ዓይነት' },
  range: { en: 'Range', am: 'ክልል' },
  lowLight: { en: 'Low-light colour', am: 'በዝቅተኛ ብርሃን ቀለም' },
  method: { en: 'Method', am: 'ዘዴ' },
  ratedPower: { en: 'Rated power', am: 'የተጠቀሰ ኃይል' },
  voltage: { en: 'Voltage', am: 'ቮልቴጅ' },
  poeClass: { en: 'PoE class', am: 'የPoE ክፍል' },
  supply: { en: 'Supply', am: 'አቅርቦት' },
  pse: { en: 'PSE ports', am: 'የPSE ወደቦች' },
  pd: { en: 'PD ports', am: 'የPD ወደቦች' },
  standard: { en: 'Standard', am: 'መመዘኛ' },
  codecs: { en: 'Codecs', am: 'ኮዴኮች' },
  frameRate: { en: 'Frame rate', am: 'የፍሬም ፍጥነት' },
  streams: { en: 'Streams', am: 'ዥረቶች' },
  bays: { en: 'Drive bays', am: 'የዲስክ ቤቶች' },
  driveInterface: { en: 'Drive interface', am: 'የዲስክ ግንኙነት' },
  maxCapacity: { en: 'Maximum capacity', am: 'ከፍተኛ አቅም' },
  onCamera: { en: 'On-camera storage', am: 'በካሜራ ላይ ማከማቻ' },
  sdMax: { en: 'SD card maximum', am: 'ከፍተኛ የSD ካርድ' },
  recorderStorage: { en: 'Recorder storage', am: 'የመቅረጫ ማከማቻ' },
  speed: { en: 'Speed', am: 'ፍጥነት' },
  inbound: { en: 'Inbound', am: 'ገቢ' },
  outbound: { en: 'Outbound', am: 'ወጪ' },
  poeBudget: { en: 'PoE budget', am: 'የPoE በጀት' },
  poePorts: { en: 'PoE ports', am: 'የPoE ወደቦች' },
  count: { en: 'Count', am: 'ብዛት' },
  examples: { en: 'Examples', am: 'ምሳሌዎች' },
  powerPorts: { en: 'Power ports', am: 'የኃይል ወደቦች' },
  consolePorts: { en: 'Console ports', am: 'የኮንሶል ወደቦች' },
  stream: { en: 'Stream', am: 'ዥረት' },
  resolution: { en: 'Resolution', am: 'ሪዞሉሽን' },
};

export function specLabel(locale: Locale, key: string): string {
  return LABELS[key]?.[locale] ?? sentenceCase(humanizeKey(key));
}

export interface SpecFieldView {
  label: string;
  value: string;
}

export interface SpecTable {
  head: string[];
  rows: string[][];
}

export interface SpecValueView {
  text?: string;
  fields?: SpecFieldView[];
  table?: SpecTable;
  items?: string[];
}

export interface SectionDefinition {
  key: string;
  title: Label;
  keys: string[];
}

const CAMERA_SECTIONS: SectionDefinition[] = [
  {
    key: 'imaging',
    title: { en: 'Imaging and lens', am: 'ምስልና ሌንስ' },
    keys: ['res', 'sensor', 'lens', 'fov'],
  },
  {
    key: 'night',
    title: { en: 'Night and power', am: 'ሌሊትና ኃይል' },
    keys: ['night', 'power', 'psrc'],
  },
  {
    key: 'network',
    title: { en: 'Network and environment', am: 'ኔትወርክና አካባቢ' },
    keys: ['conn', 'proto', 'ip', 'ik', 'env', 'temp'],
  },
  {
    key: 'video',
    title: { en: 'Video, audio and storage', am: 'ቪዲዮ፣ ድምጽና ማከማቻ' },
    keys: ['video', 'audio', 'storage'],
  },
  {
    key: 'physical',
    title: { en: 'Physical', am: 'አካላዊ' },
    keys: ['ptz', 'dims', 'wt_g'],
  },
  {
    key: 'lifecycle',
    title: { en: 'Lifecycle and compliance', am: 'የሕይወት ዑደትና ተገዢነት' },
    keys: ['cloud', 'markets', 'status', 'year', 'eos', 'eol', 'gen', 'ndaa'],
  },
  {
    key: 'features',
    title: { en: 'Features', am: 'ባህሪያት' },
    keys: ['features'],
  },
];

const RECORDER_SECTIONS: SectionDefinition[] = [
  {
    key: 'channels',
    title: { en: 'Channels and recording', am: 'ቻናሎችና ቀረጻ' },
    keys: ['ch', 'rec_kind', 'analog', 'outputs'],
  },
  {
    key: 'storage',
    title: { en: 'Storage', am: 'ማከማቻ' },
    keys: ['storage'],
  },
  {
    key: 'network',
    title: { en: 'Network and PoE', am: 'ኔትወርክና PoE' },
    keys: ['net', 'poe', 'proto', 'bw'],
  },
  {
    key: 'io',
    title: { en: 'Alarm, audio and USB', am: 'አላርም፣ ድምጽና USB' },
    keys: ['alarm', 'audio', 'usb', 'remote'],
  },
  {
    key: 'physical',
    title: { en: 'Power and physical', am: 'ኃይልና አካላዊ' },
    keys: ['wt_cond', 'power', 'form', 'dims', 'wt_g', 'temp'],
  },
  {
    key: 'lifecycle',
    title: { en: 'Lifecycle and compliance', am: 'የሕይወት ዑደትና ተገዢነት' },
    keys: ['ndaa', 'cloud', 'status', 'year'],
  },
  {
    key: 'compat',
    title: { en: 'Compatibility claims', am: 'የተኳሃኝነት መግለጫዎች' },
    keys: ['compat'],
  },
  {
    key: 'features',
    title: { en: 'Features', am: 'ባህሪያት' },
    keys: ['features'],
  },
];

const NETWORK_SECTIONS: SectionDefinition[] = [
  {
    key: 'description',
    title: { en: 'Description', am: 'መግለጫ' },
    keys: ['desc', 'part'],
  },
  {
    key: 'interfaces',
    title: { en: 'Interfaces', am: 'ግንኙነቶች' },
    keys: ['ports', 'eth', 'eth_types'],
  },
  {
    key: 'wireless',
    title: { en: 'Wireless', am: 'ሽቦ አልባ' },
    keys: ['wifi_n', 'wifi_types', 'radios'],
  },
  {
    key: 'poe',
    title: { en: 'Power over Ethernet', am: 'በኤተርኔት ኃይል' },
    keys: ['poe'],
  },
  {
    key: 'physical',
    title: { en: 'Physical', am: 'አካላዊ' },
    keys: ['u', 'full', 'wt', 'io'],
  },
];

const SECTIONS: Record<DeviceKind, SectionDefinition[]> = {
  camera: CAMERA_SECTIONS,
  recorder: RECORDER_SECTIONS,
  network: NETWORK_SECTIONS,
};

export function specSections(kind: DeviceKind): { key: string; title: string }[] {
  return SECTIONS[kind].map(section => ({ key: section.key, title: '' }));
}

export function specSectionDefinitions(kind: DeviceKind): SectionDefinition[] {
  return SECTIONS[kind];
}

export function specSectionTitle(locale: Locale, section: SectionDefinition): string {
  return section.title[locale];
}

export function presentSectionKeys(
  kind: DeviceKind,
  specs: Record<string, unknown>,
  section: SectionDefinition,
): string[] {
  return section.keys.filter(key => specs[key] !== undefined && specs[key] !== null);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function present(value: unknown): boolean {
  return value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0);
}

function join(values: unknown): string {
  if (!Array.isArray(values)) return '';
  return values
    .filter(present)
    .map(value => (typeof value === 'string' ? value : String(value)))
    .join(', ');
}

function formatPrimitive(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return formatCount(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

function formatGeneric(value: unknown): string {
  if (!present(value)) return '—';
  if (Array.isArray(value)) return value.map(formatGeneric).join(', ');
  if (isObject(value)) {
    return Object.entries(value)
      .filter(([, item]) => present(item))
      .map(([key, item]) => `${sentenceCase(humanizeKey(key))}: ${formatGeneric(item)}`)
      .join(' · ');
  }
  return formatPrimitive(value);
}

function mapPowerSource(value: string): string {
  const map: Record<string, string> = {
    poe: 'PoE',
    dc: 'DC',
    ac: 'AC',
    'ac-mains': 'AC mains',
    usb: 'USB',
    battery: 'Battery',
    solar: 'Solar',
  };
  return map[value] ?? value;
}

function mapConnection(value: string): string {
  const map: Record<string, string> = {
    ethernet: 'Ethernet',
    wifi: 'Wi-Fi',
    coax: 'Coax',
    '4g': '4G',
    '5g': '5G',
  };
  return map[value] ?? value;
}

function mapEnvironment(value: string): string {
  const map: Record<string, string> = {
    indoor: 'Indoor',
    outdoor: 'Outdoor',
  };
  return map[value] ?? value;
}

function mapCloud(value: string): string {
  const map: Record<string, string> = {
    local: 'Local only',
    'cloud-optional': 'Cloud optional',
    'cloud-required': 'Cloud required',
  };
  return map[value] ?? value;
}

function mapRecorderKind(value: string): string {
  const map: Record<string, string> = {
    nvr: 'NVR',
    dvr: 'DVR',
    hybrid: 'Hybrid',
  };
  return map[value] ?? value;
}

function mapStatus(value: string): string {
  const map: Record<string, string> = {
    available: 'Available',
    announced: 'Announced',
    discontinued: 'Discontinued',
  };
  return map[value] ?? value;
}

function mapPoeStandard(value: string): string {
  return value
    .replace(/^type(\d+)-/i, 'Type $1 ')
    .replace(/ieee802\.3/gi, 'IEEE 802.3')
    .replace(/\s+/g, ' ')
    .trim();
}

function fieldsForObject(
  locale: Locale,
  value: Record<string, unknown>,
  definitions: { key: string; labelKey: string; format?: (item: unknown) => string }[],
): SpecFieldView[] {
  return definitions
    .filter(definition => present(value[definition.key]))
    .map(definition => ({
      label: specLabel(locale, definition.labelKey),
      value: definition.format
        ? definition.format(value[definition.key])
        : formatGeneric(value[definition.key]),
    }));
}

function tableForStreams(locale: Locale, value: unknown): SpecTable | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const rows = value
    .filter(Array.isArray)
    .map(row => [String(row[0] ?? '—'), String(row[1] ?? '—'), `${formatPrimitive(row[2])} fps`]);
  if (rows.length === 0) return undefined;
  return {
    head: [specLabel(locale, 'stream'), specLabel(locale, 'resolution'), specLabel(locale, 'frameRate')],
    rows,
  };
}

function tableForPorts(locale: Locale, value: unknown): SpecTable | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const rows: string[][] = [];
  for (const port of value) {
    if (!isObject(port)) continue;
    const names = Array.isArray(port.names) ? port.names.map(String) : [];
    const examples = names.length > 3 ? `${names.slice(0, 3).join(', ')} …` : names.join(', ');
    rows.push([
      formatPrimitive(port.n),
      String(port.t ?? '—').toUpperCase(),
      examples || '—',
    ]);
  }
  if (rows.length === 0) return undefined;
  return {
    head: [specLabel(locale, 'count'), specLabel(locale, 'type'), specLabel(locale, 'examples')],
    rows,
  };
}

export function describeSpecValue(
  locale: Locale,
  key: string,
  value: unknown,
): SpecValueView | null {
  if (!present(value)) return null;

  if (key === 'features') {
    if (Array.isArray(value)) {
      return { items: value.filter(present).map(String) };
    }
    return { text: formatGeneric(value) };
  }

  if (key === 'res') {
    if (Array.isArray(value)) {
      const megapixels = value[0];
      const width = value[1];
      const height = value[2];
      const label = value[3];
      if (typeof width === 'number' && typeof height === 'number') {
        const prefix = typeof megapixels === 'number' ? `${formatCount(megapixels)} MP · ` : '';
        const suffix = typeof label === 'string' && label ? ` (${label})` : '';
        return { text: `${prefix}${formatCount(width)} × ${formatCount(height)}${suffix}` };
      }
    }
    return { text: formatGeneric(value) };
  }

  if (key === 'lens' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        { key: 'n', labelKey: 'lenses', format: item => formatCount(Number(item)) },
        { key: 'mm', labelKey: 'focal' },
        { key: 'ap', labelKey: 'aperture' },
      ]),
    };
  }

  if (key === 'night' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        {
          key: 't',
          labelKey: 'type',
          format: item =>
            item === 'ir' ? 'IR' : item === 'white' ? 'White light' : String(item),
        },
        {
          key: 'r',
          labelKey: 'range',
          format: item => `${formatDecimal(Number(item), 1)} m`,
        },
        {
          key: 'luxc',
          labelKey: 'lowLight',
          format: item => `${formatDecimal(Number(item), 3)} lux`,
        },
      ]),
    };
  }

  if (key === 'power' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        { key: 'm', labelKey: 'method' },
        {
          key: 'w',
          labelKey: 'ratedPower',
          format: item => `${formatDecimal(Number(item), 2)} W`,
        },
        { key: 'v', labelKey: 'voltage' },
        { key: 'pc', labelKey: 'poeClass', format: formatPrimitive },
        { key: 'supply', labelKey: 'supply' },
        {
          key: 'pse',
          labelKey: 'pse',
          format: item => formatCount(Number(item)),
        },
        {
          key: 'pd',
          labelKey: 'pd',
          format: item => formatCount(Number(item)),
        },
      ]),
    };
  }

  if (key === 'video' && isObject(value)) {
    const fields: SpecFieldView[] = [];
    if (present(value.c)) {
      fields.push({
        label: specLabel(locale, 'codecs'),
        value: Array.isArray(value.c) ? value.c.map(String).join(', ') : formatGeneric(value.c),
      });
    }
    if (present(value.fps)) {
      fields.push({
        label: specLabel(locale, 'frameRate'),
        value: `${formatPrimitive(value.fps)} fps`,
      });
    }
    const table = tableForStreams(locale, value.s);
    return { fields, ...(table ? { table } : null) };
  }

  if (key === 'storage' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        {
          key: 'bays',
          labelKey: 'bays',
          format: item => formatCount(Number(item)),
        },
        { key: 'if', labelKey: 'driveInterface' },
        {
          key: 'max_tb',
          labelKey: 'maxCapacity',
          format: item => `${formatDecimal(Number(item), 2)} TB`,
        },
        { key: 'on', labelKey: 'onCamera', format: formatPrimitive },
        {
          key: 'sd',
          labelKey: 'sdMax',
          format: item => `${formatCount(Number(item))} GB`,
        },
        { key: 'nvr', labelKey: 'recorderStorage', format: formatPrimitive },
      ]),
    };
  }

  if (key === 'net' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        { key: 'ports', labelKey: 'ports', format: formatPrimitive },
        {
          key: 'mbps',
          labelKey: 'speed',
          format: item => `${formatCount(Number(item))} Mbps`,
        },
      ]),
    };
  }

  if (key === 'poe' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        {
          key: 'ports',
          labelKey: 'poePorts',
          format: item => formatCount(Number(item)),
        },
        {
          key: 'w',
          labelKey: 'poeBudget',
          format: item => `${formatDecimal(Number(item), 2)} W`,
        },
        {
          key: 'pse',
          labelKey: 'pse',
          format: item => formatCount(Number(item)),
        },
        {
          key: 'pd',
          labelKey: 'pd',
          format: item => formatCount(Number(item)),
        },
        {
          key: 'std',
          labelKey: 'standard',
          format: item =>
            Array.isArray(item) ? item.map(entry => mapPoeStandard(String(entry))).join(', ') : mapPoeStandard(String(item)),
        },
      ]),
    };
  }

  if (key === 'bw' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        {
          key: 'in',
          labelKey: 'inbound',
          format: item => `${formatCount(Number(item))} Mbps`,
        },
        {
          key: 'out',
          labelKey: 'outbound',
          format: item => `${formatCount(Number(item))} Mbps`,
        },
      ]),
    };
  }

  if (key === 'io' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        {
          key: 'power_ports',
          labelKey: 'powerPorts',
          format: item => formatCount(Number(item)),
        },
        {
          key: 'console_ports',
          labelKey: 'consolePorts',
          format: item => formatCount(Number(item)),
        },
      ]),
    };
  }

  if (key === 'ports') {
    const table = tableForPorts(locale, value);
    if (table) return { table };
  }

  if (key === 'wt' && Array.isArray(value) && value.length >= 2) {
    return { text: `${formatDecimal(Number(value[0]), 2)} ${String(value[1])}` };
  }

  if (key === 'wt_g' && typeof value === 'number') {
    return { text: formatWeightGrams(value) };
  }

  if ((key === 'year' || key === 'eos' || key === 'eol') && typeof value === 'number') {
    return { text: formatCount(value) };
  }

  if (key === 'ndaa' || key === 'full') {
    return { text: value ? 'Yes' : 'No' };
  }

  if (key === 'status') {
    return { text: mapStatus(String(value)) };
  }

  if (key === 'cloud') {
    return { text: mapCloud(String(value)) };
  }

  if (key === 'rec_kind') {
    return { text: mapRecorderKind(String(value)) };
  }

  if (key === 'psrc' && Array.isArray(value)) {
    return { text: value.map(item => mapPowerSource(String(item))).join(', ') };
  }

  if (key === 'conn' && Array.isArray(value)) {
    return { text: value.map(item => mapConnection(String(item))).join(', ') };
  }

  if (key === 'proto' && Array.isArray(value)) {
    return { text: value.map(item => String(item).toUpperCase()).join(', ') };
  }

  if (key === 'env' && Array.isArray(value)) {
    return { text: value.map(item => mapEnvironment(String(item))).join(', ') };
  }

  if (key === 'markets' && Array.isArray(value)) {
    return { text: value.map(item => sentenceCase(String(item))).join(', ') };
  }

  if (key === 'eth_types' && Array.isArray(value)) {
    return { text: value.map(item => String(item).toUpperCase()).join(', ') };
  }

  if (key === 'wifi_types' && Array.isArray(value)) {
    return { text: value.map(item => String(item).toUpperCase()).join(', ') };
  }

  if (key === 'outputs' && Array.isArray(value)) {
    return { text: value.map(String).join(', ') };
  }

  if (key === 'ch' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        { key: 'ip', labelKey: 'ip', format: item => `${formatCount(Number(item))} IP` },
        {
          key: 'analog',
          labelKey: 'analog',
          format: item => `${formatCount(Number(item))} analog`,
        },
        { key: 'total', labelKey: 'ch', format: item => formatCount(Number(item)) },
      ]),
    };
  }

  if (key === 'analog' && isObject(value)) {
    return {
      fields: fieldsForObject(locale, value, [
        {
          key: 'analog',
          labelKey: 'analog',
          format: item => `${formatCount(Number(item))} analog`,
        },
      ]),
    };
  }

  if (key === 'watts' && typeof value === 'number') {
    return { text: `${formatDecimal(value, 2)} W` };
  }

  if (Array.isArray(value)) {
    if (value.every(item => typeof item === 'string' || typeof item === 'number')) {
      return { text: join(value) };
    }
    return { text: formatGeneric(value) };
  }

  if (isObject(value)) {
    const fields = Object.entries(value)
      .filter(([, item]) => present(item))
      .map(([field, item]) => ({
        label: specLabel(locale, field),
        value: formatGeneric(item),
      }));
    return fields.length ? { fields } : null;
  }

  return { text: formatPrimitive(value) };
}

const IMPORTANT_KEYS: Record<DeviceKind, string[]> = {
  camera: ['res', 'sensor', 'lens', 'power', 'proto'],
  recorder: ['ch', 'storage', 'net', 'power'],
  network: ['ports', 'eth', 'poe'],
};

export function missingImportantKeys(
  kind: DeviceKind,
  specs: Record<string, unknown>,
): string[] {
  return IMPORTANT_KEYS[kind].filter(key => !present(specs[key]));
}

export function importantSpecKeys(kind: DeviceKind): readonly string[] {
  return IMPORTANT_KEYS[kind];
}

export function importantSpecCoverage(
  kind: DeviceKind,
  specs: Record<string, unknown>,
): { present: number; total: number } {
  const keys = IMPORTANT_KEYS[kind];
  return {
    present: keys.filter(key => present(specs[key])).length,
    total: keys.length,
  };
}

export function allSpecKeys(kind: DeviceKind): readonly string[] {
  return SPEC_KEYS[kind];
}
