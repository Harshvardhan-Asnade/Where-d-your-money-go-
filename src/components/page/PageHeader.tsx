import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  icon?: ReactNode;
  className?: string;
  sticky?: boolean;
}

export const PageHeader = ({
  title,
  subtitle,
  leading,
  trailing,
  icon,
  className,
  sticky = true,
}: PageHeaderProps) => {
  return (
    <header
      className={cn(
        "app-sticky-header",
        sticky && "sticky top-0 z-30",
        className,
      )}
    >
      <div className="app-page-content lg:max-w-5xl lg:mx-auto">
        <div className="app-header-row">
          <div className="flex items-center gap-3 min-w-0">
            {leading}
            {icon}
            <div className="min-w-0">
              <h1 className="text-xl font-bold truncate">{title}</h1>
              {subtitle ? (
                <p className="text-sm text-muted-foreground truncate">{subtitle}</p>
              ) : null}
            </div>
          </div>
          {trailing ? <div className="shrink-0">{trailing}</div> : null}
        </div>
      </div>
    </header>
  );
};

