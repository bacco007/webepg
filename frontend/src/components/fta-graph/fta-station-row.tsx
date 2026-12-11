"use client";

import { useCallback } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  currentSpan,
  FTA_LABEL_WIDTH,
  formatPoint,
  formatSpanRange,
  genreStyle,
  markerX,
  spanAriaLabel,
  spanGeometry,
  stationRowHeight,
} from "@/lib/fta-graph";
import { cn } from "@/lib/utils";
import type {
  FtaGraphEvent,
  FtaSpan,
  FtaStation,
  FtaStationEvent,
  GenreStyle,
  GraphScale,
} from "@/types/fta-graph";

interface FtaStationRowProps {
  axisEnd: number;
  axisStart: number;
  chartWidth: number;
  dimmed: boolean;
  enabledGenres: ReadonlySet<string>;
  events: FtaGraphEvent[];
  linked: boolean;
  onSelect: (stationId: string, spanId: string) => void;
  pxPerYear: number;
  scale: GraphScale;
  selectedSpanId: string | null;
  station: FtaStation;
  ticks: number[];
  todayX: number | null;
}

function stationLabelTitle(station: FtaStation): string {
  if (station.originalMarket && station.originalMarket !== station.market) {
    return `${station.id}, original market ${station.originalMarket}, current market ${station.market}`;
  }
  return `${station.id}, ${station.market}`;
}

function spanIdAt(station: FtaStation, whenDecimal: number): string | null {
  for (const span of station.spans) {
    if (whenDecimal >= span.fromDecimal && whenDecimal < span.toDecimal) {
      return span.id;
    }
  }
  return station.spans.at(-1)?.id ?? null;
}

function spanShadow(style: GenreStyle, selected: boolean): string | undefined {
  const outline = style.outline ? `inset 0 0 0 1.5px ${style.fill}` : undefined;
  if (selected && outline) {
    return `${outline}, inset 0 0 0 3px var(--foreground)`;
  }
  if (selected) {
    return "inset 0 0 0 2px var(--foreground)";
  }
  return outline;
}

function StationEventMark({
  axisEnd,
  axisStart,
  event,
  onSelect,
  pxPerYear,
  station,
}: {
  axisEnd: number;
  axisStart: number;
  event: FtaStationEvent;
  onSelect: (stationId: string, spanId: string) => void;
  pxPerYear: number;
  station: FtaStation;
}) {
  const spanId = spanIdAt(station, event.whenDecimal);
  const handleClick = useCallback(() => {
    if (spanId) {
      onSelect(station.id, spanId);
    }
  }, [onSelect, spanId, station.id]);
  const x = markerX(event.whenDecimal, axisStart, axisEnd, pxPerYear);
  if (x === null) {
    return null;
  }
  const whenLabel = formatPoint(event.when);

  return (
    <>
      <span
        className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-foreground"
        style={{ left: x }}
      />
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            aria-label={`${event.label}, ${whenLabel}`}
            className="absolute z-20 size-2.5 -translate-x-1/2 rotate-45 border border-foreground bg-background"
            data-station-hit=""
            onClick={handleClick}
            style={{ left: x, top: 4 }}
            type="button"
          />
        </TooltipTrigger>
        <TooltipContent className="flex-col items-start gap-0.5">
          <span className="font-medium">{event.label}</span>
          <span>{whenLabel}</span>
          {event.note ? <span>{event.note}</span> : null}
        </TooltipContent>
      </Tooltip>
      <span
        className="pointer-events-none absolute z-20 max-w-44 truncate rounded-sm bg-background/90 px-1 py-0.5 text-[10px] text-foreground leading-none"
        style={{ left: x + 8, top: 3 }}
      >
        {event.label}
      </span>
    </>
  );
}

function TrackGuides({
  axisEnd,
  axisStart,
  events,
  pxPerYear,
  ticks,
  todayX,
}: {
  axisEnd: number;
  axisStart: number;
  events: FtaGraphEvent[];
  pxPerYear: number;
  ticks: number[];
  todayX: number | null;
}) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {ticks.map((year) => (
        <div
          className={cn(
            "absolute inset-y-0 w-px",
            year % 10 === 0 ? "bg-border" : "bg-border/40"
          )}
          key={year}
          style={{ left: (year - axisStart) * pxPerYear }}
        />
      ))}
      {events.map((event) => {
        const x = markerX(event.whenDecimal, axisStart, axisEnd, pxPerYear);
        if (x === null) {
          return null;
        }
        return (
          <div
            className="absolute inset-y-0 border-border border-l border-dashed"
            key={event.id}
            style={{ left: x }}
          />
        );
      })}
      {todayX === null ? null : (
        <div
          className="absolute inset-y-0 w-px bg-rose-600"
          style={{ left: todayX }}
        />
      )}
    </div>
  );
}

