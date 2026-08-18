import type { ReactNode } from 'react';
import { useScoreStore } from '@/store/useScoreStore';
import { DING_ZONE_ID, layoutHandpanZones } from '@/core/math/handpan-geometry';

const VIEW = 220;
const CX = VIEW / 2;
const CY = VIEW / 2;
const SHELL_RADIUS = 96;
const DING_RADIUS = 34;
const ZONE_RADIUS = 14;
const LABEL_OFFSET = 22;

/**
 * Clickable Handpan diagram (central Ding + peripheral zones at their trig
 * positions). Clicking a zone appends a strike to the active measure using
 * the store's currently selected hand/duration/strike type.
 */
export const HandpanDiagram = (): ReactNode => {
  const addNote = useScoreStore((state) => state.addNote);
  const config = useScoreStore((state) => state.score.handpanConfig);
  const zones = layoutHandpanZones(CX, CY, SHELL_RADIUS, config);

  return (
    <section className="px-4 pb-6" aria-label="Diagrama de Handpan">
      <svg
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        role="img"
        aria-label={`Diagrama de ${config.name}`}
        className="mx-auto block w-44 h-auto max-w-full"
      >
        <circle
          cx={CX}
          cy={CY}
          r={SHELL_RADIUS}
          className="stroke-gray-400 fill-none"
          strokeWidth={2}
        />
        {zones.map((zone) => {
          const isDing = zone.zoneId === DING_ZONE_ID;
          const radius = isDing ? DING_RADIUS : ZONE_RADIUS;
          const ring = isDing
            ? 'stroke-gray-300 stroke-dashed fill-gray-100'
            : 'stroke-gray-700 fill-gray-200';
          return (
            <g key={zone.zoneId} onClick={() => addNote(zone.zoneId)} className="cursor-pointer">
              <circle cx={zone.x} cy={zone.y} r={radius} className={ring} />
              <text
                x={zone.x}
                y={zone.y + radius + LABEL_OFFSET}
                className="fill-gray-800 text-[11px]"
                textAnchor="middle"
              >
                {zone.label}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
};
