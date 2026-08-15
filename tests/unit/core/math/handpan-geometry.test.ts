import { describe, it, expect } from 'vitest';
import { polarToCartesian } from '@/core/math/coordinates';
import { defaultHandpanConfig } from '@/lib/default-handpan';
import {
  layoutHandpanZones,
  DING_ZONE_ID,
} from '@/core/math/handpan-geometry';

describe('core/math/handpan-geometry', () => {
  it('places the Ding at the centre (radiusRatio 0)', () => {
    const zones = layoutHandpanZones(100, 100, 90, defaultHandpanConfig);
    const ding = zones.find((z) => z.zoneId === DING_ZONE_ID);
    expect(ding).toBeDefined();
    expect(ding?.x).toBe(100);
    expect(ding?.y).toBe(100);
  });

  it('places a peripheral zone at its polar position', () => {
    const zones = layoutHandpanZones(100, 100, 90, defaultHandpanConfig);
    const a2 = zones.find((z) => z.zoneId === 1); // angle 30, radiusRatio 0.7
    expect(a2).toBeDefined();
    const expected = polarToCartesian(100, 100, 90 * 0.7, 30);
    expect(a2?.x).toBeCloseTo(expected.x, 5);
    expect(a2?.y).toBeCloseTo(expected.y, 5);
  });

  it('returns the Ding plus one entry per peripheral note, ids 0..N', () => {
    const zones = layoutHandpanZones(100, 100, 90, defaultHandpanConfig);
    expect(zones.length).toBe(defaultHandpanConfig.notes.length + 1);
    expect(
      zones.map((z) => z.zoneId).sort((a, b) => a - b)
    ).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
