import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Plus, Search, Trash2, X } from 'lucide-react';
import { PROTECTED_APP_NAMES, STARTER_APPS, type AppEntry } from '../data/appData';
import { AppIcon } from './AppIcon';

export interface CustomApp {
  id: string;
  name: string;
}

interface ChooseAppsScreenProps {
  limitedAppIds: string[];
  customApps: CustomApp[];
  onToggle: (id: string, nextLimited: boolean) => void;
  onAddCustom: (name: string) => void;
  onRemoveCustom: (id: string) => void;
  onBack: () => void;
}

export function ChooseAppsScreen({
  limitedAppIds,
  customApps,
  onToggle,
  onAddCustom,
  onRemoveCustom,
  onBack,
}: ChooseAppsScreenProps) {
  const [query, setQuery] = useState('');
  const [newAppName, setNewAppName] = useState('');

  const allApps: (AppEntry & { isCustom?: boolean })[] = useMemo(() => {
    const customEntries: (AppEntry & { isCustom?: boolean })[] = customApps.map((app) => ({
      id: app.id,
      name: app.name,
      icon: 'app',
      color: '#111318',
      bg: '#F1F5F9',
      protected: false,
      isCustom: true,
    }));
    return [...customEntries, ...STARTER_APPS];
  }, [customApps]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? allApps.filter((a) => a.name.toLowerCase().includes(q)) : allApps;
    // Sort: non-protected first (limited apps at top? keep stable so toggles don't jump around!)
    return [...list].sort((a, b) => Number(a.protected) - Number(b.protected));
  }, [allApps, query]);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newAppName.trim();
    if (!trimmed) return;
    if (PROTECTED_APP_NAMES.has(trimmed.toLowerCase())) return;
    const exists = allApps.some((a) => a.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      const match = allApps.find((a) => a.name.toLowerCase() === trimmed.toLowerCase());
      if (match && !match.protected && !limitedAppIds.includes(match.id)) {
        onToggle(match.id, true);
      }
      setNewAppName('');
      return;
    }
    onAddCustom(trimmed);
    setNewAppName('');
  };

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

        <div className="mt-1 flex items-baseline justify-between gap-2">
          <h1 className="text-[32px] font-bold leading-tight tracking-tight text-[#111318]">
            Choose apps
          </h1>
          <span className="text-[14px] font-medium text-[#0E7C66] tabular-nums">
            {limitedAppIds.length} picked
          </span>
        </div>

        <p className="mt-1 text-[14px] text-[#5A6270]">
          Pick apps to save time for. Phone, Messages, and Settings stay open.
        </p>

        {/* Search */}
        <div className="relative mt-4">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps"
            aria-label="Search apps"
            className="h-12 w-full rounded-xl bg-[#F4F6F8] pl-10 pr-9 text-[16px] text-[#111318] placeholder:text-[#6B7280] focus:bg-white focus:outline-2 focus:outline-[#111318]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#E2E6EC]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Add any other app */}
        <form onSubmit={handleAddSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newAppName}
            onChange={(e) => setNewAppName(e.target.value)}
            placeholder="Add another app name"
            aria-label="Add another app name"
            maxLength={32}
            className="h-11 flex-1 rounded-xl border border-[#D4DAE3] bg-white px-3.5 text-[15px] text-[#111318] placeholder:text-[#6B7280] focus:border-[#111318] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newAppName.trim() || PROTECTED_APP_NAMES.has(newAppName.trim().toLowerCase())}
            className="inline-flex h-11 shrink-0 items-center gap-1 rounded-xl bg-[#111318] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#1F242E] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>
      </div>

      {/* App list */}
      <div className="flex-1 overflow-y-auto px-6 pb-8">
        {filteredApps.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-[15px] text-[#5A6270]">No apps match &ldquo;{query}&rdquo;.</p>
            <button
              type="button"
              onClick={() => {
                const trimmed = query.trim();
                if (trimmed && !PROTECTED_APP_NAMES.has(trimmed.toLowerCase())) {
                  onAddCustom(trimmed);
                  setQuery('');
                }
              }}
              className="mt-3 inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#111318] px-4 text-[14px] font-semibold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add &ldquo;{query.trim()}&rdquo;</span>
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#EEF1F4]">
            {filteredApps.map((app) => {
              const isLimited = !app.protected && limitedAppIds.includes(app.id);
              return (
                <li
                  key={app.id}
                  className="flex min-h-[64px] items-center justify-between gap-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <AppIcon icon={app.icon} color={app.color} bg={app.bg} />
                    <div className="min-w-0">
                      <p className="truncate text-[16px] font-semibold text-[#111318]">
                        {app.name}
                      </p>
                      {app.protected && (
                        <p className="text-[12px] text-[#6B7280]">
                          {app.protectedReason || 'Always allowed'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {app.isCustom && (
                      <button
                        type="button"
                        onClick={() => onRemoveCustom(app.id)}
                        aria-label={`Remove ${app.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isLimited}
                      aria-label={app.protected ? `${app.name} cannot be limited` : `Limit ${app.name}`}
                      disabled={app.protected}
                      onClick={() => onToggle(app.id, !isLimited)}
                      className={`relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full p-1 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111318] ${
                        app.protected
                          ? 'cursor-not-allowed bg-[#E5E7EB] opacity-60'
                          : isLimited
                            ? 'bg-[#0E7C66]'
                            : 'bg-[#CBD2DC]'
                      }`}
                    >
                      <span
                        className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                          isLimited ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-6 text-center text-[13px] text-[#6B7280]">
          Saved on your phone. Auto app locking is Android only.
        </p>
      </div>
    </div>
  );
}
