import { polarToCartesian } from '@/core/math/coordinates';
import type { HandpanConfig } from '@/types/handpan';

export interface ZonePosition {
  readonly zoneId: number;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly radiusRatio: number;
}

/** The Ding (centre strike) always carries this zone id in a HandpanConfig. */
export const DING_ZONE_ID = 0;

/**
 * Project every zone of the Handpan onto a circle. The Ding (radiusRatio 0)
 * lands at the centre; peripheral notes are placed at their polar angle and
 * radiusRatio relative to `shellRadius`.
 *
 * Pure: depends only on `core/math`, no React/DOM (Constitution Principle III).
 */
export const layoutHandpanZones = (
  centerX: number,
  centerY: number,
  shellRadius: number,
  config: HandpanConfig
): ZonePosition[] => {
  const centerPos = polarToCartesian(
    centerX,
    centerY,
    shellRadius * config.centerNote.radiusRatio,
    config.centerNote.angle
  );

  const zones: ZonePosition[] = [
    {
      zoneId: config.centerNote.id,
      label: config.centerNote.label,
      x: centerPos.x,
      y: centerPos.y,
      angle: config.centerNote.angle,
      radiusRatio: config.centerNote.radiusRatio,
    },
  ];

  for (const note of config.notes) {
    const pos = polarToCartesian(
      centerX,
      centerY,
      shellRadius * note.radiusRatio,
      note.angle
    );
    zones.push({
      zoneId: note.id,
      label: note.label,
      x: pos.x,
      y: pos.y,
      angle: note.angle,
      radiusRatio: note.radiusRatio,
    });
  }

  return zones;
};
