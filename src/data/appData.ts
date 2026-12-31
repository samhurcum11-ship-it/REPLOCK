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
  | 'newspaper'
  | 'sparkles'
  | 'radio'
  | 'app';

export interface AppEntry {
  id: string;
  name: string;
  icon: AppIconKey;
  color: string;
  bg: string;
  protected: boolean;
  protectedReason?: string;
}

export const STARTER_APPS: AppEntry[] = [
  { id: 'tiktok', name: 'TikTok', icon: 'tv', color: '#111827', bg: '#E5E7EB', protected: false },
  { id: 'instagram', name: 'Instagram', icon: 'camera', color: '#C026D3', bg: '#FAE8FF', protected: false },
  { id: 'youtube', name: 'YouTube', icon: 'video', color: '#DC2626', bg: '#FEE2E2', protected: false },
  { id: 'snapchat', name: 'Snapchat', icon: 'sparkles', color: '#A16207', bg: '#FEF9C3', protected: false },
  { id: 'reddit', name: 'Reddit', icon: 'hash', color: '#EA580C', bg: '#FFEDD5', protected: false },
  { id: 'x', name: 'X', icon: 'hash', color: '#111827', bg: '#E5E7EB', protected: false },
  { id: 'facebook', name: 'Facebook', icon: 'globe', color: '#1D4ED8', bg: '#DBEAFE', protected: false },
  { id: 'discord', name: 'Discord', icon: 'radio', color: '#4338CA', bg: '#E0E7FF', protected: false },
  { id: 'twitch', name: 'Twitch', icon: 'tv', color: '#7C3AED', bg: '#EDE9FE', protected: false },
  { id: 'netflix', name: 'Netflix', icon: 'tv', color: '#B91C1C', bg: '#FEE2E2', protected: false },
  { id: 'games', name: 'Games', icon: 'gamepad', color: '#7C3AED', bg: '#EDE9FE', protected: false },
  { id: 'chrome', name: 'Chrome', icon: 'globe', color: '#2563EB', bg: '#DBEAFE', protected: false },
  { id: 'spotify', name: 'Spotify', icon: 'music', color: '#15803D', bg: '#DCFCE7', protected: false },
  { id: 'shopping', name: 'Shopping', icon: 'shopping', color: '#B45309', bg: '#FEF3C7', protected: false },
  { id: 'news', name: 'News', icon: 'newspaper', color: '#0369A1', bg: '#E0F2FE', protected: false },
  { id: 'email', name: 'Email', icon: 'mail', color: '#DC2626', bg: '#FEF2F2', protected: false },
  // Always allowed system apps
  { id: 'phone', name: 'Phone', icon: 'phone', color: '#0E7C66', bg: '#ECFDF5', protected: true, protectedReason: 'Always allowed' },
  { id: 'messages', name: 'Messages', icon: 'message', color: '#2563EB', bg: '#EFF6FF', protected: true, protectedReason: 'Always allowed' },
  { id: 'settings', name: 'Settings', icon: 'settings', color: '#475569', bg: '#F1F5F9', protected: true, protectedReason: 'Always allowed' },
  { id: 'replock', name: 'RepLock', icon: 'shield', color: '#111318', bg: '#E2E6EC', protected: true, protectedReason: 'This app' },
];

export const DEFAULT_LIMITED_APP_IDS: string[] = ['tiktok', 'instagram', 'youtube'];

export const PROTECTED_APP_NAMES = new Set(['phone', 'messages', 'settings', 'replock']);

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
