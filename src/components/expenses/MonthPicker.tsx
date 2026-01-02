import { months } from '@/data/mockData';
import { cn } from '@/lib/utils';

interface MonthPickerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMonth: number;
  selectedYear: number;
  onSelect: (month: number, year: number) => void;
}

export const MonthPicker = ({
  isOpen,
  onClose,
  selectedMonth,
  selectedYear,
  onSelect,
}: MonthPickerProps) => {
  if (!isOpen) return null;

  const years = [2025, 2026];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/30 z-50 animate-fade-in"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 bg-card rounded-t-3xl z-50 animate-slide-up max-h-[60vh] overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-lg font-bold text-center">Select Month</h3>
        </div>

        <div className="overflow-y-auto max-h-[50vh] hide-scrollbar">
          {years.map((year) => (
            <div key={year}>
              {months.map((month, index) => {
                const isSelected = selectedMonth === index && selectedYear === year;
                return (
                  <button
                    key={`${year}-${index}`}
                    onClick={() => {
                      onSelect(index, year);
                      onClose();
                    }}
                    className={cn(
                      "w-full py-4 px-6 text-left border-b border-border/50 transition-colors",
                      isSelected
                        ? "text-primary font-semibold"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    {month} {year}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
