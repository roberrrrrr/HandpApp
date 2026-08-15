export interface HandpanNoteZone {
  /** 0 for the Ding (centre), 1..N for peripheral notes. */
  id: number;
  /** Musical label, e.g. "D3", "A3", "Bb3". */
  label: string;
  /** Angle in degrees for the zone's position on the SVG circle (0 = 12 o'clock). */
  angle: number;
  /** Relative distance from the instrument centre: 0 for the Ding, ~0.7 for peripherals. */
  radiusRatio: number;
}

export interface HandpanConfig {
  name: string;
  centerNote: HandpanNoteZone;
  notes: HandpanNoteZone[];
}
