import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Source {
  group: string;
  id: string;
  location: string;
  logo: {
    light: string;
    dark: string;
  };
  subgroup: string;
  url: string;
}

interface GroupedSources {
  [key: string]: Source[];
}

interface FilterSectionProps {
  children: React.ReactNode;
  count: number;
  isOpen: boolean;
  onToggle: () => void;
  title: string;
}

function FilterSection({
  title,
  children,
  isOpen,
  onToggle,
  count,
}: FilterSectionProps) {
  return (
    <div className="border-b">
      <div
        className="hover:bg-muted/10 flex w-full cursor-pointer items-center justify-between px-4 py-3"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-xs">{count}</span>
          {isOpen ? (
            <ChevronUp className="text-muted-foreground size-4" />
          ) : (
            <ChevronDown className="text-muted-foreground size-4" />
          )}
        </div>
      </div>
      {isOpen && (
        <div className="px-4 pb-3">
          <div className="thin-scrollbar max-h-[300px] space-y-1 overflow-y-auto pr-1">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

interface SourceSearchProps {
  onSearchChange: (term: string) => void;
  searchTerm: string;
}

export function SourceSearch({
  searchTerm,
  onSearchChange,
}: SourceSearchProps) {
  const clearSearch = () => {
    onSearchChange("");
  };

  return (
    <div className="relative">
      <Search className="text-muted-foreground absolute top-2.5 left-2 size-4" />
      <Input
        aria-label="Search locations"
        className="pl-8 text-sm"
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search locations..."
        value={searchTerm}
      />
      {searchTerm && (
        <Button
          aria-label="Clear search"
          className="absolute top-1 right-1 h-7 w-7 p-0"
          onClick={clearSearch}
          size="sm"
          variant="ghost"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

interface SourceListProps {
  onSourceSelect: (source: Source) => void;
  onToggleGroup: (group: string) => void;
  openGroups: { [key: string]: boolean };
  selectedSource: string;
  sources: Source[];
}

export function SourceList({
  sources,
  selectedSource,
  onSourceSelect,
  openGroups,
  onToggleGroup,
}: SourceListProps) {
  // Group sources by subgroup
  const groupedSources = sources.reduce((acc, source) => {
    if (!acc[source.subgroup]) {
      acc[source.subgroup] = [];
    }
    acc[source.subgroup].push(source);
    return acc;
  }, {} as GroupedSources);

  return (
    <div className="flex-1 overflow-y-auto">
      {Object.entries(groupedSources).map(([subgroup, sourcesInGroup]) => (
        <FilterSection
          count={sourcesInGroup.length}
          isOpen={openGroups[subgroup] ?? false}
          key={subgroup}
          onToggle={() => onToggleGroup(subgroup)}
          title={subgroup.replace("FTA - ", "")}
        >
          {sourcesInGroup.map((source) => (
            <Button
              className="mb-1 w-full justify-start px-2 py-1.5 text-sm"
              key={source.id}
              onClick={() => onSourceSelect(source)}
              variant={selectedSource === source.id ? "secondary" : "ghost"}
            >
              <span className="truncate text-left whitespace-normal">
                {source.location}
              </span>
            </Button>
          ))}
        </FilterSection>
      ))}
    </div>
  );
}

interface SourceSelectorProps {
  onSearchChange: (term: string) => void;
  onSourceSelect: (source: Source) => void;
  onToggleGroup: (group: string) => void;
  openGroups: { [key: string]: boolean };
  searchTerm: string;
  selectedSource: string;
  sources: Source[];
}

export function SourceSelector({
  sources,
  selectedSource,
  onSourceSelect,
  searchTerm,
  onSearchChange,
  openGroups,
  onToggleGroup,
}: SourceSelectorProps) {
  return (
    <>
      <SourceSearch onSearchChange={onSearchChange} searchTerm={searchTerm} />
      <SourceList
        onSourceSelect={onSourceSelect}
        onToggleGroup={onToggleGroup}
        openGroups={openGroups}
        selectedSource={selectedSource}
        sources={sources}
      />
      <div className="text-muted-foreground text-center text-xs">
        {sources.length} locations available
      </div>
    </>
  );
}
