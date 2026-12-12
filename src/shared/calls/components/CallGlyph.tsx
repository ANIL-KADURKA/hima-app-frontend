import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/shared/theme';

export type CallGlyphName =
  | 'clock'
  | 'people'
  | 'phone'
  | 'chat'
  | 'search'
  | 'filter'
  | 'sparkles'
  | 'video'
  | 'back'
  | 'send'
  | 'mic'
  | 'micOff'
  | 'videoOff'
  | 'speaker'
  | 'speakerOff'
  | 'rotate'
  | 'hangup';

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
      {name === 'back' && <Path d="m15 18-6-6 6-6" />}
      {name === 'send' && <Path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />}
      {(name === 'mic' || name === 'micOff') && (
        <>
          <Rect x={9} y={3} width={6} height={12} rx={3} />
          <Path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3" />
          {name === 'micOff' && <Path d="m3 3 18 18" />}
        </>
      )}
      {(name === 'video' || name === 'videoOff') && (
        <>
          <Rect x={3} y={6} width={12} height={12} rx={3} />
          <Path d="m15 10 6-3v10l-6-3" />
          {name === 'videoOff' && <Path d="m3 3 18 18" />}
        </>
      )}
      {(name === 'speaker' || name === 'speakerOff') && (
        <>
          <Path d="M3 9h4l5-4v14l-5-4H3z" />
          {name === 'speaker' ? (
            <Path d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" />
          ) : (
            <Path d="m16 10 5 5m0-5-5 5" />
          )}
        </>
      )}
      {name === 'rotate' && (
        <Path d="M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5" />
      )}
      {name === 'hangup' && (
        <Path d="M3 14v-2a2 2 0 0 1 1-1.7 16 16 0 0 1 16 0 2 2 0 0 1 1 1.7v2a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-1a11 11 0 0 0-8 0v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
      )}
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
