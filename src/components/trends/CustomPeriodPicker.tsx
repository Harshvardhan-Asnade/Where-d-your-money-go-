import { CustomPeriod } from '@/types/expense';
import { X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CustomPeriodPickerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPeriod: CustomPeriod;
  onSelect: (period: CustomPeriod) => void;
}

const periods: { value: CustomPeriod; label: string }[] = [
  { value: 'last7days', label: 'Last 7 Days' },
  { value: 'last30days', label: 'Last 30 Days' },
  { value: 'last3months', label: 'Last 3 Months' },
  { value: 'last6months', label: 'Last 6 Months' },
  { value: 'thisyear', label: 'This Year' },
];

export const CustomPeriodPicker = ({
  isOpen,
  onClose,
  selectedPeriod,
  onSelect,
}: CustomPeriodPickerProps) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="app-modal-overlay fixed inset-0 z-50 animate-fade-in"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 bg-card rounded-t-3xl z-50 animate-slide-up">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="text-lg font-bold">Select Time Period</h3>
          <button onClick={onClose} className="p-1">
            <X className="w-6 h-6 text-muted-foreground" />
          </button>
        </div>

        <div className="py-2">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => {
                onSelect(period.value);
                onClose();
              }}
              className={cn(
                "w-full py-4 px-6 text-left border-b border-border/50 flex items-center justify-between",
                selectedPeriod === period.value
                  ? "text-primary bg-primary/5"
                  : "text-foreground"
              )}
            >
              <span className={cn(selectedPeriod === period.value && "font-semibold")}>
                {period.label}
              </span>
              {selectedPeriod === period.value && (
                <Check className="w-5 h-5 text-primary" />
              )}
            </button>
          ))}
        </div>
      </div>
    </>
  );
};
