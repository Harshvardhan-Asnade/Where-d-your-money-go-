import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  children: ReactNode;
  header?: ReactNode;
  className?: string;
  contentClassName?: string;
  withBottomNavPadding?: boolean;
  maxWidthClassName?: string;
}

export const PageShell = ({
  children,
  header,
  className,
  contentClassName,
  withBottomNavPadding = true,
  maxWidthClassName = "lg:max-w-5xl lg:mx-auto",
}: PageShellProps) => {
  return (
    <div
      className={cn(
        "app-page-shell",
        withBottomNavPadding && "app-safe-bottom",
        className,
      )}
    >
      {header}
      <div className={cn("app-page-content", maxWidthClassName, contentClassName)}>
        {children}
      </div>
    </div>
  );
};

