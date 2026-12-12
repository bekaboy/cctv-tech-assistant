import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { categoryLabel, t, type Locale } from '../i18n';
import { useTheme, useType } from '../theme';

export type WiringKind = 'poe' | 'analog' | 'network';

function Label({
  x,
  y,
  children,
  color,
  fontFamily,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  children: string;
  color: string;
  fontFamily?: string;
  anchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <SvgText
      x={x}
      y={y}
      fill={color}
      fontFamily={fontFamily}
      fontSize={11}
      textAnchor={anchor}
    >
      {children}
    </SvgText>
  );
}

/**
 * Original wiring plates. They show topology and cable type only. Pinouts and
 * polarity always come from the device label or official manual.
 */
export function WiringPlate({ kind, locale }: { kind: WiringKind; locale: Locale }) {
  const { color } = useTheme();
  const labelFont = useType(locale)(11).fontFamily;
  const camera = t(locale, 'kindCamera');
  const poeSwitch = categoryLabel(locale, 'poe_switch');
  const nvr = categoryLabel(locale, 'nvr');
  const dvr = categoryLabel(locale, 'dvr');
  const router = categoryLabel(locale, 'router');

  const PlateLabel = (props: {
    x: number;
    y: number;
    children: string;
    color: string;
    anchor?: 'start' | 'middle' | 'end';
  }) => <Label {...props} fontFamily={labelFont} />;
  const ink = color.text1;
  const quiet = color.text3;
  const power = color.brand;
  const data = color.text2;
  const stroke = 1.3;
  const fill = 'none' as const;

  return (
    <Svg width="100%" height={170} viewBox="0 0 320 170" accessible={false}>
      {kind === 'poe' ? (
        <>
          <Rect x={14} y={46} width={44} height={22} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Path d="M20 46 L26 40 L54 40 L58 46" stroke={ink} strokeWidth={stroke} fill={fill} />
          <Circle cx={50} cy={57} r={6} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Circle cx={50} cy={57} r={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Line x1={30} y1={68} x2={30} y2={80} stroke={ink} strokeWidth={stroke} />
          <Rect x={18} y={80} width={24} height={4} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Rect x={116} y={48} width={58} height={24} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={122} y={57} width={7} height={6} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={132} y={57} width={7} height={6} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={142} y={57} width={7} height={6} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={152} y={57} width={7} height={6} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Circle cx={166} cy={54} r={1.8} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Rect x={226} y={42} width={64} height={34} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Line x1={232} y1={52} x2={284} y2={52} stroke={ink} strokeWidth={stroke} />
          <Line x1={232} y1={61} x2={284} y2={61} stroke={ink} strokeWidth={stroke} />
          <Circle cx={278} cy={47} r={1.6} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Line x1={58} y1={57} x2={116} y2={60} stroke={power} strokeWidth={1.6} />
          <Circle cx={88} cy={58} r={1.8} stroke={power} strokeWidth={1.4} fill={fill} />
          <PlateLabel x={87} y={44} color={power}>
            PoE
          </PlateLabel>

          <Line x1={174} y1={60} x2={226} y2={60} stroke={data} strokeWidth={1.6} />
          <PlateLabel x={200} y={52} color={quiet}>
            LAN
          </PlateLabel>

          <PlateLabel x={36} y={104} color={quiet}>
            {camera}
          </PlateLabel>
          <PlateLabel x={145} y={92} color={quiet}>
            {poeSwitch}
          </PlateLabel>
          <PlateLabel x={258} y={92} color={quiet}>
            {nvr}
          </PlateLabel>

          <Line x1={14} y1={130} x2={44} y2={130} stroke={power} strokeWidth={1.6} />
          <PlateLabel x={50} y={133} color={quiet} anchor="start">
            {t(locale, 'wiringPowerAndData')}
          </PlateLabel>
          <Line x1={144} y1={130} x2={174} y2={130} stroke={data} strokeWidth={1.6} />
          <PlateLabel x={180} y={133} color={quiet} anchor="start">
            {t(locale, 'wiringLegendData')}
          </PlateLabel>
        </>
      ) : null}

      {kind === 'analog' ? (
        <>
          <Rect x={14} y={40} width={44} height={22} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Circle cx={50} cy={51} r={6} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Line x1={30} y1={62} x2={30} y2={76} stroke={ink} strokeWidth={stroke} />
          <Rect x={18} y={76} width={24} height={4} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Rect x={196} y={34} width={74} height={38} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Line x1={202} y1={45} x2={264} y2={45} stroke={ink} strokeWidth={stroke} />
          <Line x1={202} y1={55} x2={264} y2={55} stroke={ink} strokeWidth={stroke} />
          <Circle cx={258} cy={39} r={1.6} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={206} y={62} width={10} height={5} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={220} y={62} width={10} height={5} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={234} y={62} width={10} height={5} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Rect x={24} y={118} width={40} height={20} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Line x1={32} y1={128} x2={56} y2={128} stroke={ink} strokeWidth={stroke} />
          <PlateLabel x={44} y={113} color={quiet}>
            12 V DC
          </PlateLabel>

          <Path d="M58 51 C104 51 120 42 196 42" stroke={data} strokeWidth={1.6} />
          <PlateLabel x={126} y={34} color={quiet}>
            BNC coax
          </PlateLabel>

          <Line x1={44} y1={118} x2={30} y2={80} stroke={power} strokeWidth={1.5} strokeDasharray="4 3" />
          <PlateLabel x={74} y={130} color={quiet} anchor="start">
            {t(locale, 'wiringPowerPair')}
          </PlateLabel>

          <PlateLabel x={36} y={34} color={quiet}>
            {camera}
          </PlateLabel>
          <PlateLabel x={232} y={24} color={quiet}>
            {dvr}
          </PlateLabel>

          <Line x1={14} y1={152} x2={44} y2={152} stroke={data} strokeWidth={1.6} />
          <PlateLabel x={50} y={155} color={quiet} anchor="start">
            {t(locale, 'wiringVideo')}
          </PlateLabel>
          <Line x1={124} y1={152} x2={154} y2={152} stroke={power} strokeWidth={1.5} strokeDasharray="4 3" />
          <PlateLabel x={160} y={155} color={quiet} anchor="start">
            {t(locale, 'wiringLowVoltagePower')}
          </PlateLabel>
        </>
      ) : null}

      {kind === 'network' ? (
        <>
          <Rect x={12} y={24} width={38} height={18} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Circle cx={42} cy={33} r={5} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={12} y={88} width={38} height={18} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Circle cx={42} cy={97} r={5} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Rect x={112} y={54} width={58} height={24} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={118} y={63} width={7} height={6} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={128} y={63} width={7} height={6} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={138} y={63} width={7} height={6} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Rect x={148} y={63} width={7} height={6} rx={1} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Circle cx={162} cy={60} r={1.8} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Rect x={224} y={24} width={62} height={30} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Line x1={230} y1={34} x2={280} y2={34} stroke={ink} strokeWidth={stroke} />
          <Line x1={230} y1={43} x2={280} y2={43} stroke={ink} strokeWidth={stroke} />
          <Circle cx={274} cy={29} r={1.6} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Rect x={224} y={96} width={62} height={20} rx={2} stroke={ink} strokeWidth={stroke} fill={fill} />
          <Line x1={234} y1={96} x2={228} y2={82} stroke={ink} strokeWidth={stroke} />
          <Line x1={276} y1={96} x2={282} y2={82} stroke={ink} strokeWidth={stroke} />
          <Circle cx={246} cy={106} r={1.8} stroke={ink} strokeWidth={stroke} fill={fill} />

          <Line x1={50} y1={33} x2={112} y2={58} stroke={power} strokeWidth={1.6} />
          <PlateLabel x={78} y={36} color={power}>
            PoE
          </PlateLabel>
          <Line x1={50} y1={97} x2={112} y2={74} stroke={power} strokeWidth={1.6} />
          <PlateLabel x={78} y={100} color={power}>
            PoE
          </PlateLabel>

          <Line x1={170} y1={60} x2={224} y2={40} stroke={data} strokeWidth={1.6} />
          <PlateLabel x={196} y={42} color={quiet}>
            LAN
          </PlateLabel>
          <Line x1={170} y1={72} x2={224} y2={104} stroke={data} strokeWidth={1.6} />
          <PlateLabel x={196} y={96} color={quiet}>
            WAN
          </PlateLabel>

          <PlateLabel x={31} y={17} color={quiet}>
            {`${camera} 1`}
          </PlateLabel>
          <PlateLabel x={31} y={81} color={quiet}>
            {`${camera} 2`}
          </PlateLabel>
          <PlateLabel x={141} y={48} color={quiet}>
            {poeSwitch}
          </PlateLabel>
          <PlateLabel x={255} y={17} color={quiet}>
            {nvr}
          </PlateLabel>
          <PlateLabel x={255} y={89} color={quiet}>
            {router}
          </PlateLabel>

          <Line x1={12} y1={136} x2={42} y2={136} stroke={power} strokeWidth={1.6} />
          <PlateLabel x={48} y={139} color={quiet} anchor="start">
            PoE
          </PlateLabel>
          <Line x1={98} y1={136} x2={128} y2={136} stroke={data} strokeWidth={1.6} />
          <PlateLabel x={134} y={139} color={quiet} anchor="start">
            Ethernet
          </PlateLabel>
        </>
      ) : null}
    </Svg>
  );
}
