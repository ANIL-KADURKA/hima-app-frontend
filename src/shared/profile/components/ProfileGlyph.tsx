import Svg, { Circle, Path, Rect } from 'react-native-svg';

import type { ProfileAction, Shortcut } from '@/shared/profile/content/profileHome';

export function ProfileGlyph({
  name,
  color,
  size = 20,
}: {
  name: Shortcut['icon'] | ProfileAction['icon'] | 'person';
  color: string;
  size?: number;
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
      {name === 'person' && (
        <>
          <Circle cx={12} cy={8} r={3.5} />
          <Path d="M4.5 21c.5-4.1 3-6.2 7.5-6.2s7 2.1 7.5 6.2" />
        </>
      )}
      {name === 'wallet' && (
        <>
          <Path d="M4 6.5h15a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13" />
          <Path d="M16 13h5M5 7h12" />
          <Circle cx={16} cy={13} r={0.7} fill={color} />
        </>
      )}
      {name === 'transactions' && (
        <>
          <Path d="M4 5h2l2.2 10.1a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.9-1.4L22 9H7" />
          <Circle cx={10} cy={20} r={1.2} fill={color} />
          <Circle cx={18} cy={20} r={1.2} fill={color} />
          <Path d="M11 3v6m-2-2 2 2 2-2" />
        </>
      )}
      {name === 'refer' && (
        <>
          <Circle cx={9} cy={8} r={3} />
          <Circle cx={17} cy={9} r={2.5} />
          <Path d="M3.5 20c.4-3.5 2.3-5.5 5.5-5.5s5.1 2 5.5 5.5M15 15c2.8-.5 4.7 1 5 4" />
        </>
      )}
      {name === 'privacy' && (
        <Path d="M12 2.5 20 6v5.5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3.5Z" />
      )}
      {name === 'terms' && (
        <>
          <Path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
          <Path d="M14 3v5h5M8 12h7M8 16h7" />
        </>
      )}
      {name === 'refund' && (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="M15.5 8.5c-.7-.8-1.7-1.2-3-1.2-1.8 0-3 .9-3 2.2 0 3.4 6 1.2 6 4.8 0 1.5-1.3 2.5-3.3 2.5-1.5 0-2.7-.5-3.6-1.5M12 5.5v13" />
        </>
      )}
      {name === 'community' && (
        <>
          <Rect x={4} y={3} width={16} height={18} rx={2} />
          <Path d="m8 12 2.5 2.5L16 9" />
          <Path d="M8 6.5h8" />
        </>
      )}
      {name === 'warning' && (
        <>
          <Circle cx={12} cy={12} r={9} fill={color} stroke="none" />
          <Path d="M12 7v5" stroke="#FFFFFF" />
          <Circle cx={12} cy={16} r={0.7} fill="#FFFFFF" stroke="#FFFFFF" />
        </>
      )}
      {name === 'block' && (
        <>
          <Circle cx={8} cy={8} r={3} />
          <Path d="M2.8 19c.4-3.2 2.1-4.8 5.2-4.8 1.3 0 2.4.3 3.2.9" />
          <Circle cx={17} cy={16} r={4} />
          <Path d="m14.2 18.8 5.6-5.6" />
        </>
      )}
      {name === 'notifications' && (
        <>
          <Path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
          <Path d="m4 4 16 16" />
        </>
      )}
    </Svg>
  );
}
