import type { HandpanConfig } from '@/types/handpan';

/**
 * Default instrument: a "Kurtd D Kurd 9" tuning.
 * - Ding (id 0) at the centre, angle irrelevant.
 * - 8 peripheral notes arranged around the circle; angles follow the 12 o'clock
 *   convention used by `core/math/coordinates`.
 */
export const KURTD_D_KURD_9: HandpanConfig = {
  name: 'Kurtd D Kurd 9',
  centerNote: { id: 0, label: 'D3', angle: 0, radiusRatio: 0 },
  notes: [
    { id: 1, label: 'A2', angle: 30, radiusRatio: 0.7 },
    { id: 2, label: 'Bb3', angle: 75, radiusRatio: 0.7 },
    { id: 3, label: 'C4', angle: 120, radiusRatio: 0.7 },
    { id: 4, label: 'D4', angle: 170, radiusRatio: 0.7 },
    { id: 5, label: 'Eb4', angle: 210, radiusRatio: 0.7 },
    { id: 6, label: 'F4', angle: 260, radiusRatio: 0.7 },
    { id: 7, label: 'G4', angle: 305, radiusRatio: 0.7 },
    { id: 8, label: 'A4', angle: 350, radiusRatio: 0.7 },
  ],
};

export const defaultHandpanConfig = KURTD_D_KURD_9;
