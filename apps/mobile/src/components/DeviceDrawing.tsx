import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import type { DeviceKind } from '../catalogue/types';
import { useTheme } from '../theme';

/**
 * Original monochrome line drawings. They describe the form factor only and
 * are not manufacturer product images.
 */
export function DeviceDrawing({
  kind,
  category,
  width = 48,
  height = 32,
  color,
  detail = false,
}: {
  kind: DeviceKind;
  category: string;
  width?: number;
  height?: number;
  color?: string;
  detail?: boolean;
}) {
  const theme = useTheme();
  const stroke = color ?? (detail ? theme.color.text1 : theme.color.text2);
  const common = {
    stroke,
    strokeWidth: detail ? 1.4 : 1.6,
    fill: 'none' as const,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg width={width} height={height} viewBox="0 0 120 80" accessible={false}>
      {kind === 'camera' && category === 'bullet' ? (
        <>
          <Rect x={30} y={24} width={52} height={20} rx={2} {...common} />
          <Path d="M30 24 L38 20 L82 20 L82 24" {...common} />
          <Circle cx={72} cy={34} r={7} {...common} />
          <Circle cx={72} cy={34} r={2.5} {...common} />
          <Line x1={48} y1={44} x2={48} y2={57} {...common} />
          <Rect x={34} y={57} width={28} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'dome' ? (
        <>
          <Path d="M30 54 A30 30 0 0 1 90 54" {...common} />
          <Path d="M38 54 A22 22 0 0 1 82 54" {...common} />
          <Line x1={28} y1={54} x2={92} y2={54} {...common} />
          <Rect x={34} y={54} width={52} height={5} rx={1} {...common} />
          <Circle cx={60} cy={47} r={6} {...common} />
          <Circle cx={60} cy={47} r={2} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'turret' ? (
        <>
          <Circle cx={58} cy={38} r={17} {...common} />
          <Path d="M48 25 A22 22 0 0 1 76 30" {...common} />
          <Circle cx={67} cy={36} r={5.5} {...common} />
          <Line x1={58} y1={55} x2={58} y2={59} {...common} />
          <Rect x={32} y={59} width={52} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'ptz' ? (
        <>
          <Rect x={38} y={20} width={44} height={20} rx={2} {...common} />
          <Circle cx={78} cy={30} r={6} {...common} />
          <Path d="M48 40 L44 48" {...common} />
          <Path d="M72 40 L76 48" {...common} />
          <Path d="M44 48 C44 58 76 58 76 48" {...common} />
          <Rect x={46} y={60} width={28} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'box' ? (
        <>
          <Rect x={38} y={25} width={44} height={27} rx={2} {...common} />
          <Circle cx={74} cy={38} r={8} {...common} />
          <Circle cx={74} cy={38} r={3} {...common} />
          <Line x1={60} y1={25} x2={60} y2={15} {...common} />
          <Line x1={48} y1={15} x2={72} y2={15} {...common} />
          <Line x1={48} y1={52} x2={48} y2={58} {...common} />
          <Rect x={34} y={58} width={28} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'panoramic' ? (
        <>
          <Rect x={20} y={28} width={80} height={17} rx={3} {...common} />
          <Circle cx={36} cy={36.5} r={4.5} {...common} />
          <Circle cx={60} cy={36.5} r={4.5} {...common} />
          <Circle cx={84} cy={36.5} r={4.5} {...common} />
          <Line x1={60} y1={45} x2={60} y2={56} {...common} />
          <Rect x={44} y={56} width={32} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'fisheye' ? (
        <>
          <Path d="M32 56 A28 28 0 0 1 88 56" {...common} />
          <Circle cx={60} cy={50} r={10} {...common} />
          <Circle cx={60} cy={50} r={4} {...common} />
          <Line x1={30} y1={56} x2={90} y2={56} {...common} />
          <Rect x={38} y={56} width={44} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'dual-lens' ? (
        <>
          <Rect x={32} y={26} width={56} height={24} rx={3} {...common} />
          <Circle cx={49} cy={38} r={6} {...common} />
          <Circle cx={71} cy={38} r={6} {...common} />
          <Line x1={60} y1={50} x2={60} y2={58} {...common} />
          <Rect x={42} y={58} width={36} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'doorbell' ? (
        <>
          <Rect x={47} y={13} width={26} height={52} rx={4} {...common} />
          <Circle cx={60} cy={27} r={5.5} {...common} />
          <Circle cx={60} cy={27} r={2} {...common} />
          <Circle cx={60} cy={49} r={4.5} {...common} />
          <Line x1={53} y1={58} x2={67} y2={58} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'covert' ? (
        <>
          <Rect x={44} y={31} width={32} height={18} rx={2} {...common} />
          <Circle cx={60} cy={40} r={2.5} {...common} />
          <Path d="M76 40 C88 40 88 56 100 56" {...common} />
          <Line x1={50} y1={49} x2={50} y2={55} {...common} />
          <Line x1={44} y1={55} x2={56} y2={55} {...common} />
        </>
      ) : null}
      {kind === 'camera' && category === 'floodlight' ? (
        <>
          <Rect x={28} y={24} width={38} height={19} rx={2} {...common} />
          <Circle cx={58} cy={33.5} r={5.5} {...common} />
          <Path d="M66 22 L88 22 L92 54 L66 54" {...common} />
          <Line x1={72} y1={28} x2={86} y2={28} {...common} />
          <Line x1={73} y1={36} x2={87} y2={36} {...common} />
          <Line x1={74} y1={44} x2={88} y2={44} {...common} />
          <Line x1={47} y1={43} x2={47} y2={58} {...common} />
          <Rect x={31} y={58} width={32} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'camera' &&
      ![
        'bullet',
        'dome',
        'turret',
        'ptz',
        'box',
        'panoramic',
        'fisheye',
        'dual-lens',
        'doorbell',
        'covert',
        'floodlight',
      ].includes(category) ? (
        <>
          <Rect x={34} y={26} width={52} height={24} rx={2} {...common} />
          <Circle cx={72} cy={38} r={7} {...common} />
          <Line x1={60} y1={50} x2={60} y2={58} {...common} />
          <Rect x={44} y={58} width={32} height={4} rx={1} {...common} />
        </>
      ) : null}

      {kind === 'recorder' && category === 'dvr' ? (
        <>
          <Rect x={22} y={24} width={76} height={36} rx={2} {...common} />
          <Line x1={28} y1={34} x2={70} y2={34} {...common} />
          <Line x1={28} y1={44} x2={70} y2={44} {...common} />
          <Circle cx={84} cy={32} r={2} {...common} />
          <Circle cx={84} cy={40} r={2} {...common} />
          <Circle cx={84} cy={48} r={2} {...common} />
          <Line x1={28} y1={52} x2={52} y2={52} {...common} />
          <Line x1={22} y1={60} x2={22} y2={64} {...common} />
          <Line x1={98} y1={60} x2={98} y2={64} {...common} />
        </>
      ) : null}
      {kind === 'recorder' && category !== 'dvr' ? (
        <>
          <Rect x={22} y={22} width={76} height={38} rx={2} {...common} />
          <Line x1={30} y1={32} x2={90} y2={32} {...common} />
          <Line x1={30} y1={40} x2={90} y2={40} {...common} />
          <Line x1={30} y1={48} x2={90} y2={48} {...common} />
          <Line x1={66} y1={32} x2={66} y2={48} {...common} />
          <Circle cx={84} cy={26} r={1.8} {...common} />
          <Line x1={22} y1={60} x2={22} y2={64} {...common} />
          <Line x1={98} y1={60} x2={98} y2={64} {...common} />
        </>
      ) : null}

      {kind === 'network' && (category === 'access_point' || category === 'wireless_device') ? (
        <>
          <Rect x={40} y={36} width={40} height={14} rx={2} {...common} />
          <Line x1={48} y1={36} x2={44} y2={22} {...common} />
          <Line x1={72} y1={36} x2={76} y2={22} {...common} />
          <Path d="M32 28 A38 38 0 0 1 88 28" {...common} />
          <Path d="M40 34 A28 28 0 0 1 80 34" {...common} />
          <Circle cx={60} cy={43} r={2.5} {...common} />
          <Rect x={44} y={50} width={32} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'network' && category === 'router' ? (
        <>
          <Rect x={28} y={40} width={64} height={16} rx={2} {...common} />
          <Line x1={40} y1={40} x2={34} y2={22} {...common} />
          <Line x1={80} y1={40} x2={86} y2={22} {...common} />
          <Circle cx={44} cy={48} r={2} {...common} />
          <Circle cx={52} cy={48} r={2} {...common} />
          <Line x1={64} y1={48} x2={84} y2={48} {...common} />
          <Rect x={32} y={56} width={56} height={4} rx={1} {...common} />
        </>
      ) : null}
      {kind === 'network' && category === 'poe_switch' ? (
        <>
          <Rect x={20} y={30} width={80} height={22} rx={2} {...common} />
          <Rect x={26} y={38} width={8} height={7} rx={1} {...common} />
          <Rect x={38} y={38} width={8} height={7} rx={1} {...common} />
          <Rect x={50} y={38} width={8} height={7} rx={1} {...common} />
          <Rect x={62} y={38} width={8} height={7} rx={1} {...common} />
          <Rect x={74} y={38} width={8} height={7} rx={1} {...common} />
          <Circle cx={91} cy={36} r={2} {...common} />
          <Line x1={28} y1={52} x2={28} y2={57} {...common} />
          <Line x1={92} y1={52} x2={92} y2={57} {...common} />
        </>
      ) : null}
      {kind === 'network' && !['access_point', 'wireless_device', 'router', 'poe_switch'].includes(category) ? (
        <>
          <Rect x={20} y={32} width={80} height={20} rx={2} {...common} />
          <Rect x={26} y={39} width={7} height={6} rx={1} {...common} />
          <Rect x={37} y={39} width={7} height={6} rx={1} {...common} />
          <Rect x={48} y={39} width={7} height={6} rx={1} {...common} />
          <Rect x={59} y={39} width={7} height={6} rx={1} {...common} />
          <Rect x={70} y={39} width={7} height={6} rx={1} {...common} />
          <Circle cx={91} cy={37} r={2} {...common} />
          <Line x1={28} y1={52} x2={28} y2={57} {...common} />
          <Line x1={92} y1={52} x2={92} y2={57} {...common} />
        </>
      ) : null}
    </Svg>
  );
}
