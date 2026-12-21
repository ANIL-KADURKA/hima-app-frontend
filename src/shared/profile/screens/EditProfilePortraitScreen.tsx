import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import Svg, { Path } from 'react-native-svg';

import { ApiRequestError, isJsonRecord } from '@/shared/api/apiClient';
import { Button } from '@/shared/components/Button';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { TextField } from '@/shared/components/TextField';
import {
  defaultAvatarParts,
  useOpenPeepsAvatars,
  type SavedAvatarParts,
} from '@/shared/profile/avatar';
import { defaultJonnaAvatar } from '@/shared/profile/jonnaAvatar';
import { JonnaOptionGrid } from '@/shared/profile/components/JonnaOptionGrid';
import { AvatarOptionGrid } from '@/shared/profile/components/AvatarOptionGrid';
import { ProfilePhotoMenu } from '@/shared/profile/components/ProfilePhotoMenu';
import type {
  PortraitMode,
  ProfilePortrait,
  ProfilePortraitUpdate,
} from '@/shared/profile/api/portraitApi';
import { useProfilePortrait } from '@/shared/profile/hooks/useProfilePortrait';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { colors, radius, spacing, typography } from '@/shared/theme';

const modes = [
  { id: 'photo', label: 'Photo' },
  { id: 'avatar', label: 'Custom avatar' },
  { id: 'default', label: 'HIMA default' },
] as const;

async function pickPhoto(camera: boolean): Promise<string | null> {
  if (camera) {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera access needed', 'You can still choose a photo from your gallery.', [
        { text: 'Cancel', style: 'cancel' },
        ...(permission.canAskAgain
          ? []
          : [{ text: 'Open Settings', onPress: () => void Linking.openSettings() }]),
      ]);
      return null;
    }
  }
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.9,
  };
  const result = camera
    ? await ImagePicker.launchCameraAsync(options)
    : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.assets?.[0];
  if (result.canceled || !asset) return null;
  const context = ImageManipulator.manipulate(asset.uri);
  if (asset.width > 1024) context.resize({ width: 1024 });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
  return saved.uri;
}

