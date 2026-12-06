import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/shared/theme';

export type CallGlyphName =
  'clock' | 'people' | 'phone' | 'chat' | 'search' | 'filter' | 'sparkles';

export function CallGlyph({
  name,
  size = 20,
  color = colors.primary,
}: {
  name: CallGlyphName;
  size?: number;
  color?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      {name === 'clock' && (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="M12 7v5l3 2" />
        </>
      )}
      {name === 'people' && (
        <>
          <Circle cx={9} cy={8} r={3} />
          <Path d="M3.5 19c.4-3.1 2.2-4.8 5.5-4.8s5.1 1.7 5.5 4.8" />
          <Path d="M16 11a3 3 0 1 0 0-6M16 14c2.6.1 4.1 1.7 4.5 4" />
        </>
      )}
      {name === 'phone' && (
        <Path d="M7.1 3.8 9.5 7a1.5 1.5 0 0 1-.2 1.9L8 10.2a13.6 13.6 0 0 0 5.8 5.8l1.3-1.3a1.5 1.5 0 0 1 1.9-.2l3.2 2.4a1.5 1.5 0 0 1 .5 1.8l-.7 1.6a2 2 0 0 1-2.1 1.2C9.4 20.2 3.8 14.6 2.5 6.1a2 2 0 0 1 1.2-2.1l1.6-.7a1.5 1.5 0 0 1 1.8.5Z" />
      )}
      {name === 'chat' && (
        <>
          <Path d="M4 5.5h16v12H9l-5 3v-15Z" />
          <Path d="M8 10h8M8 13h6" />
        </>
      )}
      {name === 'search' && (
        <>
          <Circle cx={10.8} cy={10.8} r={6.8} />
          <Path d="m16 16 4.5 4.5" />
        </>
      )}
      {name === 'filter' && (
        <>
          <Path d="M4 6h16M7 12h13M10 18h10" />
          <Circle cx={5} cy={12} r={1.5} fill={color} stroke="none" />
        </>
      )}
      {name === 'sparkles' && (
        <>
          <Path d="m8 2 1.5 4.5L14 8l-4.5 1.5L8 14 6.5 9.5 2 8l4.5-1.5L8 2Z" />
          <Path d="m18 13 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z" />
          <Rect x={16} y={2} width={5} height={5} rx={1} />
        </>
      )}
    </Svg>
  );
}
