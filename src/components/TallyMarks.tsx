import React from "react";

interface TallyMarksProps {
  count: number;
  color: string;
  compact?: boolean;
}

/**
 * Palitos de pizarra (tally marks) en SVG en línea:
 * 4 líneas verticales y la 5ta cruzada, en grupos de 5, junto con el total.
 */
export function TallyMarks({
  count,
  color,
  compact = false,
}: TallyMarksProps) {
  const safeCount = Math.max(0, Math.floor(count));
  const fullGroups = Math.floor(safeCount / 5);
  const remainder = safeCount % 5;

  // Para evitar SVGs gigantes si alguien acumula muchísimos registros en "Total",
  // mostramos hasta 6 grupos completos (30 palitos) y un indicador "+N" junto al total.
  const maxGroupsToDraw = compact ? 3 : 6;
  const drawnFullGroups = Math.min(fullGroups, maxGroupsToDraw);
  const hasOverflow = fullGroups > maxGroupsToDraw;
  const drawnRemainder = hasOverflow ? 0 : remainder;

  const totalGroups = drawnFullGroups + (drawnRemainder > 0 ? 1 : 0);
  const strokeWidth = compact ? 1.8 : 2.1;
  const height = compact ? 18 : 24;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {safeCount === 0 ? (
        <span className="text-xs text-[#9A8D82]">Sin registros</span>
      ) : (
        <div
          className="flex flex-wrap items-center gap-x-2.5 gap-y-1"
          aria-hidden="true"
        >
          {Array.from({ length: totalGroups }).map((_, groupIdx) => {
            const isFull = groupIdx < drawnFullGroups;
            const sticks = isFull ? 5 : drawnRemainder;
            return (
              <svg
                key={groupIdx}
                width={compact ? 24 : 30}
                height={height}
                viewBox="0 0 30 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {sticks >= 1 && (
                  <line
                    x1="5"
                    y1="3"
                    x2="4.5"
                    y2="21"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                )}
                {sticks >= 2 && (
                  <line
                    x1="11.5"
                    y1="3"
                    x2="11"
                    y2="21"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                )}
                {sticks >= 3 && (
                  <line
                    x1="18"
                    y1="3"
                    x2="17.5"
                    y2="21"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                )}
                {sticks >= 4 && (
                  <line
                    x1="24.5"
                    y1="3"
                    x2="24"
                    y2="21"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                )}
                {sticks >= 5 && (
                  <line
                    x1="2"
                    y1="18.5"
                    x2="28"
                    y2="5.5"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                )}
              </svg>
            );
          })}
          {hasOverflow && (
            <span className="text-xs font-medium text-[#7A6F67]">…</span>
          )}
        </div>
      )}

      <span
        className={`inline-flex items-center justify-center rounded-full font-semibold tabular-nums ${
          compact ? "px-2 py-0.5 text-xs" : "px-2.5 py-0.5 text-sm"
        }`}
        style={{
          backgroundColor: `${color}1A`,
          color,
        }}
        aria-label={`${safeCount} ${safeCount === 1 ? "vez" : "veces"}`}
      >
        {safeCount}
      </span>
    </div>
  );
}
