"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { useCallback } from "react";
import { FTA_AXIS_HEIGHT, FTA_GROUP_HEADER } from "@/lib/fta-graph";
import { cn } from "@/lib/utils";

interface FtaGroupHeaderProps {
  className?: string;
  collapsed: boolean;
  count: number;
  groupId: string;
  label: string;
  onToggle: (groupId: string) => void;
}

export function FtaGroupHeader({
  className,
  collapsed,
  count,
  groupId,
  label,
  onToggle,
}: FtaGroupHeaderProps) {
  const handleClick = useCallback(() => {
    onToggle(groupId);
  }, [groupId, onToggle]);

  return (
    <button
      aria-expanded={!collapsed}
      className={cn(
        "border-border bg-muted sticky z-[25] flex w-full items-center border-b text-left",
        className
      )}
      onClick={handleClick}
      style={{ height: FTA_GROUP_HEADER, top: FTA_AXIS_HEIGHT }}
      title={label}
      type="button"
    >
      <span className="bg-muted sticky left-0 flex h-full w-max items-center gap-1.5 px-2">
        {collapsed ? (
          <ChevronRight className="text-muted-foreground size-3.5 shrink-0" />
        ) : (
          <ChevronDown className="text-muted-foreground size-3.5 shrink-0" />
        )}
        <span className="text-foreground text-[11px] font-medium tracking-wide whitespace-nowrap uppercase">
          {label}
        </span>
        <span className="text-muted-foreground text-xs">
          {count}
          <span className="sr-only"> stations</span>
        </span>
      </span>
    </button>
  );
}
