import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import BulbIcon from '@hugeicons/core-free-icons/BulbIcon';
import CallIcon from '@hugeicons/core-free-icons/CallIcon';
import Video01Icon from '@hugeicons/core-free-icons/Video01Icon';
import Wallet01Icon from '@hugeicons/core-free-icons/Wallet01Icon';
import { AppIcon } from '@/shared/components/AppIcon';

const icons = {
  audio: CallIcon,
  video: Video01Icon,
  wallet: Wallet01Icon,
  tip: BulbIcon,
  arrow: ArrowRight01Icon,
};

export function CreatorDashboardIcon({
  name,
  color,
  size = 22,
}: {
  name: keyof typeof icons;
  color: string;
  size?: number;
}) {
  return <AppIcon icon={icons[name]} size={size} color={color} />;
}
