import { Tabs } from 'expo-router';

import { clientProfileContent } from '@/client/content/profile';
import { ClientTabBarIcon } from '@/client/profile/components/ClientTabBarIcon';
import { colors } from '@/shared/theme';

export default function ClientTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500', marginBottom: 6 },
        tabBarItemStyle: { paddingTop: 7 },
        tabBarStyle: {
          height: 74,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          elevation: 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: clientProfileContent.tabs.home,
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="home" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="recent"
        options={{
          title: clientProfileContent.tabs.recent,
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="recent" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: clientProfileContent.tabs.friends,
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="friends" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="payments"
        options={{
          title: 'Payments',
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="payments" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: clientProfileContent.tabs.profile,
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="profile" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
