import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useScoreStore } from '@/store/useScoreStore';
import { renderScorePage } from '@/core/vexflow/score-adapter';
import { groupMeasuresIntoPages, LINES_PER_PAGE } from '@/core/math/stave-layout';
import { buildTimeline, playbackDurationSeconds } from '@/core/audio/timeline';
import { playScore } from '@/core/audio/playback';
import type { PlaybackController } from '@/core/audio/playback';
import { measureCapacity, measureUsedBeats, summarizeMeasure } from '@/core/math/beats';

const SCORE_CONTAINER_LABEL = 'Pentagrama';

/**
 * Horizontal space consumed by the sheet container's padding (12px × 2) and
 * border (1px × 2). Used to compute the maximum SVG width that fits.
 */
const SHEET_PADDING_X = 24;
/**
 * Vertical space consumed by the sheet container's padding (12px × 2) and
 * border (1px × 2). Used to compute the maximum SVG height that fits.
 */
const SHEET_PADDING_Y = 24;
/** Bottom margin baked into the adapter's page height (`lines * ls + 10`). */
const PAGE_TAIL = 10;
/** A4 aspect ratio: height / width = √2 ≈ 1.414. */
const A4_RATIO = Math.sqrt(2);
/**
 * Proportional rendering scale for VexFlow. 1 = default notehead/stem/font
 * size. Values < 1 shrink everything uniformly to match real sheet music
 * proportions where notes are small relative to the stave spacing.
 */
const RENDER_SCALE = 0.55;

const pageButtonClass =
  'inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Editor view of the score rendered as FIXED-SIZE sheets of paper. Each sheet
 * always shows every stave line it can hold (blank lines included), so filling
 * a sheet never changes its height and never shifts the scroll. The sheet is
 * A4-proportioned (height/width = √2) and scales to fit the available area
 * without requiring vertical scroll. The active sheet follows the last measure
 * as the score grows; the sheet navigator lets the user browse back and forth.
 */
