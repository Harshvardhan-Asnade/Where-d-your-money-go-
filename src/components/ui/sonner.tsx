/* eslint-disable react-refresh/only-export-components */
import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";
import { CheckCircle2, AlertCircle, Info, XCircle } from "lucide-react";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-primary group-[.toaster]:text-white group-[.toaster]:border-primary/20 group-[.toaster]:shadow-2xl shadow-primary/20 rounded-2xl font-outfit",
          description: "group-[.toast]:text-white/80 text-sm",
          actionButton: "group-[.toast]:bg-secondary group-[.toast]:text-primary font-bold rounded-full",
          cancelButton: "group-[.toast]:bg-white/10 group-[.toast]:text-white/80 rounded-full",
          success: "group-[.toaster]:bg-[#10B981] group-[.toaster]:text-white group-[.toaster]:border-[#10B981]/20",
          error: "group-[.toaster]:bg-red-500 group-[.toaster]:text-white group-[.toaster]:border-red-500/20",
          info: "group-[.toaster]:bg-secondary group-[.toaster]:text-primary group-[.toaster]:border-secondary/20",
        },
      }}
      icons={{
        success: <CheckCircle2 className="w-5 h-5" />,
        info: <Info className="w-5 h-5" />,
        warning: <AlertCircle className="w-5 h-5" />,
        error: <XCircle className="w-5 h-5" />,
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
