import HistoryIcon from '@hugeicons/core-free-icons/HistoryIcon';
import Home01Icon from '@hugeicons/core-free-icons/Home01Icon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import UserMultipleIcon from '@hugeicons/core-free-icons/UserMultipleIcon';
import Wallet01Icon from '@hugeicons/core-free-icons/Wallet01Icon';
import { AppIcon } from '@/shared/components/AppIcon';
import type { ColorValue } from 'react-native';

const icons = {
  home: Home01Icon,
  recent: HistoryIcon,
  friends: UserMultipleIcon,
  payments: Wallet01Icon,
  profile: UserIcon,
};

export function ClientTabBarIcon({
  name,
  color,
  size,
}: {
  name: keyof typeof icons;
  color: ColorValue;
  size: number;
}) {
  return <AppIcon icon={icons[name]} size={size} color={color} />;
}
