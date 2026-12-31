import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const mediaMatch = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return mediaMatch || iosStandalone;
}

export function isInIframeMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function detectDeviceOS(): 'ios' | 'android' | 'other' {
  if (typeof window === 'undefined') return 'other';
  const ua = window.navigator.userAgent;
  const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);
  const isIPadOS =
    window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
  if (isAppleMobile || isIPadOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

export function detectInAppBrowser(): { isInApp: boolean; name: string | null } {
  if (typeof window === 'undefined') return { isInApp: false, name: null };
  const ua = window.navigator.userAgent;

  if (/Instagram/i.test(ua)) return { isInApp: true, name: 'Instagram' };
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return { isInApp: true, name: 'TikTok' };
  if (/FBAN|FBAV|FB_IAB|FBIOS|Messenger/i.test(ua)) return { isInApp: true, name: 'Facebook' };
  if (/Snapchat/i.test(ua)) return { isInApp: true, name: 'Snapchat' };
  if (/Barcelona/i.test(ua)) return { isInApp: true, name: 'Threads' };
  if (/Twitter|X\//i.test(ua)) return { isInApp: true, name: 'X' };
  if (/LinkedInApp/i.test(ua)) return { isInApp: true, name: 'LinkedIn' };
  if (/Pinterest/i.test(ua)) return { isInApp: true, name: 'Pinterest' };
  if (/MicroMessenger/i.test(ua)) return { isInApp: true, name: 'WeChat' };
  if (/Line\//i.test(ua)) return { isInApp: true, name: 'Line' };
  if (/; wv\)/i.test(ua)) return { isInApp: true, name: 'this app' };

  return { isInApp: false, name: null };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    if (typeof window === 'undefined') return null;
    return window.__deferredInstallPrompt ?? null;
  });
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isStandaloneMode());
  const [isInIframe] = useState<boolean>(() => isInIframeMode());
  const [deviceOS] = useState<'ios' | 'android' | 'other'>(() => detectDeviceOS());
  const [inApp] = useState(() => detectInAppBrowser());

  useEffect(() => {
    const mq = window.matchMedia?.('(display-mode: standalone)');
    const syncStandalone = () => setIsInstalled(isStandaloneMode());
    mq?.addEventListener?.('change', syncStandalone);

    const syncCapturedPrompt = () => {
      setDeferredPrompt(window.__deferredInstallPrompt ?? null);
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const event = e as BeforeInstallPromptEvent;
      window.__deferredInstallPrompt = event;
      setDeferredPrompt(event);
    };

    const handleAppInstalled = () => {
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    // Sync immediately in case the event fired between HTML parse and React mount
    syncCapturedPrompt();

    window.addEventListener('pwa-prompt-ready', syncCapturedPrompt);
    window.addEventListener('pwa-prompt-installed', handleAppInstalled);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      mq?.removeEventListener?.('change', syncStandalone);
      window.removeEventListener('pwa-prompt-ready', syncCapturedPrompt);
      window.removeEventListener('pwa-prompt-installed', handleAppInstalled);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = deferredPrompt ?? window.__deferredInstallPrompt ?? null;
    if (!promptEvent) return 'unavailable';
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      // Always clear the consumed prompt
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      if (outcome === 'accepted') {
        setIsInstalled(true);
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      return 'unavailable';
    }
  };

  return {
    isInstalled,
    isInIframe,
    isIOS: deviceOS === 'ios',
    isAndroid: deviceOS === 'android',
    deviceOS,
    isInAppBrowser: inApp.isInApp,
    inAppBrowserName: inApp.name,
    canPromptInstall: Boolean(deferredPrompt),
    promptInstall,
  };
}
