import { useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AddPersonModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (name: string) => void;
    isLoading?: boolean;
}

export const AddPersonModal = ({ isOpen, onClose, onAdd, isLoading }: AddPersonModalProps) => {
    const [name, setName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onAdd(name.trim());
            setName('');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card p-6 rounded-3xl shadow-2xl z-50"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">Add Person</h2>
                            <button onClick={onClose} className="p-2 hover:bg-muted rounded-full" aria-label="Close modal">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-muted-foreground ml-1">Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. John Doe"
                                    className="w-full mt-1 p-4 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all"
                                    autoFocus
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={!name.trim() || isLoading}
                                className="w-full bg-primary text-primary-foreground py-4 rounded-2xl font-semibold disabled:opacity-50"
                            >
                                {isLoading ? 'Adding...' : 'Add Person'}
                            </button>
                        </form>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
