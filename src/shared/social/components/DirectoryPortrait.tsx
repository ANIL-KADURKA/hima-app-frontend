import { useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { SvgXml } from 'react-native-svg';

import { KanyaDefaultPortrait } from '@/shared/profile/components/KanyaDefaultPortrait';
import { renderAvatar } from '@/shared/profile/avatar';
import type { DirectoryUser } from '@/shared/social/api/socialApi';
import { colors, radius } from '@/shared/theme';

export function DirectoryPortrait({
  user,
  compact,
  fullAvatar,
  size,
}: {
  user: DirectoryUser;
  compact?: boolean;
  fullAvatar?: boolean;
  size?: number;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const photoUrl = user.photoUrl?.trim();
  const usePhoto = Boolean(photoUrl && /^https?:\/\//i.test(photoUrl) && photoUrl !== failedUrl);

  const xml = useMemo(
    () => (user.avatar ? renderAvatar(user.avatar, fullAvatar ? 'full' : 'portrait') : null),
    [user.avatar, fullAvatar],
  );
  const dimensions = size === undefined ? (compact ? 48 : 46) : size;
  const style = [
    styles.portrait,
    {
      width: dimensions,
      height: dimensions,
      borderRadius: fullAvatar
        ? radius.lg
        : compact || size !== undefined
          ? radius.full
          : radius.lg,
    },
  ];

  if (!usePhoto) {
    return (
      <View style={style} accessible={false}>
        {xml ? (
          <SvgXml xml={xml} width={dimensions} height={dimensions} />
        ) : (
          <KanyaDefaultPortrait variant={user.defaultPortrait ?? 'neutral'} size={dimensions} />
        )}
      </View>
    );
  }

  return (
    <Image
      accessible={false}
      onError={() => setFailedUrl(photoUrl ?? null)}
      resizeMode={size || compact ? 'cover' : 'contain'}
      source={{ uri: photoUrl }}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  portrait: {
    overflow: 'hidden',
    backgroundColor: colors.primaryLight,
  },
});
