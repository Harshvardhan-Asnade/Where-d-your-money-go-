import { Mic } from 'lucide-react';

interface FloatingActionButtonProps {
  onClick: () => void;
}

export const FloatingActionButton = ({ onClick }: FloatingActionButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-24 right-4 z-40 w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center fab-shadow active:scale-95 transition-transform"
    >
      <Mic className="w-6 h-6" />
    </button>
  );
};
