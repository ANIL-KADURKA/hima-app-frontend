import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import { AppIcon } from '@/shared/components/AppIcon';

export function AppBackIcon({ color, size = 24 }: { color: string; size?: number }) {
  return <AppIcon icon={ArrowLeft02Icon} size={size} color={color} strokeWidth={2} />;
}
