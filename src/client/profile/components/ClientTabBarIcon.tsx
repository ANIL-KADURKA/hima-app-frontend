import HistoryIcon from '@hugeicons/core-free-icons/HistoryIcon';
import Home01Icon from '@hugeicons/core-free-icons/Home01Icon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import UserMultipleIcon from '@hugeicons/core-free-icons/UserMultipleIcon';
import Wallet01Icon from '@hugeicons/core-free-icons/Wallet01Icon';
import { AppIcon } from '@/shared/components/AppIcon';
import { IconBubble } from '@/shared/components/IconBubble';
import { colors } from '@/shared/theme';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, useAnimatedValue, type ColorValue } from 'react-native';

const icons = {
  home: Home01Icon,
  recent: HistoryIcon,
  friends: UserMultipleIcon,
  payments: Wallet01Icon,
  profile: UserIcon,
};

const inactiveIconColors = {
  home: '#B51D63',
  recent: '#365EAC',
  friends: '#7440A4',
  payments: '#855B14',
  profile: '#1F7258',
};

export function ClientTabBarIcon({
  name,
  color,
  size,
  focused,
}: {
  name: keyof typeof icons;
  color: ColorValue;
  size: number;
  focused: boolean;
}) {
  const scale = useAnimatedValue(1);
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => {
        if (active) setReduceMotion(enabled);
      },
      () => {},
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    scale.setValue(focused && !reduceMotion ? 0.9 : 1);
    if (!focused || reduceMotion) return;
    const animation = Animated.spring(scale, {
      toValue: 1,
      speed: 20,
      bounciness: 5,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [focused, reduceMotion, scale]);

  const icon = (
    <AppIcon
      icon={icons[name]}
      size={Math.min(size, 22)}
      color={focused ? color : inactiveIconColors[name]}
    />
  );

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <IconBubble size={36} color={focused ? colors.primaryLight : 'transparent'}>
        {icon}
      </IconBubble>
    </Animated.View>
  );
}
