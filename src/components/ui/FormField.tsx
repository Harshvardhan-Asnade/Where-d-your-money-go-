import { cn } from '@/lib/utils';
import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

interface FormFieldProps {
    label: string;
    htmlFor?: string;
    error?: string;
    helperText?: ReactNode;
    children: ReactNode;
    required?: boolean;
    className?: string;
}

export const FormField = ({
    label,
    htmlFor,
    error,
    helperText,
    children,
    required,
    className
}: FormFieldProps) => {
    return (
        <div className={cn("flex flex-col gap-1.5 w-full", className)}>
            <div className="flex items-center justify-between pl-1">
                <label
                    htmlFor={htmlFor}
                    className="text-sm font-semibold text-foreground/80 flex items-center gap-1"
                >
                    {label}
                    {required && <span className="text-red-500" aria-hidden="true">*</span>}
                </label>
                {helperText && (
                    <span className="text-xs text-muted-foreground font-normal">
                        {helperText}
                    </span>
                )}
            </div>

            <div className={cn(
                "relative rounded-2xl transition-all duration-200",
                error ? "ring-2 ring-red-500/50" : ""
            )}>
                {children}
            </div>

            <AnimatePresence mode="wait">
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -10, height: 0 }}
                        className="flex items-center gap-1.5 pl-1 text-sm text-red-500"
                    >
                        <AlertCircle className="w-4 h-4" />
                        <span className="font-medium">{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
