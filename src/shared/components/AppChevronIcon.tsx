import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import { AppIcon } from '@/shared/components/AppIcon';

export function AppChevronIcon({
  color,
  direction = 'right',
  size = 22,
}: {
  color: string;
  direction?: 'left' | 'right';
  size?: number;
}) {
  return (
    <AppIcon
      icon={direction === 'right' ? ArrowRight01Icon : ArrowLeft01Icon}
      size={size}
      color={color}
    />
  );
}
