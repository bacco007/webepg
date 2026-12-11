"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { FTA_MAX_PX_PER_YEAR, FTA_MIN_PX_PER_YEAR } from "@/lib/fta-graph";

interface FtaChartActionsProps {
  onFit: () => void;
  onZoom: (factor: number) => void;
  pxPerYear: number;
}

export function FtaChartActions({
  onFit,
  onZoom,
  pxPerYear,
}: FtaChartActionsProps) {
  const zoomIn = useCallback(() => {
    onZoom(1.25);
  }, [onZoom]);
  const zoomOut = useCallback(() => {
    onZoom(1 / 1.25);
  }, [onZoom]);

  return (
    <div className="flex items-center gap-1">
      <Button asChild size="sm" variant="outline">
        <Link href="/channellist/history/ausfta">Row view</Link>
      </Button>
      <Button
        aria-label="Zoom out"
        disabled={pxPerYear <= FTA_MIN_PX_PER_YEAR}
        onClick={zoomOut}
        size="icon-sm"
        type="button"
        variant="outline"
      >
        <Minus />
      </Button>
      <Button onClick={onFit} size="sm" type="button" variant="outline">
        Fit
      </Button>
      <Button
        aria-label="Zoom in"
        disabled={pxPerYear >= FTA_MAX_PX_PER_YEAR}
        onClick={zoomIn}
        size="icon-sm"
        type="button"
        variant="outline"
      >
        <Plus />
      </Button>
    </div>
  );
}