function SpanBar({
  axisEnd,
  axisStart,
  onSelect,
  pxPerYear,
  scale,
  selected,
  span,
  stationId,
}: {
  axisEnd: number;
  axisStart: number;
  onSelect: (stationId: string, spanId: string) => void;
  pxPerYear: number;
  scale: GraphScale;
  selected: boolean;
  span: FtaSpan;
  stationId: string;
}) {
  const handleClick = useCallback(() => {
    onSelect(stationId, span.id);
  }, [onSelect, span.id, stationId]);
  const geometry = spanGeometry(span, axisStart, axisEnd, pxPerYear);
  if (!geometry) {
    return null;
  }
  const style = genreStyle(span.genre);
  const top = scale.rowPad + span.lane * (scale.barHeight + scale.laneGap);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          aria-label={spanAriaLabel(stationId, span)}
          className="absolute flex items-center overflow-hidden rounded-[3px] text-left font-medium hover:brightness-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-1"
          data-station-hit=""
          onClick={handleClick}
          style={{
            backgroundColor: style.outline ? "transparent" : style.fill,
            boxShadow: spanShadow(style, selected),
            color: style.outline ? style.fill : style.ink,
            fontSize: scale.fontSize,
            height: scale.barHeight,
            left: geometry.left,
            top,
            width: geometry.width,
          }}
          type="button"
        >
          {geometry.width >= 56 ? (
            <span className="block truncate px-1.5 leading-none">
              {span.name}
            </span>
          ) : null}
        </button>
      </TooltipTrigger>
      <TooltipContent className="flex-col items-start gap-0.5">
        <span className="font-medium">
          {stationId} · {span.name}
        </span>
        <span>{span.genre}</span>
        <span>{formatSpanRange(span)}</span>
      </TooltipContent>
    </Tooltip>
  );
}

export function FtaStationRow({
  axisEnd,
  axisStart,
  chartWidth,
  dimmed,
  enabledGenres,
  events,
  linked,
  onSelect,
  pxPerYear,
  scale,
  selectedSpanId,
  station,
  ticks,
  todayX,
}: FtaStationRowProps) {
  const height = stationRowHeight(station.laneCount, scale);
  const latest = currentSpan(station);
  const pip = latest ? genreStyle(latest.genre).fill : "#71717a";

  return (
    <div
      className={cn(
        "flex border-border/70 border-b transition-opacity",
        dimmed && "opacity-30"
      )}
      style={{ height }}
    >
      <div
        className={cn(
          "sticky left-0 z-10 flex shrink-0 items-center gap-1.5 border-border border-r px-2",
          linked ? "bg-primary/15" : "bg-background"
        )}
        style={{ width: FTA_LABEL_WIDTH }}
        title={stationLabelTitle(station)}
      >
        <span
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: pip }}
        />
        <span className="min-w-0">
          <span className="block truncate font-medium text-foreground text-xs leading-none">
            {station.id}
          </span>
          <span className="mt-0.5 block truncate text-[10px] text-muted-foreground leading-none">
            {station.originalMarket || station.market}
          </span>
        </span>
      </div>
      <div className="relative" style={{ height, width: chartWidth }}>
        <TrackGuides
          axisEnd={axisEnd}
          axisStart={axisStart}
          events={events}
          pxPerYear={pxPerYear}
          ticks={ticks}
          todayX={todayX}
        />
        {station.spans.map((span) => {
          if (!enabledGenres.has(span.genre)) {
            return null;
          }
          return (
            <SpanBar
              axisEnd={axisEnd}
              axisStart={axisStart}
              key={span.id}
              onSelect={onSelect}
              pxPerYear={pxPerYear}
              scale={scale}
              selected={selectedSpanId === span.id}
              span={span}
              stationId={station.id}
            />
          );
        })}
        {station.events.map((event) => (
          <StationEventMark
            axisEnd={axisEnd}
            axisStart={axisStart}
            event={event}
            key={event.id}
            onSelect={onSelect}
            pxPerYear={pxPerYear}
            station={station}
          />
        ))}
      </div>
    </div>
  );
}
