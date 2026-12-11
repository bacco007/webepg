import type React from "react";
import type { Density } from "@/types/channel-map";
import type { ViewMode } from "./density-toggle";
import { DensityToggle } from "./density-toggle";
import { LocationSelector } from "./location-selector";

interface MobileControlsProps {
  density: Density;
  isMobile: boolean;
  locations: string[];
  setDensity: (density: Density) => void;
  setViewMode: (viewMode: ViewMode) => void;
  setVisibleLocations: (locations: string[]) => void;
  viewMode: ViewMode;
  visibleLocations: string[];
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  isMobile,
  locations,
  visibleLocations,
  setVisibleLocations,
  density,
  setDensity,
  viewMode,
  setViewMode,
}) => {
  if (!isMobile) {
    return null;
  }
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <LocationSelector
        locations={locations}
        setVisibleLocations={setVisibleLocations}
        visibleLocations={visibleLocations}
      />
      <DensityToggle
        density={density}
        setDensity={() =>
          setDensity(density === "comfortable" ? "compact" : "comfortable")
        }
        setViewMode={setViewMode}
        viewMode={viewMode}
      />
    </div>
  );
};
