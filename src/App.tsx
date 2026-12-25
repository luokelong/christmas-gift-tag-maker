import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  GiftTagCanvas,
  THEME_OPTIONS,
  parseRecipientLines,
} from './components/GiftTagCanvas';
import { NORDIC_MOTIFS } from './components/NordicMotifs';
import type {
  HostContext,
  HostTier,
  MotifId,
  MotifMode,
  PaperSize,
  TagLayoutId,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface GiftTagFormState extends Record<string, unknown> {
  layout: TagLayoutId;
  motifMode: MotifMode;
  singleMotifId: MotifId;
  greeting: string;
  fromName: string;
  recipientList: string;
  showCutLines: boolean;
  showHolePunch: boolean;
  showToFromLabels: boolean;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'christmas-gift-tag-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const GREETING_PRESETS = [
  'Merry Christmas',
  'Warm Wishes',
  'Happy Holidays',
] as const;

const SAMPLE_RECIPIENTS = [
  'Emma',
  'Liam',
  'Olivia',
  'Noah',
  'Mom & Dad',
  'Grandma Rose',
  'Aunt Clara',
  'Uncle Ben',
].join('\n');

const DEFAULT_FORM_STATE: GiftTagFormState = {
  layout: '12-up',
  motifMode: 'assortment',
  singleMotifId: 'reindeer',
  greeting: '',
  fromName: '',
  recipientList: '',
  showCutLines: true,
  showHolePunch: true,
  showToFromLabels: false,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_MOTIF_IDS = new Set<MotifId>(NORDIC_MOTIFS.map((motif) => motif.id));

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: GiftTagFormState
): GiftTagFormState {
  const layout: TagLayoutId =
    raw.layout === '12-up' || raw.layout === '8-up' ? raw.layout : defaults.layout;
  const motifMode: MotifMode =
    raw.motifMode === 'assortment' || raw.motifMode === 'single'
      ? raw.motifMode
      : defaults.motifMode;
  const singleMotifId: MotifId =
    typeof raw.singleMotifId === 'string' &&
    VALID_MOTIF_IDS.has(raw.singleMotifId as MotifId)
      ? (raw.singleMotifId as MotifId)
      : defaults.singleMotifId;
  const greeting =
    typeof raw.greeting === 'string' ? raw.greeting.slice(0, 28) : defaults.greeting;
  const fromName =
    typeof raw.fromName === 'string' ? raw.fromName.slice(0, 36) : defaults.fromName;
  const recipientList =
    typeof raw.recipientList === 'string'
      ? raw.recipientList.slice(0, 480)
      : defaults.recipientList;
  const showCutLines =
    typeof raw.showCutLines === 'boolean' ? raw.showCutLines : defaults.showCutLines;
  const showHolePunch =
    typeof raw.showHolePunch === 'boolean'
      ? raw.showHolePunch
      : defaults.showHolePunch;
  const showToFromLabels =
    typeof raw.showToFromLabels === 'boolean'
      ? raw.showToFromLabels
      : defaults.showToFromLabels;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    layout,
    motifMode,
    singleMotifId,
    greeting,
    fromName,
    recipientList,
    showCutLines,
    showHolePunch,
    showToFromLabels,
    paperSize,
    themeId,
  };
}

