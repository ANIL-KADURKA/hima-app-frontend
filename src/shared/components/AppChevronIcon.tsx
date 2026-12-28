import Svg, { Path } from 'react-native-svg';

export function AppChevronIcon({
  color,
  direction = 'right',
  size = 22,
}: {
  color: string;
  direction?: 'left' | 'right';
  size?: number;
}) {
  const path = direction === 'right' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path
        d={path}
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
