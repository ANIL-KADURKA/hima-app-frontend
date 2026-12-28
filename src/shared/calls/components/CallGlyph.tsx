import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import CallEnd01Icon from '@hugeicons/core-free-icons/CallEnd01Icon';
import CallIcon from '@hugeicons/core-free-icons/CallIcon';
import CameraRotated01Icon from '@hugeicons/core-free-icons/CameraRotated01Icon';
import Clock01Icon from '@hugeicons/core-free-icons/Clock01Icon';
import FilterHorizontalIcon from '@hugeicons/core-free-icons/FilterHorizontalIcon';
import Message02Icon from '@hugeicons/core-free-icons/Message02Icon';
import Mic01Icon from '@hugeicons/core-free-icons/Mic01Icon';
import MicOff01Icon from '@hugeicons/core-free-icons/MicOff01Icon';
import Search01Icon from '@hugeicons/core-free-icons/Search01Icon';
import SentIcon from '@hugeicons/core-free-icons/SentIcon';
import SortingAZ01Icon from '@hugeicons/core-free-icons/SortingAZ01Icon';
import SparklesIcon from '@hugeicons/core-free-icons/SparklesIcon';
import UserMultipleIcon from '@hugeicons/core-free-icons/UserMultipleIcon';
import Video01Icon from '@hugeicons/core-free-icons/Video01Icon';
import VideoOffIcon from '@hugeicons/core-free-icons/VideoOffIcon';
import VolumeHighIcon from '@hugeicons/core-free-icons/VolumeHighIcon';
import VolumeOffIcon from '@hugeicons/core-free-icons/VolumeOffIcon';
import { AppIcon } from '@/shared/components/AppIcon';
import { colors } from '@/shared/theme';

const icons = {
  clock: Clock01Icon,
  people: UserMultipleIcon,
  phone: CallIcon,
  chat: Message02Icon,
  search: Search01Icon,
  filter: FilterHorizontalIcon,
  sort: SortingAZ01Icon,
  sparkles: SparklesIcon,
  video: Video01Icon,
  back: ArrowLeft01Icon,
  send: SentIcon,
  mic: Mic01Icon,
  micOff: MicOff01Icon,
  videoOff: VideoOffIcon,
  speaker: VolumeHighIcon,
  speakerOff: VolumeOffIcon,
  rotate: CameraRotated01Icon,
  hangup: CallEnd01Icon,
};

export type CallGlyphName = keyof typeof icons;

export function CallGlyph({
  name,
  size = 20,
  color = colors.primary,
}: {
  name: CallGlyphName;
  size?: number;
  color?: string;
}) {
  return <AppIcon icon={icons[name]} size={size} color={color} />;
}
