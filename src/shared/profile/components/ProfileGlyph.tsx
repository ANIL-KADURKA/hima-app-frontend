import AlertCircleIcon from '@hugeicons/core-free-icons/AlertCircleIcon';
import BanIcon from '@hugeicons/core-free-icons/BanIcon';
import File01Icon from '@hugeicons/core-free-icons/File01Icon';
import MoneyAdd01Icon from '@hugeicons/core-free-icons/MoneyAdd01Icon';
import Notification03Icon from '@hugeicons/core-free-icons/Notification03Icon';
import SecurityCheckIcon from '@hugeicons/core-free-icons/SecurityCheckIcon';
import Settings01Icon from '@hugeicons/core-free-icons/Settings01Icon';
import Share01Icon from '@hugeicons/core-free-icons/Share01Icon';
import TranslateIcon from '@hugeicons/core-free-icons/TranslateIcon';
import UserGroupIcon from '@hugeicons/core-free-icons/UserGroupIcon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import { AppIcon } from '@/shared/components/AppIcon';

const icons = {
  person: UserIcon,
  refer: Share01Icon,
  privacy: SecurityCheckIcon,
  terms: File01Icon,
  language: TranslateIcon,
  account: Settings01Icon,
  refund: MoneyAdd01Icon,
  community: UserGroupIcon,
  warning: AlertCircleIcon,
  support: Notification03Icon,
  block: BanIcon,
  notifications: Notification03Icon,
};

export function ProfileGlyph({
  name,
  color,
  size = 20,
}: {
  name: keyof typeof icons;
  color: string;
  size?: number;
}) {
  return <AppIcon icon={icons[name]} size={size} color={color} />;
}
