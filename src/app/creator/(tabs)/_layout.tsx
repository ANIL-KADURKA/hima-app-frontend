import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClientTabBarIcon } from '@/client/profile/components/ClientTabBarIcon';

export default function CreatorTabsLayout() {
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F80082',
        tabBarInactiveTintColor: '#677487',
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600', marginBottom: 5 },
        tabBarItemStyle: { paddingTop: 6 },
        tabBarIconStyle: { width: 36, height: 36 },
        tabBarStyle: {
          height: 66 + bottom,
          borderTopLeftRadius: 27,
          borderTopRightRadius: 27,
          borderTopWidth: 0,
          backgroundColor: '#FFFFFF',
          elevation: 5,
          shadowColor: '#15151B',
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -3 },
        },
      }}
    >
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
