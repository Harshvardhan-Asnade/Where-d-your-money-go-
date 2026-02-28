import { useState } from 'react';
import { X, Plus, Trash2, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { categories as defaultCategories } from '@/data/mockData';
import { Category } from '@/types/expense';
import { cn } from '@/lib/utils';

interface CategoryManagementModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const EMOJI_OPTIONS = ['🍽️', '🚗', '🏠', '💼', '🎬', '🛒', '✈️', '💪', '🎓', '💰', '🎁', '⚡', '📱', '👕', '🏥', '🎮'];
const COLOR_OPTIONS = [
    '#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4',
    '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16', '#F43F5E'
];

export const CategoryManagementModal = ({ isOpen, onClose }: CategoryManagementModalProps) => {
    const [isAdding, setIsAdding] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [editingId, setEditingId] = useState<string | null>(null);
    const [newCategory, setNewCategory] = useState({
        name: '',
        emoji: '💰',
        color: '#10B981',
    });

    const queryClient = useQueryClient();

    const { data: customCategories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: api.getCategories,
    });

    const createCategoryMutation = useMutation({
        mutationFn: api.createCategory,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            toast.success('Category created successfully');
            setNewCategory({ name: '', emoji: '💰', color: '#10B981' });
            setIsAdding(false);
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Failed to create category');
        },
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const updateCategoryMutation = useMutation({
        mutationFn: ({ id, updates }: { id: string; updates: Partial<Category> }) =>
            api.updateCategory(id, updates),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            toast.success('Category updated successfully');
            setEditingId(null);
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Failed to update category');
        },
    });

    const deleteCategoryMutation = useMutation({
        mutationFn: api.deleteCategory,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            toast.success('Category deleted successfully');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Failed to delete category');
        },
    });

    const handleCreateCategory = () => {
        if (!newCategory.name.trim()) {
            toast.error('Please enter a category name');
            return;
        }
        createCategoryMutation.mutate(newCategory);
    };

    const handleDeleteCategory = (id: string, name: string) => {
        if (window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
            deleteCategoryMutation.mutate(id);
        }
    };

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const allCategories = [...defaultCategories, ...customCategories];

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center justify-between">
                        <span>Manage Categories</span>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="h-8 w-8"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                    {/* Add New Category Section */}
                    {isAdding ? (
                        <div className="bg-muted/50 rounded-xl p-4 space-y-4">
                            <h3 className="font-semibold text-sm">New Category</h3>

                            <div>
                                <label className="text-xs text-muted-foreground">Category Name</label>
                                <Input
                                    value={newCategory.name}
                                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                                    placeholder="e.g., Subscriptions, Pet Care"
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <label className="text-xs text-muted-foreground">Choose Emoji</label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {EMOJI_OPTIONS.map((emoji) => (
                                        <button
                                            key={emoji}
                                            onClick={() => setNewCategory({ ...newCategory, emoji })}
                                            className={cn(
                                                "w-10 h-10 rounded-lg flex items-center justify-center text-xl border-2 transition-all",
                                                newCategory.emoji === emoji
                                                    ? "border-primary bg-primary/10 scale-110"
                                                    : "border-transparent bg-muted hover:bg-muted/80"
                                            )}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-muted-foreground">Choose Color</label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {COLOR_OPTIONS.map((color) => (
                                        <button
                                            key={color}
                                            onClick={() => setNewCategory({ ...newCategory, color })}
                                            className={cn(
                                                "w-10 h-10 rounded-lg flex items-center justify-center transition-all",
                                                newCategory.color === color && "ring-2 ring-offset-2 ring-primary scale-110"
                                            )}
                                            style={{ backgroundColor: color }}
                                        >
                                            {newCategory.color === color && (
                                                <Check className="w-5 h-5 text-white" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    onClick={handleCreateCategory}
                                    disabled={createCategoryMutation.isPending}
                                    className="flex-1"
                                >
                                    {createCategoryMutation.isPending ? 'Creating...' : 'Create Category'}
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setIsAdding(false);
                                        setNewCategory({ name: '', emoji: '💰', color: '#10B981' });
                                    }}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Button
                            onClick={() => setIsAdding(true)}
                            className="w-full"
                            variant="outline"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add New Category
                        </Button>
                    )}

                    {/* Categories List */}
                    <div className="space-y-2">
                        <h3 className="font-semibold text-sm text-muted-foreground">Default Categories</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {defaultCategories.map((category) => (
                                <div
                                    key={category.id}
                                    className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border"
                                >
                                    <span className="text-2xl">{category.emoji}</span>
                                    <span className="flex-1 font-medium text-sm">{category.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {customCategories.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-sm text-muted-foreground">Custom Categories</h3>
                            <div className="grid grid-cols-1 gap-2">
                                {customCategories.map((category) => (
                                    <div
                                        key={category.id}
                                        className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border hover:border-primary/50 transition-colors"
                                    >
                                        <span className="text-2xl">{category.emoji}</span>
                                        <span className="flex-1 font-medium text-sm">{category.name}</span>
                                        <div
                                            className="w-6 h-6 rounded-full"
                                            style={{ backgroundColor: category.color }}
                                        />
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                            onClick={() => handleDeleteCategory(category.id, category.name)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
