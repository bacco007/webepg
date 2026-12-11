"use client";
import {
  Menu,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  Search,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface SidebarLayoutProps {
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  sidebar: ReactNode;
  sidebarClassName?: string;
  title: string;
}

export function SidebarLayout({
  children,
  sidebar,
  title,
  className,
  sidebarClassName,
  contentClassName,
  actions,
}: SidebarLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setDesktopSidebarCollapsed(!desktopSidebarCollapsed);
  };

  useEffect(() => {
    const savedState = localStorage.getItem("sidebarCollapsed");
    if (savedState) {
      setDesktopSidebarCollapsed(savedState === "true");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "sidebarCollapsed",
      desktopSidebarCollapsed.toString()
    );
  }, [desktopSidebarCollapsed]);

  return (
    <div
      className={cn(
        "bg-background flex h-screen w-full flex-col overflow-hidden",
        className
      )}
    >
      {/* Header bar with improved styling */}
      <div className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 flex h-12 items-center justify-between border-b px-4 backdrop-blur">
        <div className="flex items-center gap-2">
          {/* Mobile menu with improved trigger */}
          {sidebar && (
            <Sheet onOpenChange={setSidebarOpen} open={sidebarOpen}>
              <SheetTrigger asChild>
                <Button
                  className="hover:bg-muted/50 lg:hidden"
                  size="icon"
                  variant="ghost"
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle sidebar</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                className="bg-background/95 supports-backdrop-filter:bg-background/60 w-64 overflow-visible border-r p-0 backdrop-blur"
                side="left"
              >
                {sidebar}
              </SheetContent>
            </Sheet>
          )}

          {/* Desktop sidebar toggle with tooltip */}
          {sidebar && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    className="hover:bg-muted/50 hidden lg:flex"
                    onClick={toggleSidebar}
                    size="icon"
                    variant="ghost"
                  >
                    {desktopSidebarCollapsed ? (
                      <PanelLeftOpenIcon className="h-5 w-5" />
                    ) : (
                      <PanelLeftCloseIcon className="h-5 w-5" />
                    )}
                    <span className="sr-only">
                      {desktopSidebarCollapsed
                        ? "Expand sidebar"
                        : "Collapse sidebar"}
                    </span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {desktopSidebarCollapsed
                    ? "Expand sidebar"
                    : "Collapse sidebar"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          <span className="text-lg font-medium">{title}</span>
        </div>

        {/* Action buttons with improved spacing */}
        <div className="flex items-center gap-2">{actions}</div>
      </div>

      {/* Main content area with improved transitions */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar with improved transitions */}
        {sidebar && (
          <div
            className={cn(
              "bg-card hidden w-64 shrink-0 overflow-visible border-r transition-all duration-300 ease-in-out lg:block",
              desktopSidebarCollapsed && "lg:w-0 lg:border-r-0 lg:opacity-0",
              sidebarClassName
            )}
          >
            {sidebar}
          </div>
        )}

        {/* Main content with improved scrolling */}
        <div className={cn("flex h-full flex-1 flex-col", contentClassName)}>
          <div className="h-full flex-1 overflow-auto scroll-smooth">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SidebarContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-background/95 supports-[backdrop-filter]:bg-background/60 flex h-full min-h-0 flex-col backdrop-blur",
        className
      )}
    >
      {children}
    </div>
  );
}

export function SidebarHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-background/95 supports-[backdrop-filter]:bg-background/60 border-b p-3 backdrop-blur",
        className
      )}
    >
      {children}
    </div>
  );
}

export function SidebarContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <ScrollArea className={cn("min-h-0 flex-1", className)}>
      <div className="divide-border/40 divide-y">{children}</div>
    </ScrollArea>
  );
}

export function SidebarFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-background/95 supports-[backdrop-filter]:bg-background/60 w-full max-w-full min-w-0 shrink-0 border-t backdrop-blur",
        className
      )}
    >
      <ScrollArea className="max-h-[50vh] min-h-0">
        <div className="p-3">{children}</div>
      </ScrollArea>
    </div>
  );
}

export function SidebarSearch({
  searchValue,
  onValueChange,
  placeholder = "Search...",
  className,
}: {
  searchValue: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative p-2", className)}>
      <Search className="text-muted-foreground absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2" />
      <Input
        className="bg-background/50 supports-[backdrop-filter]:bg-background/30 h-9 pl-9 text-sm backdrop-blur"
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={placeholder}
        value={searchValue}
      />
      {searchValue && (
        <Button
          aria-label="Clear search"
          className="hover:bg-muted/50 absolute top-1/2 right-2 h-7 w-7 -translate-y-1/2 p-0"
          onClick={() => onValueChange("")}
          size="sm"
          variant="ghost"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

export default SidebarLayout;
