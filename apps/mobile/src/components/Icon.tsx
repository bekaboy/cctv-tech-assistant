import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import { useTheme } from '../theme';

export type IconName =
  | 'search'
  | 'scan'
  | 'chevron-right'
  | 'chevron-left'
  | 'close'
  | 'bookmark'
  | 'external'
  | 'torch'
  | 'check';

export function Icon({
  name,
  size = 20,
  color,
  strokeWidth = 1.5,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const theme = useTheme();
  const stroke = color ?? theme.color.text2;
  const common = { stroke, strokeWidth, fill: 'none' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      {name === 'search' ? (
        <>
          <Circle cx={10.5} cy={10.5} r={6} {...common} />
          <Line x1={15} y1={15} x2={20} y2={20} {...common} />
        </>
      ) : null}
      {name === 'scan' ? (
        <>
          <Path d="M4 8V4h4" {...common} />
          <Path d="M16 4h4v4" {...common} />
          <Path d="M20 16v4h-4" {...common} />
          <Path d="M8 20H4v-4" {...common} />
          <Line x1={7} y1={12} x2={17} y2={12} {...common} />
        </>
      ) : null}
      {name === 'chevron-right' ? <Polyline points="9 5 16 12 9 19" {...common} /> : null}
      {name === 'chevron-left' ? <Polyline points="15 5 8 12 15 19" {...common} /> : null}
      {name === 'close' ? (
        <>
          <Line x1={6} y1={6} x2={18} y2={18} {...common} />
          <Line x1={18} y1={6} x2={6} y2={18} {...common} />
        </>
      ) : null}
      {name === 'bookmark' ? <Path d="M7 4h10v16l-5-3.5L7 20z" {...common} /> : null}
      {name === 'external' ? (
        <>
          <Path d="M14 4h6v6" {...common} />
          <Path d="M20 4l-8 8" {...common} />
          <Path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" {...common} />
        </>
      ) : null}
      {name === 'torch' ? (
        <>
          <Path d="M9 4h6v4l-2 2v10h-2V10L9 8z" {...common} />
          <Line x1={12} y1={2} x2={12} y2={2.5} {...common} />
          <Line x1={5} y1={6} x2={6.5} y2={7} {...common} />
          <Line x1={19} y1={6} x2={17.5} y2={7} {...common} />
        </>
      ) : null}
      {name === 'check' ? <Polyline points="4 12 9 17 20 6" {...common} /> : null}
    </Svg>
  );
}
