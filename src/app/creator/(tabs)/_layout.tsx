import { Tabs } from 'expo-router';

import { ClientTabBarIcon } from '@/client/profile/components/ClientTabBarIcon';

export default function CreatorTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F80082',
        tabBarInactiveTintColor: '#677487',
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600', marginBottom: 5 },
        tabBarItemStyle: { paddingTop: 6 },
        tabBarStyle: {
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
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="home" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="recent"
        options={{
          title: 'Recent',
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="recent" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: 'Friends',
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="friends" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <ClientTabBarIcon name="profile" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
