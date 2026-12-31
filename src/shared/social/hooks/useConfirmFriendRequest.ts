import UserAdd01Icon from '@hugeicons/core-free-icons/UserAdd01Icon';
import { useAppAlert } from '@/shared/AlertProvider';
import { i18n } from '@/shared/i18n';

export function useConfirmFriendRequest() {
  const showAlert = useAppAlert();

  return (name: string, send: () => void) => {
    showAlert(
      i18n.t('social.request.confirmTitle'),
      i18n.t('social.request.confirmMessage', { name }),
      [
        { text: i18n.t('publicProfile.cancel'), style: 'cancel' },
        { text: i18n.t('social.request.send'), onPress: send },
      ],
      { icon: UserAdd01Icon },
    );
  };
}
