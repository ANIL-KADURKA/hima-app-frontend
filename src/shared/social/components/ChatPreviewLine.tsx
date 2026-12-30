import { StyleSheet, Text, View } from 'react-native';

import type { ChatMessage } from '@/shared/social/api/chatApi';
import { MessageReceipt } from '@/shared/social/components/MessageReceipt';
import { colors, spacing, typography } from '@/shared/theme';

export function ChatPreviewLine({
  text,
  receipt,
  unread,
}: {
  text: string;
  receipt?: ChatMessage['receiptStatus'];
  unread: boolean;
}) {
  return (
    <View style={styles.line}>
      {receipt && <MessageReceipt status={receipt} />}
      <Text numberOfLines={1} style={[styles.text, unread && styles.unread]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  text: { ...typography.caption, flexShrink: 1, color: colors.textSecondary },
  unread: { color: colors.text, fontWeight: '600' },
});
