import { HugeiconsIcon, type HugeiconsProps } from '@hugeicons/react-native';

type AppIconProps = Pick<HugeiconsProps, 'icon' | 'size' | 'color' | 'strokeWidth' | 'fill'>;

export function AppIcon({ strokeWidth = 1.8, ...props }: AppIconProps) {
  return <HugeiconsIcon {...props} strokeWidth={strokeWidth} accessible={false} />;
}
