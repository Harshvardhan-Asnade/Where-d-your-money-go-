import type { ReactNode } from "react";
import { Loader2, AlertTriangle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PageStateVariant = "loading" | "empty" | "error";

interface PageStateProps {
  variant: PageStateVariant;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
  className?: string;
}

const variantDefaults: Record<PageStateVariant, { icon: ReactNode; iconClass: string }> = {
  loading: {
    icon: <Loader2 className="h-10 w-10 animate-spin" />,
    iconClass: "bg-primary/10 text-primary",
  },
  empty: {
    icon: <Inbox className="h-10 w-10" />,
    iconClass: "bg-muted text-muted-foreground",
  },
  error: {
    icon: <AlertTriangle className="h-10 w-10" />,
    iconClass: "bg-destructive/10 text-destructive",
  },
};

export const PageState = ({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className,
}: PageStateProps) => {
  const visual = variantDefaults[variant];

  return (
    <div className={cn("flex items-center justify-center py-14", className)}>
      <div className="max-w-sm w-full text-center space-y-4">
        <div
          className={cn(
            "mx-auto flex h-20 w-20 items-center justify-center rounded-[2rem]",
            visual.iconClass,
          )}
        >
          {icon ?? visual.icon}
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">{title}</h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actionLabel && onAction ? (
          <Button onClick={onAction} className="rounded-2xl px-6">
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
};

