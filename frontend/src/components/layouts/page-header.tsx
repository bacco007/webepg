import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  actions?: ReactNode;
  className?: string;
  sidebarToggle?: ReactNode;
  title: string;
}

export function PageHeader({
  title,
  actions,
  className,
  sidebarToggle,
}: PageHeaderProps) {
  return (
    <div
      className={cn("flex h-14 items-center justify-between px-4", className)}
    >
      <div className="flex items-center gap-2">
        {sidebarToggle}
        <h1 className="text-lg font-bold">{title}</h1>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
