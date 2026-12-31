import { i18n, useAppLocale } from '@/shared/i18n';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { clientProfileContent } from '@/client/content/profile';
import { ClientTabBarIcon } from '@/client/profile/components/ClientTabBarIcon';
import { floatingTabOptions } from '@/shared/navigation/floatingTabs';
import { useConversationInbox } from '@/shared/social/hooks/useConversationInbox';

export default function ClientTabsLayout() {
  useAppLocale();
  const { bottom } = useSafeAreaInsets();
  useConversationInbox();

  return (
    <Tabs safeAreaInsets={{ bottom: 0 }} screenOptions={floatingTabOptions(bottom)}>
      <Tabs.Screen
        name="index"
        options={{
          title: clientProfileContent.tabs.home,
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="home" color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="recent"
        options={{
          title: clientProfileContent.tabs.recent,
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="recent" color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: clientProfileContent.tabs.friends,
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="friends" color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="payments"
        options={{
          title: i18n.t('ui._layout.payments'),
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="payments" color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: clientProfileContent.tabs.profile,
          tabBarIcon: ({ color, size, focused }) => (
            <ClientTabBarIcon name="profile" color={color} size={size} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
