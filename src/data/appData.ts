export type LevelId =
  | 'diamond'
  | 'platinum'
  | 'emerald'
  | 'ruby'
  | 'sapphire'
  | 'gold'
  | 'silver'
  | 'iron'
  | 'copper'
  | 'bronze';

export interface Level {
  id: LevelId;
  rank: number;
  name: string;
  minutesPerRep: number;
  swatch: string;
  surface: string;
  text: string;
}

export const LEVELS: Level[] = [
  { id: 'diamond', rank: 1, name: 'Diamond', minutesPerRep: 1, swatch: '#1D4ED8', surface: '#EFF6FF', text: '#1E40AF' },
  { id: 'platinum', rank: 2, name: 'Platinum', minutesPerRep: 2, swatch: '#475569', surface: '#F1F5F9', text: '#334155' },
  { id: 'emerald', rank: 3, name: 'Emerald', minutesPerRep: 3, swatch: '#047857', surface: '#ECFDF5', text: '#065F46' },
  { id: 'ruby', rank: 4, name: 'Ruby', minutesPerRep: 4, swatch: '#BE123C', surface: '#FFF1F2', text: '#9F1239' },
  { id: 'sapphire', rank: 5, name: 'Sapphire', minutesPerRep: 5, swatch: '#1E3A8A', surface: '#EFF6FF', text: '#1E3A8A' },
  { id: 'gold', rank: 6, name: 'Gold', minutesPerRep: 6, swatch: '#A16207', surface: '#FEFCE8', text: '#854D0E' },
  { id: 'silver', rank: 7, name: 'Silver', minutesPerRep: 7, swatch: '#64748B', surface: '#F8FAFC', text: '#475569' },
  { id: 'iron', rank: 8, name: 'Iron', minutesPerRep: 8, swatch: '#3F3F46', surface: '#F4F4F5', text: '#27272A' },
  { id: 'copper', rank: 9, name: 'Copper', minutesPerRep: 9, swatch: '#9A3412', surface: '#FFF7ED', text: '#7C2D12' },
  { id: 'bronze', rank: 10, name: 'Bronze', minutesPerRep: 10, swatch: '#78350F', surface: '#FFFBEB', text: '#78350F' },
];

export type PermissionId = 'camera' | 'usage' | 'overlay' | 'notifications';

export interface PermissionStep {
  id: PermissionId;
  title: string;
  reason: string;
  buttonLabel: string;
  androidSetting: string;
}

export const PERMISSION_STEPS: PermissionStep[] = [
  {
    id: 'camera',
    title: 'Camera',
    reason: 'Counts your push-ups on your phone. Video is never saved or sent.',
    buttonLabel: 'Allow camera',
    androidSetting: 'Runtime camera dialog',
  },
  {
    id: 'usage',
    title: 'Usage Access',
    reason: 'Checks which app is open so time only runs on chosen apps.',
    buttonLabel: 'Open Usage Access',
    androidSetting: 'Settings.ACTION_USAGE_ACCESS_SETTINGS',
  },
  {
    id: 'overlay',
    title: 'Display Over Other Apps',
    reason: 'Shows the lock screen when your time reaches zero.',
    buttonLabel: 'Open Display Over Apps',
    androidSetting: 'Settings.ACTION_MANAGE_OVERLAY_PERMISSION',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    reason: 'Keeps the timer running and warns you when 1 minute is left.',
    buttonLabel: 'Allow notifications',
    androidSetting: 'POST_NOTIFICATIONS permission',
  },
];

export type AppIconKey =
  | 'video'
  | 'camera'
  | 'message'
  | 'phone'
  | 'settings'
  | 'shield'
  | 'globe'
  | 'gamepad'
  | 'music'
  | 'tv'
  | 'hash'
  | 'mail'
  | 'shopping'
  | 'newspaper';

export interface InstalledApp {
  packageName: string;
  name: string;
  icon: AppIconKey;
  color: string;
  bg: string;
  protected: boolean;
  protectedReason?: string;
}

export const INSTALLED_APPS: InstalledApp[] = [
  { packageName: 'com.google.android.youtube', name: 'YouTube', icon: 'video', color: '#DC2626', bg: '#FEE2E2', protected: false },
  { packageName: 'com.instagram.android', name: 'Instagram', icon: 'camera', color: '#C026D3', bg: '#FAE8FF', protected: false },
  { packageName: 'com.zhiliaoapp.musically', name: 'TikTok', icon: 'tv', color: '#111827', bg: '#E5E7EB', protected: false },
  { packageName: 'com.reddit.frontpage', name: 'Reddit', icon: 'hash', color: '#EA580C', bg: '#FFEDD5', protected: false },
  { packageName: 'com.android.chrome', name: 'Chrome', icon: 'globe', color: '#2563EB', bg: '#DBEAFE', protected: false },
  { packageName: 'com.netflix.mediaclient', name: 'Netflix', icon: 'tv', color: '#B91C1C', bg: '#FEE2E2', protected: false },
  { packageName: 'com.spotify.music', name: 'Spotify', icon: 'music', color: '#15803D', bg: '#DCFCE7', protected: false },
  { packageName: 'com.supercell.clashroyale', name: 'Games Hub', icon: 'gamepad', color: '#7C3AED', bg: '#EDE9FE', protected: false },
  { packageName: 'com.amazon.mShop', name: 'Shopping', icon: 'shopping', color: '#B45309', bg: '#FEF3C7', protected: false },
  { packageName: 'com.google.android.news', name: 'News', icon: 'newspaper', color: '#0369A1', bg: '#E0F2FE', protected: false },
  { packageName: 'com.google.android.gm', name: 'Email', icon: 'mail', color: '#DC2626', bg: '#FEF2F2', protected: false },
  // Always protected apps
  { packageName: 'com.google.android.dialer', name: 'Phone', icon: 'phone', color: '#0E7C66', bg: '#ECFDF5', protected: true, protectedReason: 'Always unlocked' },
  { packageName: 'com.google.android.apps.messaging', name: 'Messages', icon: 'message', color: '#2563EB', bg: '#EFF6FF', protected: true, protectedReason: 'Always unlocked' },
  { packageName: 'com.android.settings', name: 'Settings', icon: 'settings', color: '#475569', bg: '#F1F5F9', protected: true, protectedReason: 'Always unlocked' },
  { packageName: 'app.replock.android', name: 'RepLock', icon: 'shield', color: '#111318', bg: '#E2E6EC', protected: true, protectedReason: 'This app' },
];

export const DEFAULT_LOCKED_PACKAGES: string[] = [
  'com.google.android.youtube',
  'com.instagram.android',
  'com.zhiliaoapp.musically',
  'com.reddit.frontpage',
];

export const GUIDE_IMAGES = {
  bottom: `${import.meta.env.BASE_URL}src/assets/images/pushup_side_guide_1798672852079.jpg`,
  top: `${import.meta.env.BASE_URL}src/assets/images/pushup_top_position_1798672850905.jpg`,
};

export function formatMinutesClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatMinutesShort(totalSeconds: number): string {
  const mins = Math.floor(Math.max(0, totalSeconds) / 60);
  if (mins === 1) return '1 min';
  return `${mins} min`;
}
