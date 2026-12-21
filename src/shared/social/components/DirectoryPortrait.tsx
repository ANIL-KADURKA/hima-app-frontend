import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';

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

export function DirectoryPortrait({ user, compact }: { user: DirectoryUser; compact?: boolean }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const photoUrl = user.photoUrl?.trim();
  const usePhoto = Boolean(photoUrl && /^https?:\/\//i.test(photoUrl) && photoUrl !== failedUrl);

  return (
    <Image
      accessible={false}
      onError={usePhoto ? () => setFailedUrl(photoUrl ?? null) : undefined}
      resizeMode={compact ? 'cover' : 'contain'}
      source={usePhoto ? { uri: photoUrl } : portraits[getPortraitIndex(user.id)]}
      style={compact ? styles.compact : styles.portrait}
    />
  );
}

const styles = StyleSheet.create({
  portrait: {
    width: 46,
    height: 46,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
  },
  compact: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
  },
});
