import { ChevronRight } from 'lucide-react';
import { formatMinutesClock, type Level } from '../data/appData';

interface HomeScreenProps {
  secondsLeft: number;
  level: Level;
  limitedAppCount: number;
  timerRunning: boolean;
  onChangeLevel: () => void;
  onDoPushUps: () => void;
  onUseScreenTime: () => void;
  onChooseApps: () => void;
}

export function HomeScreen({
  secondsLeft,
  level,
  limitedAppCount,
  timerRunning,
  onChangeLevel,
  onDoPushUps,
  onUseScreenTime,
  onChooseApps,
}: HomeScreenProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-between bg-white px-6 pb-8 pt-8 pt-safe pb-safe">
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={onChangeLevel}
          className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-[#F4F6F8] px-5 py-2.5 text-[16px] font-semibold text-[#111318] transition-colors hover:bg-[#E9EDF2] active:scale-[0.98]"
        >
          <span>{level.name}</span>
          <span className="text-[#8B93A1]" aria-hidden="true">·</span>
          <span className="text-[#0E7C66] tabular-nums">{level.minutesPerRep} min</span>
          <ChevronRight className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col items-center text-center">
        <div
          className={`font-display text-[104px] font-extrabold leading-none tracking-tight tabular-nums ${
            secondsLeft <= 0 ? 'text-[#C81E1E]' : timerRunning ? 'text-[#0E7C66]' : 'text-[#111318]'
          }`}
        >
          {formatMinutesClock(secondsLeft)}
        </div>
        <p className="mt-3 text-[16px] font-medium text-[#5A6270]">
          {timerRunning ? 'Timer running' : 'Screen time saved'}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onDoPushUps}
          className="h-16 w-full rounded-2xl bg-[#111318] text-[19px] font-semibold text-white transition-transform duration-150 hover:bg-[#1F242E] active:scale-[0.98]"
        >
          Do push-ups
        </button>
        <button
          type="button"
          onClick={onUseScreenTime}
          className="h-16 w-full rounded-2xl border border-[#D4DAE3] bg-white text-[19px] font-semibold text-[#111318] transition-colors hover:bg-[#F4F6F8] active:scale-[0.98]"
        >
          {timerRunning ? 'Open timer' : 'Use screen time'}
        </button>
        <button
          type="button"
          onClick={onChooseApps}
          className="inline-flex h-12 w-full items-center justify-center gap-1 rounded-xl text-[15px] font-semibold text-[#5A6270] transition-colors hover:bg-[#F4F6F8] hover:text-[#111318]"
        >
          <span>
            Choose apps ({limitedAppCount})
          </span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