function toSafeFilename(fromName: string, greeting: string): string {
  const source = fromName.trim() || greeting.trim();
  if (!source) {
    return `${TOOL_SLUG}.pdf`;
  }
  const slug = source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return slug ? `christmas-gift-tags-${slug}.pdf` : `${TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    layout,
    motifMode,
    singleMotifId,
    greeting,
    fromName,
    recipientList,
    showCutLines,
    showHolePunch,
    showToFromLabels,
    paperSize,
    themeId,
  } = formState;

  const pageCount = SHEET_PAGE_COUNT;
  const slotCount = layout === '8-up' ? 8 : 12;

  const filledRecipientCount = useMemo(() => {
    return parseRecipientLines(recipientList, slotCount).filter(Boolean).length;
  }, [recipientList, slotCount]);

  const updateFormField = useCallback(
    <K extends keyof GiftTagFormState>(field: K, value: GiftTagFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Tag sheet reset',
      detail: 'Restored 12-tag Nordic assortment, blank writing lines, US Letter, and Ink Saver.',
    });
  }, [setFormState, showToast]);

  const handleLoadSampleNames = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      greeting: prev.greeting || 'Merry Christmas',
      fromName: prev.fromName || 'The Miller Family',
      recipientList: SAMPLE_RECIPIENTS,
      showToFromLabels: true,
    }));
  }, [setFormState]);

  const handleClearNames = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      greeting: '',
      fromName: '',
      recipientList: '',
    }));
  }, [setFormState]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(fromName, greeting);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Tag Layout & Motifs */}
      <section aria-labelledby="section-layout" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-layout" className="text-xs font-semibold text-slate-900">
            1. Tag Layout &amp; Motifs
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Sheet Layout Selector */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Sheet Layout</span>
          <div
            role="group"
            aria-label="Sheet layout"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(
              [
                { id: '12-up', label: '12 Tags (4 × 3)' },
                { id: '8-up', label: '8 Large Tags (4 × 2)' },
              ] as const
            ).map((opt) => {
              const selected = layout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateFormField('layout', opt.id)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    selected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Motif Pattern Selector */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-slate-700 block">Motif Pattern</span>
          <div
            role="group"
            aria-label="Motif pattern"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(
              [
                { id: 'assortment', label: 'Full Assortment' },
                { id: 'single', label: 'Single Motif' },
              ] as const
            ).map((opt) => {
              const selected = motifMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateFormField('motifMode', opt.id)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    selected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {motifMode === 'single' ? (
            <div
              role="radiogroup"
              aria-label="Choose illustration motif"
              className="grid grid-cols-2 gap-1.5 pt-1"
            >
              {NORDIC_MOTIFS.map((motif) => {
                const isPicked = singleMotifId === motif.id;
                return (
                  <button
                    key={motif.id}
                    type="button"
                    role="radio"
                    aria-checked={isPicked}
                    onClick={() => updateFormField('singleMotifId', motif.id)}
                    className={`min-h-[34px] px-2.5 py-1.5 rounded-lg border text-left text-xs font-medium truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      isPicked
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {motif.label}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Cut & Label Detail Toggles */}
        <div className="space-y-1.5 pt-0.5">
          <span className="text-xs font-medium text-slate-700 block">Tag Guides</span>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50">
            {(
              [
                {
                  field: 'showCutLines',
                  label: 'Dashed cut outlines',
                  checked: showCutLines,
                },
                {
                  field: 'showHolePunch',
                  label: 'Hole-punch eyelet rings',
                  checked: showHolePunch,
                },
                {
                  field: 'showToFromLabels',
                  label: 'Show "To / From" labels',
                  checked: showToFromLabels,
                },
              ] as const
            ).map((item) => (
              <label
                key={item.field}
                className="flex items-center justify-between gap-3 px-3 py-2.5 min-h-[40px] cursor-pointer select-none"
              >
                <span className="text-xs font-medium text-slate-700">{item.label}</span>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => updateFormField(item.field, e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Names & Messages */}
      <section aria-labelledby="section-names" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-names" className="text-xs font-semibold text-slate-900">
            2. Names &amp; Messages
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleLoadSampleNames}
              className="font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
            >
              Sample
            </button>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <button
              type="button"
              onClick={handleClearNames}
              className="font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Optional Holiday Greeting */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="tag-greeting" className="text-xs font-medium text-slate-700">
              Holiday Greeting (Optional)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {greeting.length}/28
            </span>
          </div>
          <input
            id="tag-greeting"
            type="text"
            value={greeting}
            maxLength={28}
            onChange={(e) => updateFormField('greeting', e.target.value)}
            placeholder="Leave blank or add e.g. Merry Christmas"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {GREETING_PRESETS.map((phrase) => {
              const active = greeting === phrase;
              return (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => updateFormField('greeting', active ? '' : phrase)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {phrase}
                </button>
              );
            })}
          </div>
        </div>

        {/* Shared From Name */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="tag-from" className="text-xs font-medium text-slate-700">
              Shared &ldquo;From&rdquo; Name
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {fromName.length}/36
            </span>
          </div>
          <input
            id="tag-from"
            type="text"
            value={fromName}
            maxLength={36}
            onChange={(e) => updateFormField('fromName', e.target.value)}
            placeholder="Leave blank to handwrite, or type sender name"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        {/* Batch Recipient List */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="tag-recipients" className="text-xs font-medium text-slate-700">
              Recipient Names (&ldquo;To&rdquo; List)
            </label>
            <span className="text-[11px] text-slate-500 font-mono font-tabular">
              {filledRecipientCount}/{slotCount} filled
            </span>
          </div>
          <textarea
            id="tag-recipients"
            rows={4}
            value={recipientList}
            maxLength={480}
            onChange={(e) => updateFormField('recipientList', e.target.value)}
            placeholder={'One name per line:\nEmma\nLiam\nMom & Dad'}
            className="w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y leading-relaxed"
          />
          <p className="text-[11px] text-slate-500 leading-snug">
            Fills tags in order from left to right. Any remaining tags keep blank lines for handwriting.
          </p>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Cardstock Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb (176–300 gsm) matte cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so every tag proportion, dashed
          cut outline, and 36 pt safe margin prints cleanly without edge clipping.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Trim &amp; Punch Cleanly
          </strong>
          Cut along the chamfered dashed border with scissors or a trimmer, then use a 1/8–3/16 in
          (3–5 mm) punch inside the top eyelet ring for twine or ribbon.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Crisp Vector Artwork
          </strong>
          All 12 Nordic illustrations, writing lines, and names export as pure vector paths so
          fine antlers, snow dots, and flourishes stay razor-sharp at any DPI.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Christmas Gift Tag Maker"
      toolSubtitle="Customize tag layouts, recipient names, messages & styles"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <GiftTagCanvas
          layout={layout}
          motifMode={motifMode}
          singleMotifId={singleMotifId}
          greeting={greeting}
          fromName={fromName}
          recipientList={recipientList}
          showCutLines={showCutLines}
          showHolePunch={showHolePunch}
          showToFromLabels={showToFromLabels}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
