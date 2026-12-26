import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

type ClientTabIconName = 'home' | 'recent' | 'friends' | 'payments' | 'profile';

type ClientTabBarIconProps = {
  name: ClientTabIconName;
  color: ColorValue;
  size: number;
};

export function ClientTabBarIcon({ name, color, size }: ClientTabBarIconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'home' && (
        <>
          <Path d="m3 10 9-7 9 7" />
          <Path d="M5 9.5V21h14V9.5" />
          <Path d="M9 21v-7h6v7" />
        </>
      )}
      {name === 'recent' && (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="M12 7v5l3.5 2" />
        </>
      )}
      {name === 'friends' && (
        <>
          <Circle cx={9} cy={8} r={3} />
          <Circle cx={17} cy={9} r={2.5} />
          <Path d="M3.5 20c.4-3.5 2.3-5.5 5.5-5.5s5.1 2 5.5 5.5" />
          <Path d="M15 14c3.1-.7 5.2 1.1 5.5 4.5" />
        </>
      )}
      {name === 'profile' && (
        <>
          <Circle cx={12} cy={8} r={3.5} />
          <Path d="M4.5 21c.5-4.1 3-6.2 7.5-6.2s7 2.1 7.5 6.2" />
        </>
      )}
      {name === 'payments' && (
        <>
          <Path d="M3 7.5h18v11H3z" />
          <Path d="M3 10.5h18" />
          <Path d="M6.5 15h4" />
        </>
      )}
    </Svg>
  );
}
