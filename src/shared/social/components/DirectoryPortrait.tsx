import { useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { SvgXml } from 'react-native-svg';

import { renderAvatar } from '@/shared/profile/avatar';
import type { DirectoryUser } from '@/shared/social/api/socialApi';
import { colors, radius } from '@/shared/theme';

const portraits = [
  require('../../../../assets/discover/portrait-1.jpg'),
  require('../../../../assets/discover/portrait-2.jpg'),
  require('../../../../assets/discover/portrait-3.jpg'),
  require('../../../../assets/discover/portrait-4.jpg'),
] as const;

function getPortraitIndex(userId: string) {
  let hash = 0;
  for (const character of userId) {
    hash = (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0;
  }
  return hash % portraits.length;
}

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

  if (!usePhoto && xml) {
    return (
      <View style={style} accessible={false}>
        <SvgXml xml={xml} width={dimensions} height={dimensions} />
      </View>
    );
  }

  return (
    <Image
      accessible={false}
      onError={usePhoto ? () => setFailedUrl(photoUrl ?? null) : undefined}
      resizeMode={size || compact ? 'cover' : 'contain'}
      source={usePhoto ? { uri: photoUrl } : portraits[getPortraitIndex(user.id)]}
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
