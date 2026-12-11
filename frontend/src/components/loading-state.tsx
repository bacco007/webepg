import type React from "react";
import LoadingSpinner from "./loading-spinner";

interface LoadingStateProps {
  children?: React.ReactNode;
  className?: string;
  fullscreen?: boolean;
  size?: number;
  text?: string;
}

const LoadingState: React.FC<LoadingStateProps> = ({
  text = "Loading...",
  size = 48,
  className = "",
  children,
  fullscreen = true,
}) => (
  <div
    aria-live="polite"
    className={
      fullscreen
        ? `bg-background/80 fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-xs ${className}`
        : `flex h-full w-full flex-col items-center justify-center ${className}`
    }
  >
    <LoadingSpinner className="static bg-transparent" size={size} text={text} />
    {children && <div className="mt-4">{children}</div>}
  </div>
);

export default LoadingState;
