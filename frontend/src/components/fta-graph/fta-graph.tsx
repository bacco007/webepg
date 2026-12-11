"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FtaChartActions } from "@/components/fta-graph/fta-chart-actions";
import { FtaChartCanvas } from "@/components/fta-graph/fta-chart-canvas";
import { FtaChartSidebar } from "@/components/fta-graph/fta-chart-sidebar";
import { FtaDetailSheet } from "@/components/fta-graph/fta-detail-sheet";
import { useGraphViewport } from "@/components/fta-graph/use-graph-viewport";
import { SidebarLayout } from "@/components/layouts/sidebar-layout";
import {
  currentDecimalYear,
  decadeJumps,
  groupStations,
  isFtaGroupBy,
  linkCurves,
  linkedStationIds,
  linksForStation,
  markerX,
  placeStationRows,
  visibleStations,
  yearTicks,
} from "@/lib/fta-graph";
import type {
  FtaGraphModel,
  FtaGroupBy,
  FtaTextSize,
  GraphScale,
} from "@/types/fta-graph";

const SCALES: Record<FtaTextSize, GraphScale> = {
  lg: { barHeight: 28, fontSize: 13, laneGap: 4, rowPad: 8 },
  md: { barHeight: 22, fontSize: 12, laneGap: 3, rowPad: 7 },
  sm: { barHeight: 18, fontSize: 11, laneGap: 2, rowPad: 8 },
};

interface FtaGraphProps {
  model: FtaGraphModel;
}

function stationCaption(
  visible: number,
  total: number,
  start: number,
  end: number
): string {
  const count =
    visible === total ? `${total} stations` : `${visible} of ${total} stations`;
  return `${start}–${end} · ${count}`;
}

export function FtaGraph({ model }: FtaGraphProps) {
  const { fit, pxPerYear, scrollerRef, scrollToYear, zoomBy } =
    useGraphViewport(model.axisStart, model.axisEnd);
  const [query, setQuery] = useState("");
  const [textSize, setTextSize] = useState<FtaTextSize>("md");
  const [groupBy, setGroupBy] = useState<FtaGroupBy>("coverage");
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [showLinks, setShowLinks] = useState(true);
  const [enabledGenres, setEnabledGenres] = useState<Set<string>>(
    () => new Set(model.genres)
  );
  const [selection, setSelection] = useState<{
    spanId: string;
    stationId: string;
  } | null>(null);

  const stations = useMemo(
    () => visibleStations(model.stations, query, enabledGenres),
    [enabledGenres, model.stations, query]
  );
  const groups = useMemo(
    () => groupStations(stations, groupBy),
    [groupBy, stations]
  );
  const scale = SCALES[textSize];
  const placement = useMemo(
    () => placeStationRows(groups, collapsed, scale),
    [collapsed, groups, scale]
  );
  const chartWidth = Math.max((model.axisEnd - model.axisStart) * pxPerYear, 1);
  const ticks = yearTicks(model.axisStart, model.axisEnd, 5);
  const [todayX, setTodayX] = useState<number | null>(null);
  useEffect(() => {
    setTodayX(
      markerX(currentDecimalYear(), model.axisStart, model.axisEnd, pxPerYear)
    );
  }, [model.axisEnd, model.axisStart, pxPerYear]);

  const selectedStation =
    model.stations.find((station) => station.id === selection?.stationId) ??
    null;
  const selectedLinks = selectedStation
    ? linksForStation(model.links, selectedStation.id)
    : [];
  const curves = useMemo(
    () =>
      showLinks
        ? linkCurves(
            model.links,
            placement.rows,
            model.axisStart,
            model.axisEnd,
            pxPerYear,
            selection?.stationId ?? null
          )
        : [],
    [
      model.axisEnd,
      model.axisStart,
      model.links,
      placement.rows,
      pxPerYear,
      selection?.stationId,
      showLinks,
    ]
  );

  useEffect(() => {
    if (!selection) {
      return;
    }
    const stillVisible = stations.some(
      (station) => station.id === selection.stationId
    );
    if (!stillVisible) {
      setSelection(null);
    }
  }, [selection, stations]);

  const toggleGenre = useCallback((genre: string) => {
    setEnabledGenres((current) => {
      const next = new Set(current);
      if (next.has(genre)) {
        next.delete(genre);
      } else {
        next.add(genre);
      }
      return next;
    });
  }, []);

  const enableAll = useCallback(() => {
    setEnabledGenres(new Set(model.genres));
  }, [model.genres]);

  const selectSpan = useCallback((stationId: string, spanId: string) => {
    setSelection({ spanId, stationId });
  }, []);

  const closeSheet = useCallback(() => {
    setSelection(null);
  }, []);

  const toggleGroup = useCallback((groupId: string) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }, []);

  const handleGroupBy = useCallback((value: string) => {
    if (!isFtaGroupBy(value)) {
      return;
    }
    setGroupBy(value);
    setCollapsed(new Set());
  }, []);

  const highlightedStations = useMemo(
    () =>
      linkedStationIds(
        model.links,
        model.stations,
        selection?.stationId ?? null
      ),
    [model.links, model.stations, selection?.stationId]
  );
  const jumps = useMemo(
    () => decadeJumps(model.axisStart, model.axisEnd),
    [model.axisEnd, model.axisStart]
  );
  const allGenresOn = model.genres.every((genre) => enabledGenres.has(genre));

  return (
    <SidebarLayout
      actions={
        <FtaChartActions onFit={fit} onZoom={zoomBy} pxPerYear={pxPerYear} />
      }
      className="h-full min-h-0"
      contentClassName="overflow-hidden p-0"
      sidebar={
        <FtaChartSidebar
          allGenresOn={allGenresOn}
          caption={stationCaption(
            stations.length,
            model.stations.length,
            model.axisStart,
            model.axisEnd
          )}
          description={model.description}
          enabledGenres={enabledGenres}
          genres={model.genres}
          groupBy={groupBy}
          jumps={jumps}
          onEnableAll={enableAll}
          onGroupBy={handleGroupBy}
          onQueryChange={setQuery}
          onScrollToYear={scrollToYear}
          onShowLinks={setShowLinks}
          onTextSize={setTextSize}
          onToggleGenre={toggleGenre}
          query={query}
          selectedStation={selectedStation}
          showLinks={showLinks}
          textSize={textSize}
        />
      }
      sidebarClassName="w-80"
      title="Australian FTA History Chart"
    >
      <div className="flex h-full min-h-0">
        <div className="min-h-0 min-w-0 flex-1">
          <FtaChartCanvas
            axisEnd={model.axisEnd}
            axisStart={model.axisStart}
            chartWidth={chartWidth}
            collapsed={collapsed}
            curves={curves}
            enabledGenres={enabledGenres}
            events={model.events}
            groups={groups}
            linkedStationIds={highlightedStations}
            onClear={closeSheet}
            onSelect={selectSpan}
            onToggleGroup={toggleGroup}
            overlayHeight={placement.height}
            pxPerYear={pxPerYear}
            scale={scale}
            scrollerRef={scrollerRef}
            selectedSpanId={selection?.spanId ?? null}
            selectedStationId={selection?.stationId ?? null}
            ticks={ticks}
            todayX={todayX}
          />
        </div>
        <FtaDetailSheet
          links={selectedLinks}
          onClose={closeSheet}
          selectedSpanId={selection?.spanId ?? null}
          station={selectedStation}
        />
      </div>
    </SidebarLayout>
  );
}
