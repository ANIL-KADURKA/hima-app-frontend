import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClientTabBarIcon } from '@/client/profile/components/ClientTabBarIcon';
import { floatingTabOptions } from '@/shared/navigation/floatingTabs';

export default function CreatorTabsLayout() {
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs safeAreaInsets={{ bottom: 0 }} screenOptions={floatingTabOptions(bottom)}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="home" color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="recent"
        options={{
          title: 'Recent',
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="recent" color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: 'Friends',
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="friends" color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="profile" color={color} size={size} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
