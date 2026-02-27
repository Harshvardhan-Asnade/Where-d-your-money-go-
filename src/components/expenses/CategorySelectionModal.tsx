import { useState } from 'react';
import { X, Search } from 'lucide-react';
import { categories } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface CategorySelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (category: string) => void;
    selectedCategory?: string;
}

export const CategorySelectionModal = ({
    isOpen,
    onClose,
    onSelect,
    selectedCategory
}: CategorySelectionModalProps) => {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredCategories = categories.filter(cat =>
        cat.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelect = (categoryName: string) => {
        onSelect(categoryName);
        setSearchQuery('');
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-foreground/30 z-50 backdrop-blur-[2px]"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 25,
                            mass: 0.8
                        }}
                        className="fixed bottom-0 left-0 right-0 bg-card rounded-t-[28px] z-50 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-md md:rounded-[28px] md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:shadow-2xl max-h-[85vh] overflow-hidden flex flex-col"
                    >
                        {/* Drag Handle */}
                        <div className="w-12 h-1 bg-muted-foreground/20 rounded-full mx-auto mt-4 mb-2 flex-shrink-0" />

                        {/* Header */}
                        <div className="px-4 pb-3 flex items-center justify-between flex-shrink-0">
                            <h3 className="text-xl font-semibold">Select Category</h3>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-muted rounded-full transition-colors"
                                aria-label="Close"
                            >
                                <X className="w-6 h-6 text-foreground" />
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="px-4 pb-4 flex-shrink-0">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search categories..."
                                    className="w-full pl-12 pr-4 py-3.5 bg-muted/50 rounded-2xl outline-none focus:ring-2 focus:ring-primary transition-all text-base"
                                />
                            </div>
                        </div>

                        {/* Categories Grid */}
                        <div className="px-4 pb-6 overflow-y-auto flex-1">
                            <div className="grid grid-cols-4 gap-4">
                                {filteredCategories.map((cat) => (
                                    <motion.button
                                        key={cat.id}
                                        onClick={() => handleSelect(cat.name)}
                                        whileTap={{ scale: 0.95 }}
                                        className={cn(
                                            "flex flex-col items-center gap-2 p-3 rounded-2xl transition-all",
                                            selectedCategory === cat.name
                                                ? "bg-primary/10 ring-2 ring-primary"
                                                : "bg-muted/30 hover:bg-muted/50 active:scale-95"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-12 h-12 rounded-full flex items-center justify-center text-2xl",
                                            selectedCategory === cat.name
                                                ? "bg-primary/20"
                                                : "bg-card"
                                        )}>
                                            {cat.emoji}
                                        </div>
                                        <span className={cn(
                                            "text-xs font-medium text-center leading-tight line-clamp-2",
                                            selectedCategory === cat.name
                                                ? "text-primary"
                                                : "text-foreground/80"
                                        )}>
                                            {cat.name}
                                        </span>
                                    </motion.button>
                                ))}
                            </div>

                            {filteredCategories.length === 0 && (
                                <div className="text-center py-12 text-muted-foreground">
                                    No categories found
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
