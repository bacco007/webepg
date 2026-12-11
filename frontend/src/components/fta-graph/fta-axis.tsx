"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  FTA_AXIS_HEIGHT,
  formatPoint,
  markerX,
  yearTicks,
} from "@/lib/fta-graph";
import type { FtaGraphEvent } from "@/types/fta-graph";

const MAX_EVENT_LANES = 3;
const EVENT_LANE_GAP = 8;

interface PlacedEvent {
  event: FtaGraphEvent;
  lane: number;
  x: number;
}

function eventLabelWidth(label: string): number {
  return Math.min(128, Math.max(52, label.length * 5.2));
}

function markerClass(type: string): string {
  if (type === "Shutdown") {
    return "bg-rose-600";
  }
  if (type === "Technology") {
    return "bg-sky-600";
  }
  if (type === "Aggregation") {
    return "bg-amber-500";
  }
  if (type === "Affiliation") {
    return "bg-violet-600";
  }
  if (type === "Ownership") {
    return "bg-emerald-600";
  }
  return "bg-muted-foreground";
}

/**
 * Keep event captions that have room, and leave a diamond when the next
 * caption would paint over it. Crowded years stay readable on hover.
 */
function placeEventLabels(
  events: FtaGraphEvent[],
  axisStart: number,
  axisEnd: number,
  pxPerYear: number
): PlacedEvent[] {
  const laneRights: number[] = [];
  const placed: PlacedEvent[] = [];

  for (const event of events) {
    const x = markerX(event.whenDecimal, axisStart, axisEnd, pxPerYear);
    if (x !== null) {
      const width = eventLabelWidth(event.label);
      const left = x - width / 2;
      const right = left + width;
      let lane = -1;
      for (const [index, edge] of laneRights.entries()) {
        if (left >= edge + EVENT_LANE_GAP) {
          lane = index;
          laneRights[index] = right;
          break;
        }
      }
      if (lane === -1 && laneRights.length < MAX_EVENT_LANES) {
        lane = laneRights.length;
        laneRights.push(right);
      }
      placed.push({ event, lane, x });
    }
  }

  return placed;
}

interface FtaAxisProps {
  axisEnd: number;
  axisStart: number;
  events: FtaGraphEvent[];
  pxPerYear: number;
  todayX: number | null;
  width: number;
}

function tickLabelShift(x: number, width: number): string {
  if (x < 18) {
    return "0";
  }
  if (x > width - 18) {
    return "-100%";
  }
  return "-50%";
}

export function FtaAxis({
  axisEnd,
  axisStart,
  events,
  pxPerYear,
  todayX,
  width,
}: FtaAxisProps) {
  const ticks = yearTicks(axisStart, axisEnd, 5);
  const visibleTicks: number[] = [];
  let lastX = Number.NEGATIVE_INFINITY;
  for (const year of ticks) {
    const x = (year - axisStart) * pxPerYear;
    if (x - lastX >= 40) {
      visibleTicks.push(year);
      lastX = x;
    }
  }

  return (
    <div
      className="relative shrink-0"
      style={{ height: FTA_AXIS_HEIGHT, width }}
    >
      {placeEventLabels(events, axisStart, axisEnd, pxPerYear).map(
        ({ event, lane, x }) => (
          <Tooltip key={event.id}>
            <TooltipTrigger asChild>
              <button
                aria-label={`${event.label}, ${event.type}, ${formatPoint(event.when)}`}
                className="absolute bottom-5 flex w-max max-w-32 -translate-x-1/2 flex-col items-center"
                style={{ left: x }}
                type="button"
              >
                {lane >= 0 ? (
                  <span
                    className="text-foreground max-w-32 truncate text-[10px] leading-tight"
                    style={{ marginBottom: 2 + lane * 13 }}
                  >
                    {event.label}
                  </span>
                ) : (
                  <span className="sr-only">{event.label}</span>
                )}
                <span
                  className={`size-1.5 rotate-45 ${markerClass(event.type)}`}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs flex-col items-start gap-0.5">
              <span className="font-medium">{event.label}</span>
              <span>
                {event.type} · {formatPoint(event.when)}
              </span>
              {event.note ? <span>{event.note}</span> : null}
            </TooltipContent>
          </Tooltip>
        )
      )}
      {visibleTicks.map((year) => {
        const x = (year - axisStart) * pxPerYear;
        return (
          <span
            className="text-muted-foreground absolute bottom-1 text-[10px] tabular-nums"
            key={year}
            style={{
              left: x,
              transform: `translateX(${tickLabelShift(x, width)})`,
            }}
          >
            {year}
          </span>
        );
      })}
      {todayX === null ? null : (
        <span
          className="absolute top-1 -translate-x-1/2 text-[10px] text-rose-600 dark:text-rose-400"
          style={{ left: todayX }}
        >
          Today
        </span>
      )}
      <div className="bg-border absolute right-0 bottom-0 left-0 h-px" />
    </div>
  );
}
