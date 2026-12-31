import { ArrowLeft, Check } from 'lucide-react';
import { LEVELS, type Level } from '../data/appData';

interface LevelsScreenProps {
  currentLevel: Level;
  onSelect: (level: Level) => void;
  onBack: () => void;
}

export function LevelsScreen({ currentLevel, onSelect, onBack }: LevelsScreenProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-white pb-safe pt-safe">
      <div className="border-b border-[#E2E6EC] px-6 pb-4 pt-5">
        <button
          type="button"
          onClick={onBack}
          className="-ml-2 inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-[16px] font-medium text-[#111318] hover:bg-[#F4F6F8]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Back</span>
        </button>
        <h1 className="mt-1 text-[32px] font-bold leading-tight tracking-tight text-[#111318]">
          Levels
        </h1>
        <p className="mt-1 text-[15px] text-[#5A6270]">
          Minutes per push-up. Only affects new push-ups.
        </p>
      </div>

      <ul className="flex-1 divide-y divide-[#EEF1F4] px-6 pb-8" role="listbox" aria-label="Push-up levels">
        {LEVELS.map((lvl) => {
          const selected = lvl.id === currentLevel.id;
          return (
            <li key={lvl.id}>
              <button
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onSelect(lvl)}
                className={`flex min-h-[60px] w-full items-center justify-between px-2 py-3 text-left transition-colors hover:bg-[#F7F9FB] ${
                  selected ? 'bg-[#ECFDF5]' : ''
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-6 text-[16px] font-bold text-[#0E7C66] tabular-nums">
                    {lvl.rank}
                  </span>
                  <span
                    className={`text-[18px] ${
                      selected ? 'font-bold text-[#111318]' : 'font-semibold text-[#111318]'
                    }`}
                  >
                    {lvl.name}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-[14px] text-[#5A6270] tabular-nums">
                    {lvl.minutesPerRep} min
                  </span>
                  {selected ? (
                    <Check className="h-5 w-5 text-[#0E7C66]" strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <span className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
