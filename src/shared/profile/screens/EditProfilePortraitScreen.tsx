import { i18n, useAppLocale } from '@/shared/i18n';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { useAppAlert } from '@/shared/AlertProvider';
import { ApiRequestError, isJsonRecord } from '@/shared/api/apiClient';
import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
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
import { ProfileDateField } from '@/shared/profile/components/ProfileDateField';
import { ProfileLanguageField } from '@/shared/profile/components/ProfileLanguageField';
import { KanyaDefaultPortrait } from '@/shared/profile/components/KanyaDefaultPortrait';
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
  {
    id: 'photo',
    get label() {
      return i18n.t('ui.edit.profile.portrait.screen.custom.photo');
    },
  },
  {
    id: 'avatar',
    get label() {
      return i18n.t('ui.edit.profile.portrait.screen.custom.avatar');
    },
  },
  {
    id: 'default',
    get label() {
      return i18n.t('ui.edit.profile.portrait.screen.kanya.default');
    },
  },
] as const;

async function pickPhoto(
  camera: boolean,
  showAlert: ReturnType<typeof useAppAlert>,
): Promise<string | null> {
  if (camera) {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showAlert(
        i18n.t('ui.edit.profile.portrait.screen.camera.access.needed'),
        i18n.t('ui.edit.profile.portrait.screen.you.can.still.choose.a.photo.from.your.gallery'),
        [
          { text: i18n.t('publicProfile.cancel'), style: 'cancel' },
          ...(permission.canAskAgain
            ? []
            : [
                {
                  text: i18n.t('ui.edit.profile.portrait.screen.open.settings'),
                  onPress: () => void Linking.openSettings(),
                },
              ]),
        ],
      );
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
  useAppLocale();
  const router = useRouter();
  const { userId, profile, save } = useProfilePortrait();

  if (profile.isPending) return <LoadingIndicator />;
  if (!profile.data || !userId) {
    const throttled = profile.error instanceof ApiRequestError && profile.error.status === 429;
    return (
      <Screen variant="full">
        <Text accessibilityRole="alert">
          {throttled
            ? i18n.t('ui.EditProfilePortraitScreen.too.many.profile.requests.wait.a.moment.and.try')
            : i18n.t('ui.EditProfilePortraitScreen.could.not.load.your.profile')}
        </Text>
        <Button label={i18n.t('account.retry')} onPress={() => void profile.refetch()} />
        <AppHeader
          icon="back"
          title={i18n.t('ui.edit.profile.portrait.screen.edit.profile')}
          onBack={() => router.back()}
        />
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
  useAppLocale();
  const showAlert = useAppAlert();
  const [mode, setMode] = useState<PortraitMode>(initial.mode);
  const [username, setUsername] = useState(initial.username ?? '');
  const [fullName, setFullName] = useState(initial.fullName ?? '');
  const [displayName, setDisplayName] = useState(initial.displayName ?? '');
  const [phoneNumber, setPhoneNumber] = useState(initial.phoneNumber ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(initial.dateOfBirth ?? '');
  const [bio, setBio] = useState(initial.bio ?? '');
  const [spokenLanguageIds, setSpokenLanguageIds] = useState(() =>
    initial.spokenLanguages.map((language) => language.id),
  );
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
  const [photoMenuVisible, setPhotoMenuVisible] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [picking, setPicking] = useState(false);
  const [pickError, setPickError] = useState(false);
  const savedPhoto = removed ? null : initial.photoUrl;
  const usernameChanged = username.trim() !== (initial.username ?? '');
  const usernameValid = !usernameChanged || /^[A-Za-z0-9_]{4,10}$/.test(username.trim());
  const phoneChanged = !initial.phoneNumber && phoneNumber.trim().length > 0;
  const phoneValid = !phoneChanged || /^\+[1-9]\d{7,14}$/.test(phoneNumber.trim());
  const canSave =
    usernameValid &&
    phoneValid &&
    !isSaving &&
    !picking &&
    (mode !== 'photo' || Boolean(photoUri || savedPhoto));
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
      const uri = await pickPhoto(camera, showAlert);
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
    const update: ProfilePortraitUpdate = {
      portrait_mode: mode,
      ...(usernameChanged ? { user_name: username.trim() } : {}),
      full_name: fullName.trim(),
      display_name: displayName.trim(),
      ...(phoneChanged ? { phone_number: phoneNumber.trim() } : {}),
      date_of_birth: dateOfBirth.trim() || null,
      bio: bio.trim(),
      spoken_language_ids: spokenLanguageIds,
      ...(mode === 'avatar' || avatarChanged ? { avatar_config: parts } : {}),
      ...(removed ? { remove_photo: true } : {}),
    };
    const save = () => onSave(update, mode === 'photo' ? photoUri : null);
    if (!phoneChanged) {
      save();
      return;
    }
    showAlert(
      i18n.t('ui.edit.profile.portrait.screen.confirm.phone.number'),
      i18n.t(
        'ui.edit.profile.portrait.screen.you.entered.value1.this.phone.number.cannot.be.changed',
        { value1: String(phoneNumber.trim()) },
      ),
      [
        { text: i18n.t('publicProfile.cancel'), style: 'cancel' },
        { text: i18n.t('ui.confirmation.modal.okay'), onPress: save },
      ],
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
            label={
              isSaving
                ? i18n.t('auth.gender.saving')
                : i18n.t('ui.edit.profile.portrait.screen.save.profile')
            }
            disabled={!canSave}
            onPress={submit}
          />
        </View>
      }
    >
      <View style={styles.content}>
        <AppHeader
          icon="back"
          title={i18n.t('ui.edit.profile.portrait.screen.edit.profile')}
          backDisabled={isSaving}
          onBack={onBack}
          style={styles.header}
        />
        <View style={styles.preview}>
          <View style={styles.portraitFrame}>
            {mode === 'default' ? (
              <KanyaDefaultPortrait gender={initial.gender} size={120} />
            ) : mode === 'photo' && photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
            ) : (
              <DirectoryPortrait
                user={preview}
                size={mode === 'avatar' ? 160 : 120}
                fullAvatar={mode === 'avatar'}
              />
            )}
            <ProfilePhotoMenu
              visible={photoMenuVisible}
              onVisibilityChange={setPhotoMenuVisible}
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
          {modes.map((item) => (
            <Choice
              key={item.id}
              label={item.label}
              selected={mode === item.id}
              disabled={isSaving || picking}
              onPress={() => {
                if (item.id === 'photo' && !photoUri && !savedPhoto) {
                  setPhotoMenuVisible(true);
                  return;
                }
                setMode(item.id);
              }}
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
          label={i18n.t('client.profile.username')}
          value={username}
          maxLength={15}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSaving}
          onChangeText={setUsername}
        />
        {!usernameValid && (
          <Text accessibilityRole="alert" style={styles.error}>
            {i18n.t('ui.edit.profile.portrait.screen.use.4.10.letters.numbers.or.underscores')}
          </Text>
        )}
        <TextField
          label={i18n.t('ui.edit.profile.portrait.screen.display.name')}
          value={displayName}
          maxLength={100}
          editable={!isSaving}
          onChangeText={setDisplayName}
          helper={i18n.t(
            'ui.edit.profile.portrait.screen.shown.on.your.public.profile.when.a.username.is',
          )}
        />
        <TextField
          label={i18n.t('ui.edit.profile.portrait.screen.full.name')}
          value={fullName}
          maxLength={150}
          autoCapitalize="words"
          editable={!isSaving}
          onChangeText={setFullName}
        />
        {!initial.phoneNumber ? (
          <TextField
            label={i18n.t('ui.edit.profile.portrait.screen.phone.number')}
            value={phoneNumber}
            keyboardType="phone-pad"
            autoCapitalize="none"
            editable={!isSaving}
            onChangeText={setPhoneNumber}
            helper={i18n.t(
              'ui.edit.profile.portrait.screen.optional.include.country.code.for.example.919876543210.it.cannot',
            )}
          />
        ) : null}
        {!phoneValid && (
          <Text accessibilityRole="alert" style={styles.error}>
            {i18n.t(
              'ui.edit.profile.portrait.screen.enter.a.valid.phone.number.with.its.country.code',
            )}
          </Text>
        )}
        <ProfileDateField value={dateOfBirth} disabled={isSaving} onChange={setDateOfBirth} />
        <TextField
          label={i18n.t('ui.edit.profile.portrait.screen.bio')}
          value={bio}
          maxLength={500}
          multiline
          editable={!isSaving}
          onChangeText={setBio}
        />
        <ProfileLanguageField
          title={i18n.t('ui.edit.profile.portrait.screen.languages.spoken')}
          helper={i18n.t(
            'ui.edit.profile.portrait.screen.choose.every.language.you.can.use.for.conversations',
          )}
          languages={initial.availableLanguages}
          selectedIds={spokenLanguageIds}
          multiple
          disabled={isSaving}
          onToggle={(languageId) =>
            setSpokenLanguageIds((current) =>
              current.includes(languageId)
                ? current.filter((id) => id !== languageId)
                : [...current, languageId],
            )
          }
        />
        <View style={styles.lockedFields}>
          <Text style={styles.lockedFieldsTitle}>
            {i18n.t('ui.edit.profile.portrait.screen.account.details')}
          </Text>
          <TextField
            label={i18n.t('ui.edit.profile.portrait.screen.email')}
            value={initial.email ?? i18n.t('client.profile.notProvided')}
            editable={false}
            locked
            helper={i18n.t('ui.edit.profile.portrait.screen.email.cannot.be.changed')}
          />
          <TextField
            label={i18n.t('client.profile.gender')}
            value={initial.gender ?? i18n.t('client.profile.notProvided')}
            editable={false}
            locked
            helper={i18n.t('ui.edit.profile.portrait.screen.gender.cannot.be.changed')}
          />
          {initial.phoneNumber ? (
            <TextField
              label={i18n.t('ui.edit.profile.portrait.screen.phone.number')}
              value={initial.phoneNumber}
              editable={false}
              locked
              helper={i18n.t(
                'ui.edit.profile.portrait.screen.phone.number.cannot.be.changed.after.it.is.added',
              )}
            />
          ) : null}
        </View>
        {pickError && (
          <Text accessibilityRole="alert" style={styles.error}>
            {i18n.t('ui.edit.profile.portrait.screen.could.not.open.that.photo.try.another.image')}
          </Text>
        )}
      </View>
    </Screen>
  );
}

function profileSaveError(error: Error): string {
  if (error instanceof ApiRequestError) {
    if (error.code === 'network_error')
      return i18n.t(
        'ui.EditProfilePortraitScreen.could.not.reach.the.server.check.your.connection.and',
      );
    if (error.status === 413)
      return i18n.t('ui.EditProfilePortraitScreen.this.photo.is.too.large.choose.a.smaller.image');
    if (error.status === 429)
      return i18n.t('ui.EditProfilePortraitScreen.too.many.profile.updates.try.again.later');
    if (error.status === 503)
      return i18n.t('ui.EditProfilePortraitScreen.photo.uploads.are.temporarily.unavailable');
    if (error.status === 400) {
      const details = error.details;
      if (details !== undefined && isJsonRecord(details) && 'user_name' in details) {
        return i18n.t('ui.EditProfilePortraitScreen.this.username.is.already.taken');
      }
      if (details !== undefined && isJsonRecord(details) && 'phone_number' in details) {
        return i18n.t(
          'ui.EditProfilePortraitScreen.this.phone.number.is.invalid.already.in.use.or',
        );
      }
      if (details !== undefined && isJsonRecord(details) && 'date_of_birth' in details) {
        return i18n.t('ui.EditProfilePortraitScreen.enter.a.valid.date.of.birth');
      }
      if (details !== undefined && isJsonRecord(details)) {
        const photoErrors = details.photo;
        if (Array.isArray(photoErrors) && typeof photoErrors[0] === 'string') return photoErrors[0];
      }
      return i18n.t(
        'ui.EditProfilePortraitScreen.check.your.photo.or.avatar.choices.and.try.again',
      );
    }
  }
  return i18n.t('ui.EditProfilePortraitScreen.could.not.save.your.profile.try.again');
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
  useAppLocale();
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
  header: { marginHorizontal: 0, marginTop: 0 },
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
  lockedFields: {
    gap: spacing.lg,
    marginTop: spacing.md,
    paddingTop: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  lockedFieldsTitle: { ...typography.heading, color: colors.secondary, fontSize: 18 },
  error: { ...typography.body, color: colors.error },
});
