import { FTA_LABEL_WIDTH } from "@/lib/fta-graph";
import type { FtaLinkCurve } from "@/types/fta-graph";

interface FtaLinkOverlayProps {
  curves: FtaLinkCurve[];
  height: number;
  width: number;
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
      {curves.map((curve) => (
        <path
          d={curve.d}
          fill={curve.fill}
          fillOpacity={curve.fillOpacity}
          key={curve.id}
          pointerEvents="none"
          stroke={curve.hot ? "var(--primary)" : "var(--foreground)"}
          strokeDasharray={curve.type === "split" ? "5 4" : undefined}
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
