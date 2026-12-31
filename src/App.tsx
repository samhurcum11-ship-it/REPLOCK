import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_LIMITED_APP_IDS,
  LEVELS,
  STARTER_APPS,
  type LevelId,
} from './data/appData';
import { usePWAInstall } from './hooks/usePWAInstall';
import { playTimesUpSound } from './utils/audio';
import { DownloadPage } from './components/DownloadPage';
import { HomeScreen } from './components/HomeScreen';
import { LevelsScreen } from './components/LevelsScreen';
import { DoPushUpsScreen } from './components/DoPushUpsScreen';
import { UseScreenTimeScreen, type ActiveTimer } from './components/UseScreenTimeScreen';
import { ChooseAppsScreen, type CustomApp } from './components/ChooseAppsScreen';

type AppScreen = 'home' | 'levels' | 'pushups' | 'timer' | 'apps';

const STORAGE_KEY = 'replock_pwa_v1';

interface PersistedState {
  secondsLeft: number;
  levelId: LevelId;
  activeTimer: ActiveTimer | null;
  limitedAppIds: string[];
  customApps: CustomApp[];
}

const DEFAULT_STATE: PersistedState = {
  secondsLeft: 0,
  levelId: 'sapphire', // 5 minutes per push-up
  activeTimer: null,
  limitedAppIds: DEFAULT_LIMITED_APP_IDS,
  customApps: [],
};

const PROTECTED_IDS = new Set(STARTER_APPS.filter((a) => a.protected).map((a) => a.id));

function loadState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validLevel = LEVELS.some((l) => l.id === parsed.levelId)
      ? (parsed.levelId as LevelId)
      : 'sapphire';
    const secondsLeft =
      typeof parsed.secondsLeft === 'number' && Number.isFinite(parsed.secondsLeft)
        ? Math.max(0, Math.floor(parsed.secondsLeft))
        : 0;
    const activeTimer =
      parsed.activeTimer &&
      typeof parsed.activeTimer.startedAt === 'number' &&
      typeof parsed.activeTimer.secondsAtStart === 'number'
        ? parsed.activeTimer
        : null;
    const customApps = Array.isArray(parsed.customApps)
      ? parsed.customApps.filter(
          (a): a is CustomApp =>
            Boolean(a) && typeof a.id === 'string' && typeof a.name === 'string' && a.name.trim().length > 0
        )
      : [];
    const limitedAppIds = Array.isArray(parsed.limitedAppIds)
      ? parsed.limitedAppIds.filter((id): id is string => typeof id === 'string' && !PROTECTED_IDS.has(id))
      : DEFAULT_LIMITED_APP_IDS;

    return { secondsLeft, levelId: validLevel, activeTimer, limitedAppIds, customApps };
  } catch {
    return DEFAULT_STATE;
  }
}

function computeRemaining(state: PersistedState): number {
  if (!state.activeTimer) return Math.max(0, state.secondsLeft);
  const elapsed = Math.floor((Date.now() - state.activeTimer.startedAt) / 1000);
  return Math.max(0, state.activeTimer.secondsAtStart - elapsed);
}

