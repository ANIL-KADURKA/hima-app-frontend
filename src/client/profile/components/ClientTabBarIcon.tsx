import HistoryIcon from '@hugeicons/core-free-icons/HistoryIcon';
import Home01Icon from '@hugeicons/core-free-icons/Home01Icon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import UserMultipleIcon from '@hugeicons/core-free-icons/UserMultipleIcon';
import Wallet01Icon from '@hugeicons/core-free-icons/Wallet01Icon';
import { AppIcon } from '@/shared/components/AppIcon';
import { IconBubble } from '@/shared/components/IconBubble';
import type { ColorValue } from 'react-native';

const icons = {
  home: Home01Icon,
  recent: HistoryIcon,
  friends: UserMultipleIcon,
  payments: Wallet01Icon,
  profile: UserIcon,
};

const palette = {
  home: { background: '#FCE3EF', foreground: '#B51D63' },
  recent: { background: '#E4EEFF', foreground: '#365EAC' },
  friends: { background: '#EEE5FA', foreground: '#7440A4' },
  payments: { background: '#FFF1D7', foreground: '#855B14' },
  profile: { background: '#E1F3EB', foreground: '#1F7258' },
};

export function ClientTabBarIcon({
  name,
  color,
  size,
  focused,
}: {
  name: keyof typeof icons;
  color: ColorValue;
  size: number;
  focused: boolean;
}) {
  const { background, foreground } = palette[name];

  return (
    <IconBubble size={36} color={focused ? color : background}>
      <AppIcon
        icon={icons[name]}
        size={Math.min(size, 22)}
        color={focused ? 'white' : foreground}
      />
    </IconBubble>
  );
}
