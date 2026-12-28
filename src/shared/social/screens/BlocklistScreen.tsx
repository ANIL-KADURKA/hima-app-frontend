import Search01Icon from '@hugeicons/core-free-icons/Search01Icon';
import SecurityCheckIcon from '@hugeicons/core-free-icons/SecurityCheckIcon';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/shared/components/AppHeader';
import { AppIcon } from '@/shared/components/AppIcon';
import { Button } from '@/shared/components/Button';
import { i18n } from '@/shared/i18n';
import type { BlockedContact, BlockScope } from '@/shared/social/api/contactBlockApi';
import { BlockUserContent } from '@/shared/social/components/BlockUserContent';
import { ContactPortrait } from '@/shared/social/components/ContactPortrait';
import { useContactBlock } from '@/shared/social/hooks/useContactBlock';
import { useContactBlockList } from '@/shared/social/hooks/useContactBlockList';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

const scopeStyles = {
  both: {
    label: 'contactBlock.both',
    backgroundColor: colors.primaryLight,
    color: colors.primaryDark,
  },
  calls: { label: 'contactBlock.calls', backgroundColor: '#FFF1D7', color: '#8C4D00' },
  messages: { label: 'contactBlock.messages', backgroundColor: '#E4EEFF', color: '#365EAC' },
} as const;

const blockedDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

function ScopeBadge({ scope }: { scope: BlockScope }) {
  const { label, backgroundColor, color } = scopeStyles[scope];
  return <Text style={[styles.badge, { backgroundColor, color }]}>{i18n.t(label)}</Text>;
}

function ManageBlock({ contact, onDismiss }: { contact: BlockedContact; onDismiss: () => void }) {
  const state = useContactBlock(contact.user.id);
  return (
    <Modal
      visible
      animationType="fade"
      transparent
      onRequestClose={() => {
        if (!state.changeBlock.isPending) onDismiss();
      }}
    >
      <BlockUserContent
        name={getUserDisplayName(contact.user)}
        state={state}
        onDismiss={onDismiss}
      />
    </Modal>
  );
}

export function BlocklistScreen() {
  const blocklist = useContactBlockList();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<BlockedContact | null>(null);
  const query = search.trim().toLocaleLowerCase();
  const contacts = blocklist.data ?? [];
  const matching = contacts.filter(({ user }) =>
    getUserDisplayName(user).toLocaleLowerCase().includes(query),
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.screen}>
      <AppHeader icon="back" title={i18n.t('profile.setting.blocklist')} />
      <FlatList
        data={matching}
        keyExtractor={({ user }) => user.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshing={blocklist.isRefetching}
        onRefresh={() => void blocklist.refetch()}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View style={styles.notice}>
              <AppIcon icon={SecurityCheckIcon} color={colors.primaryDark} size={23} />
              <Text style={styles.noticeText}>{i18n.t('blocklist.hint')}</Text>
            </View>
            <View style={styles.search}>
              <AppIcon icon={Search01Icon} color={colors.textSecondary} size={22} />
              <TextInput
                accessibilityLabel={i18n.t('blocklist.search')}
                placeholder={i18n.t('blocklist.search')}
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                returnKeyType="search"
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
              />
            </View>
            {blocklist.data && (
              <Text style={styles.count}>
                {i18n.t('blocklist.count', { count: contacts.length })}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          blocklist.isPending ? (
            <ActivityIndicator color={colors.primary} />
          ) : blocklist.isError ? (
            <View style={styles.message}>
              <Text accessibilityRole="alert" style={styles.secondary}>
                {i18n.t('blocklist.loadFailed')}
              </Text>
              <Button
                label={i18n.t('chat.retry')}
                variant="outline"
                onPress={() => void blocklist.refetch()}
              />
            </View>
          ) : (
            <Text style={styles.secondary}>
              {i18n.t(query ? 'blocklist.noResults' : 'blocklist.empty')}
            </Text>
          )
        }
        renderItem={({ item }) => {
          const name = getUserDisplayName(item.user);
          return (
            <View style={styles.row}>
              <View style={styles.portraitRing}>
                <ContactPortrait user={item.user} size={46} />
              </View>
              <View style={styles.details}>
                <Text numberOfLines={1} style={styles.name}>
                  {name}
                </Text>
                <Text style={styles.secondary}>
                  {i18n.t('blocklist.blockedOn', {
                    date: blockedDate.format(new Date(item.blockedAt)),
                  })}
                </Text>
                <ScopeBadge scope={item.scope} />
              </View>
              <Button
                label={i18n.t('blocklist.manage')}
                accessibilityLabel={`${i18n.t('blocklist.manage')}, ${name}`}
                variant="outline"
                onPress={() => setSelected(item)}
                style={styles.manage}
              />
            </View>
          );
        }}
      />
      {selected && (
        <ManageBlock
          key={selected.user.id}
          contact={selected}
          onDismiss={() => setSelected(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  listHeader: { gap: spacing.md },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primaryLight,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  noticeText: { ...typography.caption, flex: 1, color: colors.textSecondary },
  search: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  searchInput: {
    ...typography.body,
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingVertical: spacing.sm,
  },
  count: { ...typography.caption, color: colors.textSecondary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
  },
  portraitRing: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: radius.full,
  },
  details: { flex: 1, minWidth: 0, gap: spacing.xs },
  name: { ...typography.label, color: colors.text },
  secondary: { ...typography.caption, color: colors.textSecondary },
  badge: {
    ...typography.caption,
    fontWeight: '700',
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  manage: {
    minHeight: 42,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderColor: colors.primary,
  },
  message: { gap: spacing.md },
});