export function EditProfilePortraitScreen() {
  const router = useRouter();
  const { userId, profile, save } = useProfilePortrait();

  if (profile.isPending) return <LoadingIndicator />;
  if (!profile.data || !userId) {
    const throttled = profile.error instanceof ApiRequestError && profile.error.status === 429;
    return (
      <Screen variant="full">
        <Text accessibilityRole="alert">
          {throttled
            ? 'Too many profile requests. Wait a moment and try again.'
            : 'Could not load your profile.'}
        </Text>
        <Button label="Try again" onPress={() => void profile.refetch()} />
        <Button label="Back" variant="outline" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <PortraitForm
      key={userId}
      userId={userId}
      initial={profile.data}
      isSaving={save.isPending}
      error={save.error}
      onBack={() => router.back()}
      onSave={(update, photoUri) => {
        save.mutate({ update, photoUri }, { onSuccess: () => router.back() });
      }}
    />
  );
}

function PortraitForm({
  userId,
  initial,
  isSaving,
  error,
  onBack,
  onSave,
}: {
  userId: string;
  initial: ProfilePortrait;
  isSaving: boolean;
  error: Error | null;
  onBack: () => void;
  onSave: (update: ProfilePortraitUpdate, photoUri: string | null) => void;
}) {
  const [mode, setMode] = useState<PortraitMode>(initial.mode);
  const [username, setUsername] = useState(initial.username ?? '');
  const [parts, setParts] = useState<SavedAvatarParts>(() => {
    if (useOpenPeepsAvatars) {
      return initial.avatar && !initial.avatar.style && initial.avatar.catalog === initial.catalog
        ? initial.avatar
        : defaultAvatarParts;
    }
    return initial.avatar?.style === 'jonna' ? initial.avatar : defaultJonnaAvatar;
  });
  const [avatarChanged, setAvatarChanged] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [picking, setPicking] = useState(false);
  const [pickError, setPickError] = useState(false);
  const savedPhoto = removed ? null : initial.photoUrl;
  const usernameChanged = username.trim() !== (initial.username ?? '');
  const usernameValid = !usernameChanged || /^[A-Za-z0-9_]{4,10}$/.test(username.trim());
  const canSave =
    usernameValid && !isSaving && !picking && (mode !== 'photo' || Boolean(photoUri || savedPhoto));
  const preview = {
    id: userId,
    fullName: null,
    username,
    photoUrl: mode === 'photo' ? savedPhoto : null,
    avatar: mode === 'avatar' ? { ...parts, catalog: initial.catalog } : null,
  };

  async function choosePhoto(camera: boolean) {
    setPickError(false);
    setPicking(true);
    try {
      const uri = await pickPhoto(camera);
      if (uri) {
        setPhotoUri(uri);
        setRemoved(false);
        setMode('photo');
      }
    } catch {
      setPickError(true);
    } finally {
      setPicking(false);
    }
  }

  function updateParts(next: SavedAvatarParts) {
    setParts(next);
    setAvatarChanged(true);
  }

  function submit() {
    if (!canSave) return;
    onSave(
      {
        portrait_mode: mode,
        ...(usernameChanged ? { user_name: username.trim() } : {}),
        ...(mode === 'avatar' || avatarChanged ? { avatar_config: parts } : {}),
        ...(removed ? { remove_photo: true } : {}),
      },
      mode === 'photo' ? photoUri : null,
    );
  }

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      footer={
        <View style={styles.footer}>
          {error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {profileSaveError(error)}
            </Text>
          )}
          <Button
            label={isSaving ? 'Saving…' : 'Save profile'}
            disabled={!canSave}
            onPress={submit}
          />
        </View>
      }
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            accessibilityState={{ disabled: isSaving }}
            disabled={isSaving}
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              (pressed || isSaving) && styles.backPressed,
            ]}
          >
            <Svg width={24} height={24} viewBox="0 0 24 24" accessible={false}>
              <Path
                d="M19 12H5m7 7-7-7 7-7"
                fill="none"
                stroke={colors.secondary}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
          <Text accessibilityRole="header" style={styles.heading}>
            Edit profile
          </Text>
        </View>
        <View style={styles.preview}>
          <View style={styles.portraitFrame}>
            {mode === 'photo' && photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
            ) : (
              <DirectoryPortrait
                user={preview}
                size={mode === 'avatar' ? 160 : 120}
                fullAvatar={mode === 'avatar'}
              />
            )}
            <ProfilePhotoMenu
              canRemove={Boolean(photoUri || savedPhoto)}
              disabled={picking || isSaving}
              onPick={(camera) => void choosePhoto(camera)}
              onRemove={() => {
                setPhotoUri(null);
                setRemoved(Boolean(initial.photoUrl));
                setPickError(false);
                if (mode === 'photo') setMode('default');
              }}
            />
          </View>
        </View>
        <View style={styles.options}>
          {modes
            .filter(({ id }) => id !== 'photo' || photoUri || savedPhoto)
            .map((item) => (
              <Choice
                key={item.id}
                label={item.label}
                selected={mode === item.id}
                disabled={isSaving || picking}
                onPress={() => setMode(item.id)}
              />
            ))}
        </View>
        {mode === 'avatar' &&
          (parts.style === 'jonna' ? (
            <JonnaOptionGrid parts={parts} onChange={updateParts} disabled={isSaving} />
          ) : (
            <AvatarOptionGrid
              catalog={initial.catalog}
              parts={parts}
              onChange={updateParts}
              disabled={isSaving}
            />
          ))}
        <TextField
          label="Username"
          value={username}
          maxLength={15}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSaving}
          onChangeText={setUsername}
        />
        {!usernameValid && (
          <Text accessibilityRole="alert" style={styles.error}>
            Use 4–10 letters, numbers, or underscores.
          </Text>
        )}
        {pickError && (
          <Text accessibilityRole="alert" style={styles.error}>
            Could not open that photo. Try another image.
          </Text>
        )}
      </View>
    </Screen>
  );
}

function profileSaveError(error: Error): string {
  if (error instanceof ApiRequestError) {
    if (error.code === 'network_error')
      return 'Could not reach the server. Check your connection and try again.';
    if (error.status === 413) return 'This photo is too large. Choose a smaller image.';
    if (error.status === 429) return 'Too many profile updates. Try again later.';
    if (error.status === 503) return 'Photo uploads are temporarily unavailable.';
    if (error.status === 400) {
      const details = error.details;
      if (details !== undefined && isJsonRecord(details) && 'user_name' in details) {
        return 'That username is unavailable. Choose a different one.';
      }
      if (details !== undefined && isJsonRecord(details)) {
        const photoErrors = details.photo;
        if (Array.isArray(photoErrors) && typeof photoErrors[0] === 'string') return photoErrors[0];
      }
      return 'Check your photo or avatar choices and try again.';
    }
  }
  return 'Could not save your profile. Try again.';
}

function Choice({
  label,
  selected,
  disabled,
  onPress,
}: {
  label: string;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.choice, selected && styles.selectedChoice]}
    >
      <Text style={[styles.choiceText, selected && styles.selectedText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, gap: spacing.lg },
  footer: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heading: { ...typography.heading, color: colors.text },
  backButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  backPressed: { backgroundColor: colors.secondaryLight },
  preview: {
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
  },
  portraitFrame: { position: 'relative' },
  previewImage: { width: 120, height: 120, borderRadius: radius.full },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  choice: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedChoice: { backgroundColor: colors.secondary, borderColor: colors.secondary },
  choiceText: { ...typography.label, color: colors.secondary },
  selectedText: { color: colors.surface },
  error: { ...typography.body, color: colors.error },
});
