import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';

import { colors } from '@/shared/theme';

export function floatingTabOptions(bottomInset: number): BottomTabNavigationOptions {
  return {
    headerShown: false,
    tabBarActiveTintColor: colors.tabActive,
    tabBarInactiveTintColor: colors.tabInactive,
    tabBarLabelStyle: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
    tabBarItemStyle: { paddingTop: 5 },
    tabBarIconStyle: { width: 36, height: 36 },
    tabBarStyle: {
      height: 64,
      marginHorizontal: 16,
      marginTop: 8,
      marginBottom: bottomInset + 8,
      borderTopWidth: 0,
      backgroundColor: 'transparent',
      elevation: 0,
    },
  };
}
