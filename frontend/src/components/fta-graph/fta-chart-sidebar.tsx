"use client";

import { useCallback } from "react";
import {
  SidebarContainer,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarSearch,
} from "@/components/layouts/sidebar-layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FTA_GROUP_MODES, genreStyle } from "@/lib/fta-graph";
import { cn } from "@/lib/utils";
import type { FtaGroupBy, FtaStation, FtaTextSize } from "@/types/fta-graph";

const TEXT_SIZE_LABELS: Record<FtaTextSize, string> = {
  lg: "Large",
  md: "Medium",
  sm: "Small",
};

interface FtaChartSidebarProps {
  allGenresOn: boolean;
  caption: string;
  description: string;
  enabledGenres: ReadonlySet<string>;
  genres: string[];
  groupBy: FtaGroupBy;
  jumps: number[];
  onEnableAll: () => void;
  onGroupBy: (value: string) => void;
  onQueryChange: (query: string) => void;
  onScrollToYear: (year: number) => void;
  onShowLinks: (show: boolean) => void;
  onTextSize: (size: FtaTextSize) => void;
  onToggleGenre: (genre: string) => void;
  query: string;
  selectedStation: FtaStation | null;
  showLinks: boolean;
  textSize: FtaTextSize;
}

function GenreToggle({
  enabled,
  genre,
  onToggle,
}: {
  enabled: boolean;
  genre: string;
  onToggle: (genre: string) => void;
}) {
  const handleClick = useCallback(() => {
    onToggle(genre);
  }, [genre, onToggle]);
  const style = genreStyle(genre);

  return (
    <button
      aria-pressed={enabled}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm",
        enabled ? "bg-muted text-foreground" : "text-muted-foreground"
      )}
      onClick={handleClick}
      type="button"
    >
      <span
        className="size-2.5 shrink-0 rounded-sm"
        style={{
          backgroundColor: style.outline ? "transparent" : style.fill,
          boxShadow: style.outline
            ? `inset 0 0 0 1.5px ${style.fill}`
            : undefined,
        }}
      />
      <span className="truncate">{genre}</span>
    </button>
  );
}

function DecadeButton({
  onJump,
  year,
}: {
  onJump: (year: number) => void;
  year: number;
}) {
  const handleClick = useCallback(() => {
    onJump(year);
  }, [onJump, year]);

  return (
    <Button onClick={handleClick} size="sm" type="button" variant="outline">
      {year}
    </Button>
  );
}

function TextSizeButton({
  current,
  onSelect,
  size,
}: {
  current: FtaTextSize;
  onSelect: (size: FtaTextSize) => void;
  size: FtaTextSize;
}) {
  const handleClick = useCallback(() => {
    onSelect(size);
  }, [onSelect, size]);

  return (
    <Button
      aria-pressed={current === size}
      onClick={handleClick}
      size="sm"
      type="button"
      variant={current === size ? "default" : "outline"}
    >
      {TEXT_SIZE_LABELS[size]}
    </Button>
  );
}

function SelectedStation({ station }: { station: FtaStation }) {
  return (
    <div className="space-y-2">
      <div>
        <p className="text-muted-foreground text-xs">Current market</p>
        <p className="text-sm font-medium">{station.market}</p>
      </div>
      <div>
        <p className="text-muted-foreground text-xs">Original market</p>
        <p className="text-sm font-medium">{station.originalMarket}</p>
      </div>
      <p className="text-sm">
        {`${station.id} · ${station.state} · ${station.coverage}`}
      </p>
      <p className="text-muted-foreground text-sm">{station.affiliation}</p>
    </div>
  );
}

export function FtaChartSidebar({
  allGenresOn,
  caption,
  description,
  enabledGenres,
  genres,
  groupBy,
  jumps,
  onEnableAll,
  onGroupBy,
  onQueryChange,
  onScrollToYear,
  onShowLinks,
  onTextSize,
  onToggleGenre,
  query,
  selectedStation,
  showLinks,
  textSize,
}: FtaChartSidebarProps) {
  const handleLinks = useCallback(
    (checked: boolean | "indeterminate") => {
      onShowLinks(checked === true);
    },
    [onShowLinks]
  );

  return (
    <SidebarContainer>
      <SidebarHeader className="space-y-2">
        <p className="text-muted-foreground text-xs">{caption}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">
          {description}
        </p>
        <SidebarSearch
          className="px-0"
          onValueChange={onQueryChange}
          placeholder="Search callsign, market, network"
          searchValue={query}
        />
      </SidebarHeader>
      <SidebarContent>
        <div className="space-y-3 p-3">
          <div className="space-y-1.5">
            <Label htmlFor="fta-group-by">Group by</Label>
            <Select onValueChange={onGroupBy} value={groupBy}>
              <SelectTrigger className="w-full" id="fta-group-by">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FTA_GROUP_MODES.map((mode) => (
                  <SelectItem key={mode.id} value={mode.id}>
                    {mode.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              checked={showLinks}
              id="fta-show-links"
              onCheckedChange={handleLinks}
            />
            <Label htmlFor="fta-show-links">Show station links</Label>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Jump to decade</legend>
            <div className="flex flex-wrap gap-1">
              {jumps.map((year) => (
                <DecadeButton key={year} onJump={onScrollToYear} year={year} />
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Text size</legend>
            <div className="flex flex-wrap gap-1">
              <TextSizeButton
                current={textSize}
                onSelect={onTextSize}
                size="sm"
              />
              <TextSizeButton
                current={textSize}
                onSelect={onTextSize}
                size="md"
              />
              <TextSizeButton
                current={textSize}
                onSelect={onTextSize}
                size="lg"
              />
            </div>
          </fieldset>
        </div>
        <div className="space-y-1 p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Networks/Affiliations</p>
            <Button
              disabled={allGenresOn}
              onClick={onEnableAll}
              size="sm"
              type="button"
              variant="ghost"
            >
              Show all
            </Button>
          </div>
          {genres.map((genre) => (
            <GenreToggle
              enabled={enabledGenres.has(genre)}
              genre={genre}
              key={genre}
              onToggle={onToggleGenre}
            />
          ))}
        </div>
      </SidebarContent>
      <SidebarFooter>
        {selectedStation ? (
          <SelectedStation station={selectedStation} />
        ) : (
          <p className="text-muted-foreground text-xs leading-relaxed">
            Market is shown beside each callsign. Click a bar for its history.
            Ctrl or ⌘ scroll to zoom.
          </p>
        )}
      </SidebarFooter>
    </SidebarContainer>
  );
}
