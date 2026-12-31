import { useState } from 'react';
import { Check, Copy, ExternalLink, MoreVertical, Share, PlusSquare, X } from 'lucide-react';

interface DownloadPageProps {
  deviceOS: 'ios' | 'android' | 'other';
  isInIframe: boolean;
  isInAppBrowser: boolean;
  inAppBrowserName: string | null;
  canPromptInstall: boolean;
  onPromptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  onOpenAppPreview: () => void;
}

/** Bold visual picture step 1: Safari bottom bar with a big arrow pointing to Share. */
function ShareArrowPicture() {
  return (
    <svg
      viewBox="0 0 320 120"
      className="h-auto w-full rounded-xl bg-[#F4F6F8]"
      role="img"
      aria-label="Arrow pointing to the Share button in Safari"
    >
      {/* Big arrow pointing down to Share button */}
      <g>
        <line x1="160" y1="14" x2="160" y2="54" stroke="#0E7C66" strokeWidth="6" strokeLinecap="round" />
        <path
          d="M144 40 L160 56 L176 40"
          fill="none"
          stroke="#0E7C66"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Mock Safari bottom bar */}
      <rect x="16" y="64" width="288" height="44" rx="22" fill="#FFFFFF" stroke="#D4DAE3" strokeWidth="1.5" />

      {/* Back & Forward */}
      <path d="M52 80 L44 86 L52 92" fill="none" stroke="#9CA3AF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M88 80 L96 86 L88 92" fill="none" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Highlighted Share button */}
      <circle cx="160" cy="86" r="18" fill="#ECFDF5" stroke="#0E7C66" strokeWidth="2.5" />
      <rect x="152" y="83" width="16" height="12" rx="2" fill="none" stroke="#0E7C66" strokeWidth="2.2" />
      <line x1="160" y1="74" x2="160" y2="86" stroke="#0E7C66" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M155.5 78.5 L160 74 L164.5 78.5" fill="none" stroke="#0E7C66" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Book & Tabs / three dots */}
      <circle cx="226" cy="86" r="2.2" fill="#6B7280" />
      <circle cx="234" cy="86" r="2.2" fill="#6B7280" />
      <circle cx="242" cy="86" r="2.2" fill="#6B7280" />
      <rect x="266" y="79" width="14" height="14" rx="3" fill="none" stroke="#9CA3AF" strokeWidth="2" />
    </svg>
  );
}

