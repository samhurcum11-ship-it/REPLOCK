import {
  Camera,
  Gamepad2,
  Globe,
  Hash,
  Mail,
  MessageSquare,
  Music,
  Newspaper,
  Phone,
  Radio,
  Settings,
  Shield,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tv,
  Video,
} from 'lucide-react';
import type { AppIconKey } from '../data/appData';

interface AppIconProps {
  icon: AppIconKey;
  color: string;
  bg: string;
}

export function AppIcon({ icon, color, bg }: AppIconProps) {
  const props = { size: 20, strokeWidth: 2, color };

  const renderGlyph = () => {
    switch (icon) {
      case 'video':
        return <Video {...props} />;
      case 'camera':
        return <Camera {...props} />;
      case 'message':
        return <MessageSquare {...props} />;
      case 'phone':
        return <Phone {...props} />;
      case 'settings':
        return <Settings {...props} />;
      case 'shield':
        return <Shield {...props} />;
      case 'globe':
        return <Globe {...props} />;
      case 'gamepad':
        return <Gamepad2 {...props} />;
      case 'music':
        return <Music {...props} />;
      case 'tv':
        return <Tv {...props} />;
      case 'hash':
        return <Hash {...props} />;
      case 'mail':
        return <Mail {...props} />;
      case 'shopping':
        return <ShoppingBag {...props} />;
      case 'newspaper':
        return <Newspaper {...props} />;
      case 'sparkles':
        return <Sparkles {...props} />;
      case 'radio':
        return <Radio {...props} />;
      case 'app':
      default:
        return <Smartphone {...props} />;
    }
  };

  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {renderGlyph()}
    </div>
  );
}
