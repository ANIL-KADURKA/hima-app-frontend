import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClientTabBarIcon } from '@/client/profile/components/ClientTabBarIcon';
import { useConversationInbox } from '@/shared/social/hooks/useConversationInbox';
import { floatingTabOptions } from '@/shared/navigation/floatingTabs';
import { colors } from '@/shared/theme';

export default function CreatorTabsLayout() {
  const { bottom } = useSafeAreaInsets();
  const { unreadChats } = useConversationInbox();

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
          tabBarBadge: unreadChats > 0 ? (unreadChats > 99 ? '99+' : unreadChats) : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.primaryDark, color: colors.surface },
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