/** Bold visual picture step 2: Share sheet row "Add to Home Screen". */
function AddToHomePicture() {
  return (
    <svg
      viewBox="0 0 320 96"
      className="h-auto w-full rounded-xl bg-[#F4F6F8]"
      role="img"
      aria-label="Tap Add to Home Screen in the Share menu"
    >
      <rect x="16" y="14" width="288" height="22" rx="8" fill="#FFFFFF" opacity="0.7" />
      <rect x="30" y="21" width="96" height="8" rx="4" fill="#D1D5DB" />

      {/* Highlighted Add to Home Screen row */}
      <rect x="16" y="42" width="288" height="40" rx="12" fill="#FFFFFF" stroke="#0E7C66" strokeWidth="2.5" />
      <text x="34" y="67" fill="#111318" fontSize="15" fontWeight="700" fontFamily="Plus Jakarta Sans, system-ui, sans-serif">
        Add to Home Screen
      </text>
      <rect x="264" y="51" width="22" height="22" rx="5" fill="#ECFDF5" stroke="#0E7C66" strokeWidth="2" />
      <line x1="275" y1="56.5" x2="275" y2="67.5" stroke="#0E7C66" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="269.5" y1="62" x2="280.5" y2="62" stroke="#0E7C66" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Bold visual picture step 3: Confirm dialog with "Add" highlighted. */
function ConfirmAddPicture() {
  return (
    <svg
      viewBox="0 0 320 92"
      className="h-auto w-full rounded-xl bg-[#F4F6F8]"
      role="img"
      aria-label="Tap Add in the top right corner"
    >
      <rect x="16" y="14" width="288" height="64" rx="14" fill="#FFFFFF" stroke="#D4DAE3" strokeWidth="1.5" />
      <text x="32" y="46" fill="#6B7280" fontSize="14" fontWeight="500" fontFamily="Plus Jakarta Sans, system-ui, sans-serif">
        Cancel
      </text>
      <text x="160" y="46" textAnchor="middle" fill="#111318" fontSize="15" fontWeight="700" fontFamily="Plus Jakarta Sans, system-ui, sans-serif">
        Add to Home
      </text>

      {/* Highlighted Add button */}
      <rect x="236" y="25" width="56" height="32" rx="10" fill="#0E7C66" />
      <text x="264" y="46" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="Plus Jakarta Sans, system-ui, sans-serif">
        Add
      </text>
      <text x="160" y="66" textAnchor="middle" fill="#6B7280" fontSize="11" fontWeight="500" fontFamily="Plus Jakarta Sans, system-ui, sans-serif">
        RepLock
      </text>
    </svg>
  );
}

export function DownloadPage({
  deviceOS,
  isInIframe,
  isInAppBrowser,
  inAppBrowserName,
  canPromptInstall,
  onPromptInstall,
  onOpenAppPreview,
}: DownloadPageProps) {
  const [showIphoneSteps, setShowIphoneSteps] = useState(false);
  const [showAndroidManual, setShowAndroidManual] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleAndroidClick = async () => {
    if (isInAppBrowser) {
      setShowAndroidManual(true);
      return;
    }
    if (canPromptInstall || window.__deferredInstallPrompt) {
      const result = await onPromptInstall();
      if (result === 'unavailable') {
        setShowAndroidManual(true);
      }
      return;
    }
    // Brief grace window in case beforeinstallprompt finishes firing as the SW activates
    await new Promise((resolve) => window.setTimeout(resolve, 400));
    if (window.__deferredInstallPrompt) {
      const result = await onPromptInstall();
      if (result === 'unavailable') {
        setShowAndroidManual(true);
      }
      return;
    }
    setShowAndroidManual(true);
  };

  const androidClassName = `flex h-16 w-full items-center justify-center rounded-2xl px-6 text-[18px] font-semibold transition-transform duration-150 active:scale-[0.98] ${
    deviceOS === 'android' || (deviceOS === 'other' && canPromptInstall)
      ? 'bg-[#111318] text-white hover:bg-[#1F242E]'
      : 'border border-[#D4DAE3] bg-white text-[#111318] hover:bg-[#F4F6F8]'
  }`;

  const androidButton = isInIframe ? (
    <a
      key="android"
      href={typeof window !== 'undefined' ? window.location.href : '/'}
      target="_blank"
      rel="noopener noreferrer"
      className={androidClassName}
    >
      Get it on Android
    </a>
  ) : (
    <button
      key="android"
      type="button"
      onClick={handleAndroidClick}
      className={androidClassName}
    >
      Get it on Android
    </button>
  );

  const iphoneButton = (
    <button
      key="iphone"
      type="button"
      onClick={() => setShowIphoneSteps(true)}
      className={`flex h-16 w-full items-center justify-center rounded-2xl px-6 text-[18px] font-semibold transition-transform duration-150 active:scale-[0.98] ${
        deviceOS === 'ios' || (deviceOS === 'other' && !canPromptInstall)
          ? 'bg-[#111318] text-white hover:bg-[#1F242E]'
          : 'border border-[#D4DAE3] bg-white text-[#111318] hover:bg-[#F4F6F8]'
      }`}
    >
      Get it on iPhone
    </button>
  );

  // Show the button matching the visitor's phone first
  const orderedButtons =
    deviceOS === 'android' ? [androidButton, iphoneButton] : [iphoneButton, androidButton];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-between bg-white px-6 pb-8 pt-8 pt-safe pb-safe">
      <div>
        <div className="flex items-center gap-2.5">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="RepLock icon" className="h-9 w-9 rounded-xl" />
          <span className="text-[19px] font-bold tracking-tight text-[#111318]">RepLock</span>
        </div>

        {/* In-app browser warning (Instagram, TikTok, Facebook, etc.) */}
        {isInAppBrowser && (
          <div className="mt-6 rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-4">
            <div className="flex items-start gap-3">
              <ExternalLink className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-bold leading-snug text-[#111318]">
                  Open in Safari or Chrome
                </p>
                <p className="mt-1 text-[14px] leading-snug text-[#5A6270]">
                  {inAppBrowserName ? `You opened this inside ${inAppBrowserName}. ` : ''}
                  Tap the menu (<span className="font-semibold text-[#111318]">···</span> or{' '}
                  <span className="font-semibold text-[#111318]">⋮</span>) and choose{' '}
                  <span className="font-semibold text-[#111318]">Open in browser</span> to install.
                </p>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111318] px-3.5 text-[13px] font-semibold text-white hover:bg-[#1F242E]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                      <span>Link copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        <h1 className="mt-8 text-[clamp(2.25rem,8vw,2.75rem)] font-bold leading-[1.08] tracking-tight text-[#111318] [text-wrap:balance]">
          Do push-ups to earn screen time.
        </h1>

        <ol className="mt-7 space-y-3 border-t border-[#E2E6EC] pt-6 text-[19px] font-semibold text-[#111318]">
          <li className="flex items-center gap-3">
            <span className="w-5 text-[15px] font-semibold text-[#0E7C66] tabular-nums">1</span>
            <span>Do push-ups.</span>
          </li>
          <li className="flex items-center gap-3">
            <span className="w-5 text-[15px] font-semibold text-[#0E7C66] tabular-nums">2</span>
            <span>Earn time.</span>
          </li>
          <li className="flex items-center gap-3">
            <span className="w-5 text-[15px] font-semibold text-[#0E7C66] tabular-nums">3</span>
            <span>Use your apps.</span>
          </li>
        </ol>
      </div>

      <div className="mt-10 flex flex-col gap-3">
        {orderedButtons}

        <p className="pt-2 text-center text-[13px] text-[#5A6270]">
          App locking is Android only.
        </p>

        <button
          type="button"
          onClick={onOpenAppPreview}
          className="mt-1 h-11 w-full rounded-xl text-[14px] font-semibold text-[#0E7C66] transition-colors hover:bg-[#ECFDF5]"
        >
          Open web app
        </button>
      </div>

      {/* iPhone Picture Guide Sheet */}
      {showIphoneSteps && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="iphone-steps-title"
          onClick={() => setShowIphoneSteps(false)}
        >
          <div
            className="max-h-[92dvh] w-full max-w-[440px] overflow-y-auto rounded-t-3xl bg-white px-5 pb-8 pt-4 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#D8DDE6] sm:hidden" />

            <div className="flex items-center justify-between">
              <h2 id="iphone-steps-title" className="text-[22px] font-bold text-[#111318]">
                Get it on iPhone
              </h2>
              <button
                type="button"
                onClick={() => setShowIphoneSteps(false)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#5A6270] hover:bg-[#F4F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isInAppBrowser && (
              <div className="mt-3 rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-3.5">
                <p className="text-[15px] font-bold text-[#111318]">
                  First: open this page in Safari or Chrome.
                </p>
                <p className="mt-1 text-[13px] text-[#5A6270]">
                  In-app browsers can&apos;t add apps to your home screen.
                </p>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111318] px-3 text-[13px] font-semibold text-white"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-[#6EE7B7]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedLink ? 'Link copied' : 'Copy link'}</span>
                </button>
              </div>
            )}

            <div className="mt-4 space-y-5">
              <div>
                <p className="mb-2 flex items-center gap-2 text-[16px] font-semibold text-[#111318]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0E7C66] text-[13px] font-bold text-white tabular-nums">
                    1
                  </span>
                  <span>
                    Tap <Share className="inline h-4 w-4 align-text-bottom text-[#0E7C66]" /> Share in Safari
                  </span>
                </p>
                <ShareArrowPicture />
                <p className="mt-1.5 text-[12px] text-[#5A6270]">
                  Can&apos;t see Share? Tap the three dots first.
                </p>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-[16px] font-semibold text-[#111318]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0E7C66] text-[13px] font-bold text-white tabular-nums">
                    2
                  </span>
                  <span>
                    Tap <PlusSquare className="inline h-4 w-4 align-text-bottom text-[#0E7C66]" /> Add to Home Screen
                  </span>
                </p>
                <AddToHomePicture />
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-[16px] font-semibold text-[#111318]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0E7C66] text-[13px] font-bold text-white tabular-nums">
                    3
                  </span>
                  <span>Tap Add</span>
                </p>
                <ConfirmAddPicture />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIphoneSteps(false)}
              className="mt-6 h-14 w-full rounded-2xl bg-[#111318] text-[17px] font-semibold text-white hover:bg-[#1F242E]"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Android Fallback Manual Steps (only when beforeinstallprompt is unavailable) */}
      {showAndroidManual && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="android-steps-title"
          onClick={() => setShowAndroidManual(false)}
        >
          <div
            className="w-full max-w-[440px] rounded-t-3xl bg-white px-6 pb-8 pt-4 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#D8DDE6] sm:hidden" />

            <div className="flex items-center justify-between">
              <h2 id="android-steps-title" className="text-[22px] font-bold text-[#111318]">
                Get it on Android
              </h2>
              <button
                type="button"
                onClick={() => setShowAndroidManual(false)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#5A6270] hover:bg-[#F4F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isInAppBrowser ? (
              <div className="mt-4 space-y-4">
                <p className="text-[16px] leading-snug text-[#111318]">
                  First, open this page in <span className="font-bold">Chrome</span> to install it.
                </p>
                <ol className="space-y-3 text-[15px] text-[#374151]">
                  <li>
                    <span className="font-semibold text-[#111318]">1.</span> Tap the three dots{' '}
                    <MoreVertical className="inline h-4 w-4 align-text-bottom text-[#5A6270]" /> in the corner.
                  </li>
                  <li>
                    <span className="font-semibold text-[#111318]">2.</span> Tap{' '}
                    <span className="font-semibold text-[#111318]">Open in Chrome</span> (or Copy link).
                  </li>
                  <li>
                    <span className="font-semibold text-[#111318]">3.</span> Tap{' '}
                    <span className="font-semibold text-[#111318]">Get it on Android</span> again.
                  </li>
                </ol>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#D4DAE3] text-[15px] font-semibold text-[#111318] hover:bg-[#F4F6F8]"
                >
                  {copiedLink ? <Check className="h-4 w-4 text-[#0E7C66]" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedLink ? 'Link copied' : 'Copy link'}</span>
                </button>
              </div>
            ) : (
              <ol className="mt-4 space-y-3 text-[16px] text-[#111318]">
                <li>
                  <span className="font-bold text-[#0E7C66]">1.</span> Open this page in Chrome.
                </li>
                <li>
                  <span className="font-bold text-[#0E7C66]">2.</span> Tap the menu{' '}
                  <MoreVertical className="inline h-4 w-4 align-text-bottom text-[#5A6270]" /> at the top right.
                </li>
                <li>
                  <span className="font-bold text-[#0E7C66]">3.</span> Tap{' '}
                  <span className="font-semibold">Install app</span> or{' '}
                  <span className="font-semibold">Add to Home screen</span>.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowAndroidManual(false)}
              className="mt-6 h-14 w-full rounded-2xl bg-[#111318] text-[17px] font-semibold text-white hover:bg-[#1F242E]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
