import { Loader2 } from "lucide-react";
import type React from "react";

import { cn } from "@/lib/utils";

interface LoadingSpinnerProperties {
  className?: string;
  size?: number;
  text?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProperties> = ({
  size = 48,
  className = "",
  text = "Loading...",
}) => (
  <div
    className={cn(
      "bg-background/80 fixed inset-0 flex flex-col items-center justify-center backdrop-blur-xs",
      className
    )}
  >
    <div aria-live="polite" className="flex flex-col items-center space-y-4">
      <Loader2
        aria-hidden="true"
        className="text-primary animate-spin"
        size={size}
      />
      <p className="text-primary text-xl font-semibold">{text}</p>
      <span className="sr-only">Loading, please wait...</span>
    </div>
  </div>
);
export default LoadingSpinner;
