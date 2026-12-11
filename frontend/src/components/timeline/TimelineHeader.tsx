/**
 * Timeline Header Component
 * Renders the timeline axis header with year ticks
 */

import React from "react";
import type { TimelineHeaderProps } from "./types";
import { formatYearMonth, toPx, yearMonthToDecimal } from "./utils";

export const TimelineHeader: React.FC<TimelineHeaderProps> = ({
  axis,
  style,
  labelWidth,
}) => {
  const totalYears = Number(axis.end) - Number(axis.start);
  const trackWidth = totalYears * style.pxPerYear;

  const ticks = React.useMemo(() => {
    const step = axis.tickEvery ?? 1;
    const arr: number[] = [];
    for (let y = Number(axis.start); y <= Number(axis.end); y += step) {
      arr.push(Number(y.toFixed(6)));
    }
    return arr;
  }, [axis.start, axis.end, axis.tickEvery]);

  return (
    <div
      className="bg-background sticky top-0 z-20 flex border-b shadow-sm"
      style={{ willChange: "transform" }}
    >
      <div
        className="bg-background sticky left-0 z-10 flex shrink-0 items-center justify-center border-r text-sm font-semibold"
        style={{
          height: 40,
          width: labelWidth,
          willChange: "transform",
        }}
      >
        <span className="flex items-center gap-2">
          <span>Ch</span>
        </span>
      </div>
      <div className="relative flex-1">
        <div
          className="from-muted/30 relative bg-linear-to-r to-transparent"
          style={{ height: 40, marginLeft: 20, width: toPx(trackWidth + 20) }}
        >
          {ticks.map((year) => {
            // Use the same decimal conversion as events and spans for consistent alignment
            const yearDecimal = yearMonthToDecimal(year);
            const startDecimal = yearMonthToDecimal(axis.start);
            const x = (yearDecimal - startDecimal) * style.pxPerYear + 20;
            return (
              <div
                className="border-border/60 absolute top-0 h-full border-l"
                key={`tick-${year}`}
                style={{ left: toPx(x) }}
              >
                <div className="bg-background text-muted-foreground absolute top-2 -translate-x-1/2 rounded border px-2 py-0.5 text-xs font-medium">
                  {formatYearMonth(year)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