export default function App() {
  const {
    isInstalled,
    isInIframe,
    deviceOS,
    isInAppBrowser,
    inAppBrowserName,
    canPromptInstall,
    promptInstall,
  } = usePWAInstall();
  const [forceOpenApp, setForceOpenApp] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('app') === '1';
  });

  const [state, setState] = useState<PersistedState>(() => loadState());
  const [screen, setScreen] = useState<AppScreen>('home');
  const [timesUp, setTimesUp] = useState<boolean>(false);
  const [, setTick] = useState<number>(0);
  const firedTimesUpRef = useRef<boolean>(false);

  const showApp = isInstalled || forceOpenApp;

  const currentLevel = useMemo(
    () => LEVELS.find((l) => l.id === state.levelId) ?? LEVELS[4],
    [state.levelId]
  );

  const limitedAppNames = useMemo(() => {
    const map = new Map<string, string>();
    STARTER_APPS.forEach((a) => {
      if (!a.protected) map.set(a.id, a.name);
    });
    state.customApps.forEach((a) => map.set(a.id, a.name));
    return state.limitedAppIds
      .map((id) => map.get(id))
      .filter((name): name is string => Boolean(name));
  }, [state.limitedAppIds, state.customApps]);

  // Persist time, level, active timer, and chosen apps on the phone
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Check active timer against wall-clock start time (accurate across app switches & sleep)
  const checkTimer = useCallback(() => {
    setState((prev) => {
      if (!prev.activeTimer) return prev;
      const remaining = computeRemaining(prev);
      if (remaining <= 0) {
        if (!firedTimesUpRef.current) {
          firedTimesUpRef.current = true;
          setTimesUp(true);
          setScreen('timer');
          playTimesUpSound();
        }
        return { ...prev, secondsLeft: 0, activeTimer: null };
      }
      return prev;
    });
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!showApp) return;

    checkTimer();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkTimer();
      }
    };
    window.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', checkTimer);
    window.addEventListener('pageshow', checkTimer);

    const intervalId = state.activeTimer
      ? window.setInterval(checkTimer, 500)
      : undefined;

    return () => {
      window.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', checkTimer);
      window.removeEventListener('pageshow', checkTimer);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [showApp, state.activeTimer, checkTimer]);

  const displayedSeconds = computeRemaining(state);

  const handleAddMinutes = (minutes: number) => {
    if (minutes <= 0) {
      setScreen('home');
      return;
    }
    firedTimesUpRef.current = false;
    setTimesUp(false);
    setState((prev) => {
      const current = computeRemaining(prev);
      const next = current + minutes * 60;
      if (prev.activeTimer) {
        return {
          ...prev,
          secondsLeft: next,
          activeTimer: { startedAt: Date.now(), secondsAtStart: next },
        };
      }
      return { ...prev, secondsLeft: next };
    });
    setScreen('home');
  };

  const handleSelectLevel = (levelId: LevelId) => {
    setState((prev) => ({ ...prev, levelId }));
    setScreen('home');
  };

  const handleToggleApp = (id: string, nextLimited: boolean) => {
    if (PROTECTED_IDS.has(id)) return;
    setState((prev) => {
      const set = new Set(prev.limitedAppIds);
      if (nextLimited) set.add(id);
      else set.delete(id);
      return { ...prev, limitedAppIds: Array.from(set) };
    });
  };

  const handleAddCustomApp = (name: string) => {
    const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      customApps: [{ id, name }, ...prev.customApps],
      limitedAppIds: [id, ...prev.limitedAppIds],
    }));
  };

  const handleRemoveCustomApp = (id: string) => {
    setState((prev) => ({
      ...prev,
      customApps: prev.customApps.filter((a) => a.id !== id),
      limitedAppIds: prev.limitedAppIds.filter((appId) => appId !== id),
    }));
  };

  const handleStartTimer = () => {
    setState((prev) => {
      const available = computeRemaining(prev);
      if (available <= 0) return prev;
      firedTimesUpRef.current = false;
      setTimesUp(false);
      return {
        ...prev,
        secondsLeft: available,
        activeTimer: { startedAt: Date.now(), secondsAtStart: available },
      };
    });
  };

  const handleStopTimer = () => {
    setState((prev) => {
      const remaining = computeRemaining(prev);
      return {
        ...prev,
        secondsLeft: remaining,
        activeTimer: null,
      };
    });
  };

  if (!showApp) {
    return (
      <DownloadPage
        deviceOS={deviceOS}
        isInIframe={isInIframe}
        isInAppBrowser={isInAppBrowser}
        inAppBrowserName={inAppBrowserName}
        canPromptInstall={canPromptInstall}
        onPromptInstall={promptInstall}
        onOpenAppPreview={() => setForceOpenApp(true)}
      />
    );
  }

  switch (screen) {
    case 'levels':
      return (
        <LevelsScreen
          currentLevel={currentLevel}
          onSelect={(lvl) => handleSelectLevel(lvl.id)}
          onBack={() => setScreen('home')}
        />
      );
    case 'apps':
      return (
        <ChooseAppsScreen
          limitedAppIds={state.limitedAppIds}
          customApps={state.customApps}
          onToggle={handleToggleApp}
          onAddCustom={handleAddCustomApp}
          onRemoveCustom={handleRemoveCustomApp}
          onBack={() => setScreen('home')}
        />
      );
    case 'pushups':
      return (
        <DoPushUpsScreen
          level={currentLevel}
          onDone={handleAddMinutes}
          onBack={() => setScreen('home')}
        />
      );
    case 'timer':
      return (
        <UseScreenTimeScreen
          savedSeconds={state.secondsLeft}
          activeTimer={state.activeTimer}
          timesUp={timesUp}
          limitedAppNames={limitedAppNames}
          onStart={handleStartTimer}
          onStop={handleStopTimer}
          onDismissTimesUp={() => setTimesUp(false)}
          onDoPushUps={() => setScreen('pushups')}
          onBack={() => setScreen('home')}
        />
      );
    case 'home':
    default:
      return (
        <HomeScreen
          secondsLeft={displayedSeconds}
          level={currentLevel}
          limitedAppCount={limitedAppNames.length}
          timerRunning={Boolean(state.activeTimer)}
          onChangeLevel={() => setScreen('levels')}
          onDoPushUps={() => setScreen('pushups')}
          onUseScreenTime={() => {
            setTimesUp(false);
            setScreen('timer');
          }}
          onChooseApps={() => setScreen('apps')}
        />
      );
  }
}
