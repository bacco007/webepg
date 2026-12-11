"use client";

import type { Ref } from "react";
import { useEffect } from "react";
import { FtaAxis } from "@/components/fta-graph/fta-axis";
import { FtaGroupHeader } from "@/components/fta-graph/fta-group-header";
import { FtaLinkOverlay } from "@/components/fta-graph/fta-link-overlay";
import { FtaStationRow } from "@/components/fta-graph/fta-station-row";
import { FTA_LABEL_WIDTH } from "@/lib/fta-graph";
import type {
  FtaGraphEvent,
  FtaLinkCurve,
  FtaStationGroup,
  GraphScale,
} from "@/types/fta-graph";

function scrollerElement(
  scrollerRef: Ref<HTMLDivElement>
): HTMLDivElement | null {
  if (typeof scrollerRef === "function") {
    return null;
  }
  return scrollerRef.current;
}

interface FtaChartCanvasProps {
  axisEnd: number;
  axisStart: number;
  chartWidth: number;
  collapsed: ReadonlySet<string>;
  curves: FtaLinkCurve[];
  enabledGenres: ReadonlySet<string>;
  events: FtaGraphEvent[];
  groups: FtaStationGroup[];
  linkedStationIds: ReadonlySet<string>;
  onClear: () => void;
  onSelect: (stationId: string, spanId: string) => void;
  onToggleGroup: (groupId: string) => void;
  overlayHeight: number;
  pxPerYear: number;
  scale: GraphScale;
  scrollerRef: Ref<HTMLDivElement>;
  selectedSpanId: string | null;
  selectedStationId: string | null;
  ticks: number[];
  todayX: number | null;
}

function FtaGroupSection({
  axisEnd,
  axisStart,
  chartWidth,
  collapsed,
  enabledGenres,
  events,
  group,
  linkedStationIds,
  onSelect,
  onToggleGroup,
  pxPerYear,
  scale,
  selectedSpanId,
  selectedStationId,
  ticks,
  todayX,
}: {
  axisEnd: number;
  axisStart: number;
  chartWidth: number;
  collapsed: boolean;
  enabledGenres: ReadonlySet<string>;
  events: FtaGraphEvent[];
  group: FtaStationGroup;
  linkedStationIds: ReadonlySet<string>;
  onSelect: (stationId: string, spanId: string) => void;
  onToggleGroup: (groupId: string) => void;
  pxPerYear: number;
  scale: GraphScale;
  selectedSpanId: string | null;
  selectedStationId: string | null;
  ticks: number[];
  todayX: number | null;
}) {
  return (
    <section>
      <FtaGroupHeader
        className={
          selectedStationId !== null &&
          !group.stations.some((station) => linkedStationIds.has(station.id))
            ? "opacity-30"
            : undefined
        }
        collapsed={collapsed}
        count={group.stations.length}
        groupId={group.id}
        label={group.label}
        onToggle={onToggleGroup}
      />
      {collapsed ? null : (
        <ul className="m-0 list-none p-0">
          {group.stations.map((station) => (
            <li key={station.id}>
              <FtaStationRow
                axisEnd={axisEnd}
                axisStart={axisStart}
                chartWidth={chartWidth}
                dimmed={
                  selectedStationId !== null &&
                  !linkedStationIds.has(station.id)
                }
                enabledGenres={enabledGenres}
                events={events}
                linked={linkedStationIds.has(station.id)}
                onSelect={onSelect}
                pxPerYear={pxPerYear}
                scale={scale}
                selectedSpanId={
                  selectedStationId === station.id ? selectedSpanId : null
                }
                station={station}
                ticks={ticks}
                todayX={todayX}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function FtaChartCanvas({
  axisEnd,
  axisStart,
  chartWidth,
  collapsed,
  curves,
  enabledGenres,
  events,
  groups,
  linkedStationIds,
  onClear,
  onSelect,
  onToggleGroup,
  overlayHeight,
  pxPerYear,
  scale,
  scrollerRef,
  selectedSpanId,
  selectedStationId,
  ticks,
  todayX,
}: FtaChartCanvasProps) {
  useEffect(() => {
    const node = scrollerElement(scrollerRef);
    if (!node) {
      return;
    }
    const handleClick = (event: MouseEvent) => {
      const { target } = event;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest("[data-station-hit]")) {
        return;
      }
      onClear();
    };
    node.addEventListener("click", handleClick);
    return () => {
      node.removeEventListener("click", handleClick);
    };
  }, [onClear, scrollerRef]);

  return (
    <section
      aria-label="Australian FTA History Chart"
      className="bg-background text-foreground flex h-full min-h-0 flex-col overflow-hidden"
    >
      <div className="min-h-0 flex-1 overflow-auto" ref={scrollerRef}>
        <div style={{ width: FTA_LABEL_WIDTH + chartWidth }}>
          <div className="border-border bg-background sticky top-0 z-30 flex border-b">
            <div
              className="border-border bg-background sticky left-0 z-40 shrink-0 self-stretch border-r"
              style={{ width: FTA_LABEL_WIDTH }}
            />
            <FtaAxis
              axisEnd={axisEnd}
              axisStart={axisStart}
              events={events}
              pxPerYear={pxPerYear}
              todayX={todayX}
              width={chartWidth}
            />
          </div>
          {groups.length === 0 ? (
            <p className="text-muted-foreground px-3 py-8 text-sm">
              No stations match the search and network filters.
            </p>
          ) : (
            <div className="relative">
              {groups.map((group) => (
                <FtaGroupSection
                  axisEnd={axisEnd}
                  axisStart={axisStart}
                  chartWidth={chartWidth}
                  collapsed={collapsed.has(group.id)}
                  enabledGenres={enabledGenres}
                  events={events}
                  group={group}
                  key={group.id}
                  linkedStationIds={linkedStationIds}
                  onSelect={onSelect}
                  onToggleGroup={onToggleGroup}
                  pxPerYear={pxPerYear}
                  scale={scale}
                  selectedSpanId={selectedSpanId}
                  selectedStationId={selectedStationId}
                  ticks={ticks}
                  todayX={todayX}
                />
              ))}
              <FtaLinkOverlay
                curves={curves}
                height={overlayHeight}
                width={chartWidth}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
