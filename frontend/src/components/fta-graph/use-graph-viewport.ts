"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FTA_LABEL_WIDTH,
  FTA_MAX_PX_PER_YEAR,
  FTA_MIN_PX_PER_YEAR,
} from "@/lib/fta-graph";

function clampPx(value: number): number {
  return Math.min(FTA_MAX_PX_PER_YEAR, Math.max(FTA_MIN_PX_PER_YEAR, value));
}

/**
 * Horizontal scale for the graph. Fit fills the viewport until the user zooms.
 * Ctrl or command + wheel zooms around the cursor.
 */
export function useGraphViewport(axisStart: number, axisEnd: number) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const userZoomed = useRef(false);
  const [pxPerYear, setPxPerYear] = useState(14);
  const pxRef = useRef(pxPerYear);
  pxRef.current = pxPerYear;

  const applyFit = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) {
      return;
    }
    const years = axisEnd - axisStart;
    const available = el.clientWidth - FTA_LABEL_WIDTH;
    if (years <= 0 || available <= 40) {
      return;
    }
    setPxPerYear(clampPx(available / years));
  }, [axisEnd, axisStart]);

  const applyFitRef = useRef(applyFit);
  applyFitRef.current = applyFit;

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) {
      return;
    }
    const observer = new ResizeObserver(() => {
      if (userZoomed.current) {
        return;
      }
      applyFitRef.current();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) {
      return;
    }
    const onWheel = (event: WheelEvent) => {
      if (!(event.ctrlKey || event.metaKey)) {
        return;
      }
      event.preventDefault();
      const { current } = pxRef;
      const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      const next = clampPx(current * factor);
      const rect = el.getBoundingClientRect();
      const cursor =
        event.clientX - rect.left + el.scrollLeft - FTA_LABEL_WIDTH;
      const year = axisStart + cursor / current;
      userZoomed.current = true;
      setPxPerYear(next);
      const nextCursor = (year - axisStart) * next;
      const nextScroll =
        nextCursor - (event.clientX - rect.left - FTA_LABEL_WIDTH);
      requestAnimationFrame(() => {
        el.scrollLeft = Math.max(0, nextScroll);
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [axisStart]);

  const fit = useCallback(() => {
    userZoomed.current = false;
    applyFit();
  }, [applyFit]);

  const zoomBy = useCallback(
    (factor: number) => {
      const el = scrollerRef.current;
      const { current } = pxRef;
      const next = clampPx(current * factor);
      userZoomed.current = true;
      if (!el) {
        setPxPerYear(next);
        return;
      }
      const center = el.scrollLeft + (el.clientWidth - FTA_LABEL_WIDTH) / 2;
      const year = axisStart + center / current;
      setPxPerYear(next);
      requestAnimationFrame(() => {
        const nextCenter = (year - axisStart) * next;
        el.scrollLeft = Math.max(
          0,
          nextCenter - (el.clientWidth - FTA_LABEL_WIDTH) / 2
        );
      });
    },
    [axisStart]
  );

  const scrollToYear = useCallback(
    (year: number) => {
      const el = scrollerRef.current;
      if (!el) {
        return;
      }
      el.scrollLeft = Math.max(0, (year - axisStart) * pxRef.current - 24);
    },
    [axisStart]
  );

  return { fit, pxPerYear, scrollerRef, scrollToYear, zoomBy };
}
