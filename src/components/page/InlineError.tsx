import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface InlineErrorProps {
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export const InlineError = ({
  message,
  retryLabel = "Try again",
  onRetry,
  className,
}: InlineErrorProps) => {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl border border-destructive/25 bg-destructive/10 p-4 text-destructive",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 mt-0.5 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium">{message}</p>
          {onRetry ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 h-8 rounded-xl border-destructive/30 text-destructive hover:bg-destructive/5"
              onClick={onRetry}
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              {retryLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