export const HandpanScore = (): React.JSX.Element => {
  const score = useScoreStore((s) => s.score);
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetAreaRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<PlaybackController | null>(null);
  const stopTimerRef = useRef<number | null>(null);
  // Playback state is transient view state (not score document state), so it
  // stays local to this component instead of polluting the store.
  const [isPlaying, setIsPlaying] = useState(false);
  // Height of the sheet area (pixels). Drives the dynamic sizing: the sheet
  // is scaled to fit this height while preserving A4 proportions.
  const [sheetHeight, setSheetHeight] = useState(0);

  const measures = score.measures;
  const lastMeasure = measures.at(-1);

  // ---- pagination (view state; the sheet itself is fixed-size) ----
  const pages = useMemo(() => groupMeasuresIntoPages(measures), [measures]);
  const totalPages = Math.max(pages.length, 1);
  const [activePage, setActivePage] = useState(0);

  // Whenever the score grows into a new sheet or the last measure changes,
  // land on the sheet that contains the newest notes so edits stay visible.
  // On first mount we deliberately stay on the initial page (sheet 1); the
  // jump only happens when the score *changes* afterwards.
  const lastMeasureFingerprint = lastMeasure
    ? `${lastMeasure.id}:${lastMeasure.notes.length}`
    : 'none';
  const prevFingerprintRef = useRef<{ fingerprint: string; pages: number } | null>(
    null
  );
  useEffect(() => {
    const prev = prevFingerprintRef.current;
    const current = { fingerprint: lastMeasureFingerprint, pages: totalPages };
    prevFingerprintRef.current = current;
    if (prev === null) return;
    if (prev.fingerprint !== current.fingerprint || prev.pages !== current.pages) {
      setActivePage(totalPages - 1);
    }
  }, [totalPages, lastMeasureFingerprint]);

  // ---- fit the sheet spacing to the available height ----
  useEffect(() => {
    const area = sheetAreaRef.current;
    if (!area || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const height = entries[0]?.contentRect.height ?? 0;
      if (height > 0) setSheetHeight(height);
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  // ---- rendering (A4-proportional sheet that fits without vertical scroll) ----
  useEffect(() => {
    const container = containerRef.current;
    const area = sheetAreaRef.current;
    if (!container || !area) return;
    const areaWidth = area.clientWidth;
    const areaHeight = sheetHeight > 0 ? sheetHeight : area.clientHeight;
    // Maximum SVG dimensions after subtracting the container's padding + border.
    const maxSvgWidth = areaWidth - SHEET_PADDING_X;
    const maxSvgHeight = areaHeight - SHEET_PADDING_Y;
    // Fit an A4-proportional sheet within both constraints.
    let svgWidth: number;
    let svgHeight: number;
    if (maxSvgWidth * A4_RATIO <= maxSvgHeight) {
      // Width-constrained: height has room to spare.
      svgWidth = maxSvgWidth;
      svgHeight = maxSvgWidth * A4_RATIO;
    } else {
      // Height-constrained: shrink width to preserve A4 ratio.
      svgHeight = maxSvgHeight;
      svgWidth = maxSvgHeight / A4_RATIO;
    }
    const lineSpacing = (svgHeight - PAGE_TAIL) / LINES_PER_PAGE;
    renderScorePage(score, container, activePage, { lineSpacing, width: svgWidth, renderScale: RENDER_SCALE });
  }, [score, activePage, sheetHeight]);

  const summary = useMemo(() => {
    if (!lastMeasure) return null;
    return summarizeMeasure(lastMeasure);
  }, [lastMeasure]);

  const totalDuration = useMemo(
    () => playbackDurationSeconds(buildTimeline(score)),
    [score]
  );

  const goToPage = useCallback(
    (page: number) => {
      setActivePage(Math.min(Math.max(page, 0), totalPages - 1));
    },
    [totalPages]
  );

  // ---- playback ----
  const stopPlayback = useCallback(() => {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    controllerRef.current?.stop();
    controllerRef.current = null;
    setIsPlaying(false);
  }, []);

  const togglePlayback = useCallback(() => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    const controller = playScore(score);
    if (!controller) return;
    controllerRef.current = controller;
    setIsPlaying(true);
    stopTimerRef.current = window.setTimeout(stopPlayback, totalDuration * 1000 + 250);
  }, [isPlaying, score, stopPlayback, totalDuration]);

  useEffect(() => {
    return () => {
      if (stopTimerRef.current !== null) {
        window.clearTimeout(stopTimerRef.current);
      }
      controllerRef.current?.stop();
    };
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col gap-1">
      {/* Compact single-row header: title · stats · play button */}
      <div className="flex items-center justify-between gap-2 px-1 py-1 min-h-0 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm font-semibold text-slate-800 whitespace-nowrap">
            Partitura
          </h2>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <p className="text-xs text-slate-500 truncate">
            {measures.length > 0
              ? `${measures.length} compás${measures.length !== 1 ? 'es' : ''} · ${lastMeasure ? `${measureUsedBeats(lastMeasure).toFixed(1)}/${measureCapacity(lastMeasure.timeSignature).toFixed(0)}` : ''} · ${summary ?? ''}`
              : 'Sin compases'}
          </p>
        </div>
        <button
          type="button"
          onClick={togglePlayback}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? 'Detener reproducción' : 'Reproducir partitura'}
          className={`inline-flex items-center gap-1.5 shrink-0 rounded-md px-3 py-1 text-xs font-medium text-white shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
            isPlaying
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          <span aria-hidden="true">{isPlaying ? '⏹' : '▶'}</span>
          {isPlaying ? 'Detener' : 'Reproducir'}
        </button>
      </div>

      {/* Sheet area: takes all remaining vertical space. The sheet is an
          A4-proportioned 12-line page that scales to fit without scroll. */}
      <div ref={sheetAreaRef} className="min-h-0 flex-1 overflow-hidden flex items-center justify-center">
        <div
          ref={containerRef}
          role="region"
          aria-label={SCORE_CONTAINER_LABEL}
          className="rounded-lg border border-slate-200 bg-white p-3 shadow-md"
        />
      </div>

      {/* Compact page navigation */}
      <nav
        aria-label="Navegación entre hojas"
        className="flex items-center justify-center gap-3 shrink-0 py-0.5"
      >
        <button
          type="button"
          onClick={() => goToPage(activePage - 1)}
          disabled={activePage === 0}
          className={pageButtonClass}
        >
          <span aria-hidden="true">‹</span>
          Anterior
        </button>
        <span aria-live="polite" className="min-w-[6rem] text-center text-xs font-medium text-slate-500">
          {`${activePage + 1} / ${totalPages}`}
        </span>
        <button
          type="button"
          onClick={() => goToPage(activePage + 1)}
          disabled={activePage === totalPages - 1}
          className={pageButtonClass}
        >
          Siguiente
          <span aria-hidden="true">›</span>
        </button>
      </nav>
    </div>
  );
};
