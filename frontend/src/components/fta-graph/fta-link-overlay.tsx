import { FTA_LABEL_WIDTH } from "@/lib/fta-graph";
import type { FtaLinkCurve } from "@/types/fta-graph";

interface FtaLinkOverlayProps {
  curves: FtaLinkCurve[];
  height: number;
  width: number;
}

function markerEnd(directed: boolean): string | undefined {
  if (directed) {
    return "url(#fta-link-arrow)";
  }
  return undefined;
}

function strokeDash(type: FtaLinkCurve["type"]): string | undefined {
  if (type === "split") {
    return "5 4";
  }
  return undefined;
}

export function FtaLinkOverlay({ curves, height, width }: FtaLinkOverlayProps) {
  if (curves.length === 0 || height <= 0) {
    return null;
  }

  return (
    <svg
      className="pointer-events-none absolute top-0 z-20"
      height={height}
      style={{ left: FTA_LABEL_WIDTH }}
      width={width}
    >
      <title>Merges and splits between stations</title>
      <defs>
        <marker
          id="fta-link-arrow"
          markerHeight="8"
          markerUnits="userSpaceOnUse"
          markerWidth="8"
          orient="auto"
          refX="7"
          refY="4"
        >
          <title>Direction from the source station to the destination</title>
          <path d="M0 0 L8 4 L0 8 Z" fill="context-stroke" />
        </marker>
      </defs>
      {curves.map((curve) => (
        <path
          d={curve.d}
          fill={curve.fill}
          fillOpacity={curve.fillOpacity}
          key={curve.id}
          markerEnd={markerEnd(curve.directed)}
          pointerEvents="none"
          stroke={curve.hot ? "var(--primary)" : "var(--foreground)"}
          strokeDasharray={strokeDash(curve.type)}
          strokeLinecap="round"
          strokeOpacity={curve.opacity}
          strokeWidth={curve.strokeWidth}
        >
          <title>{curve.title}</title>
        </path>
      ))}
    </svg>
  );
}
