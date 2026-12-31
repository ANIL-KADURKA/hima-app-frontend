import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import TickDouble02Icon from '@hugeicons/core-free-icons/TickDouble02Icon';
import { Platform, View } from 'react-native';

import { AppIcon } from '@/shared/components/AppIcon';
import { i18n, useAppLocale } from '@/shared/i18n';
import type { ChatMessage } from '@/shared/social/api/chatApi';

export function MessageReceipt({
  status,
  onDark = false,
}: {
  status: ChatMessage['receiptStatus'];
  onDark?: boolean;
}) {
  useAppLocale();
  if (Platform.OS !== 'android') return null;

  return (
    <View accessible accessibilityLabel={i18n.t(`chat.receipt.${status}`)}>
      <AppIcon
        icon={status === 'sent' ? Tick02Icon : TickDouble02Icon}
        size={16}
        color={
          status === 'read' ? (onDark ? '#71D4FF' : '#0875D1') : onDark ? '#D4CAD8' : '#75717C'
        }
      />
    </View>
  );
}
