import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { formatMinutesClock } from '../data/appData';
import { unlockAudio } from '../utils/audio';

export interface ActiveTimer {
  startedAt: number;
  secondsAtStart: number;
}

interface UseScreenTimeScreenProps {
  savedSeconds: number;
  activeTimer: ActiveTimer | null;
  timesUp: boolean;
  limitedAppNames: string[];
  onStart: () => void;
  onStop: () => void;
  onDismissTimesUp: () => void;
  onDoPushUps: () => void;
  onBack: () => void;
}

function getRemainingSeconds(savedSeconds: number, activeTimer: ActiveTimer | null): number {
  if (!activeTimer) return Math.max(0, savedSeconds);
  const elapsed = Math.floor((Date.now() - activeTimer.startedAt) / 1000);
  return Math.max(0, activeTimer.secondsAtStart - elapsed);
}

export function UseScreenTimeScreen({
  savedSeconds,
  activeTimer,
  timesUp,
  limitedAppNames,
  onStart,
  onStop,
  onDismissTimesUp,
  onDoPushUps,
  onBack,
}: UseScreenTimeScreenProps) {
  const [displaySeconds, setDisplaySeconds] = useState(() =>
    getRemainingSeconds(savedSeconds, activeTimer)
  );

  useEffect(() => {
    setDisplaySeconds(getRemainingSeconds(savedSeconds, activeTimer));
    if (!activeTimer) return;

    const id = window.setInterval(() => {
      setDisplaySeconds(getRemainingSeconds(savedSeconds, activeTimer));
    }, 250);

    return () => window.clearInterval(id);
  }, [savedSeconds, activeTimer]);

  const running = Boolean(activeTimer);

  if (timesUp) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-between bg-[#111318] px-6 pb-10 pt-10 pt-safe pb-safe text-white">
        <div />
        <div className="flex flex-col items-center text-center">
          <div className="font-display text-[92px] font-extrabold leading-none tracking-tight tabular-nums text-white">
            0:00
          </div>
          <h1 className="mt-4 text-[34px] font-bold tracking-tight text-white">
            Time&apos;s up
          </h1>
        </div>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              onDismissTimesUp();
              onDoPushUps();
            }}
            className="h-16 w-full rounded-2xl bg-[#0E7C66] text-[19px] font-semibold text-white active:scale-[0.98]"
          >
            Do push-ups
          </button>
          <button
            type="button"
            onClick={() => {
              onDismissTimesUp();
              onBack();
            }}
            className="h-14 w-full rounded-2xl border border-white/25 text-[17px] font-semibold text-white hover:bg-white/10"
          >
            Home
          </button>
        </div>
      </div>
    );
  }

  const appsSummary =
    limitedAppNames.length === 0
      ? null
      : limitedAppNames.length <= 3
        ? limitedAppNames.join(', ')
        : `${limitedAppNames.slice(0, 3).join(', ')} + ${limitedAppNames.length - 3}`;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-between bg-white px-6 pb-10 pt-5 pt-safe pb-safe">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="-ml-2 inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-[16px] font-medium text-[#111318] hover:bg-[#F4F6F8]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      <div className="flex flex-col items-center text-center">
        <div
          className={`font-display text-[96px] font-extrabold leading-none tracking-tight tabular-nums ${
            displaySeconds === 0
              ? 'text-[#C81E1E]'
              : running
                ? 'text-[#0E7C66]'
                : 'text-[#111318]'
          }`}
        >
          {formatMinutesClock(displaySeconds)}
        </div>
        <p className="mt-3 text-[16px] font-medium text-[#5A6270]">
          {running ? 'Running. Safe to switch apps.' : 'Unused time stays saved.'}
        </p>
        {appsSummary && (
          <p className="mt-2 max-w-[280px] text-[13px] text-[#6B7280]">
            For {appsSummary}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {running ? (
          <button
            type="button"
            onClick={onStop}
            className="h-16 w-full rounded-2xl bg-[#111318] text-[19px] font-semibold text-white transition-transform duration-150 hover:bg-[#1F242E] active:scale-[0.98]"
          >
            Stop
          </button>
        ) : displaySeconds > 0 ? (
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              onStart();
            }}
            className="h-16 w-full rounded-2xl bg-[#0E7C66] text-[19px] font-semibold text-white transition-transform duration-150 hover:bg-[#0B6654] active:scale-[0.98]"
          >
            Start
          </button>
        ) : (
          <button
            type="button"
            onClick={onDoPushUps}
            className="h-16 w-full rounded-2xl bg-[#111318] text-[19px] font-semibold text-white transition-transform duration-150 hover:bg-[#1F242E] active:scale-[0.98]"
          >
            Do push-ups
          </button>
        )}
      </div>
    </div>
  );
}
