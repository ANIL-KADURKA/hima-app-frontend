import { clientProfileContent } from '@/client/content/profile';
import { CLIENT_PROFILE_USERNAME_MAX_LENGTH } from '@/client/profile/profileStorage';

export const clientProfileFormFields = [
  {
    type: 'text',
    name: 'username',
    label: clientProfileContent.profile.username,
    placeholder: clientProfileContent.profile.usernamePlaceholder,
    helper: clientProfileContent.profile.usernameHelper,
    maxLength: CLIENT_PROFILE_USERNAME_MAX_LENGTH,
    autoCapitalize: 'none',
    autoCorrect: false,
    returnKeyType: 'done',
  },
] as const;
