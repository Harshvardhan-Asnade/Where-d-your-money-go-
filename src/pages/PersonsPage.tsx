
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Plus, Users, Trash2, ArrowLeft, ChevronRight } from 'lucide-react';
import { AddPersonModal } from '@/components/persons/AddPersonModal';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { motion } from 'framer-motion';

export const PersonsPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { t } = useLanguage();

    const { data: persons = [], isLoading } = useQuery({
        queryKey: ['persons'],
        queryFn: api.getPersons,
    });

    const createPersonMutation = useMutation({
        mutationFn: api.createPerson,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
            toast.success('Person added successfully');
            setIsModalOpen(false);
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to add person');
        },
    });

    const deletePersonMutation = useMutation({
        mutationFn: api.deletePerson,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
            toast.success('Person deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to delete person');
        },
    });

    const handleDelete = (id: string) => {
        if (confirmingDeleteId === id) {
            deletePersonMutation.mutate(id);
            setConfirmingDeleteId(null);
        } else {
            setConfirmingDeleteId(id);
            // Auto-reset after 3 seconds if user doesn't confirm
            setTimeout(() => setConfirmingDeleteId(prev => prev === id ? null : prev), 3000);
        }
    };

    const handleAddPerson = (name: string) => {
        const normalizedName = name.trim().toLowerCase();
        const exists = persons.some((person) => person.name.trim().toLowerCase() === normalizedName);

        if (exists) {
            toast.info('Person already exists');
            setIsModalOpen(false);
            return;
        }

        createPersonMutation.mutate(name.trim());
    };

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Header */}
            <div className="bg-card px-4 py-3 flex items-center gap-4 card-shadow sticky top-0 z-10">
                <button
                    className="p-2 rounded-full hover:bg-muted/50 transition-all active:scale-95"
                    onClick={() => navigate(-1)}
                    aria-label="Go back"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-xl font-bold">Manage Persons</h1>
            </div>

            <div className="p-4">
                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-card p-4 rounded-2xl border border-border/50 flex items-center gap-3 animate-pulse">
                                <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
                                <div className="space-y-2 flex-1">
                                    <div className="h-4 bg-muted rounded w-32" />
                                    <div className="h-3 bg-muted rounded w-24" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : persons.length === 0 ? (
                    <div className="text-center py-16 px-4">
                        <div className="w-20 h-20 mx-auto mb-5 bg-[hsl(var(--primary)/0.1)] rounded-[2rem] flex items-center justify-center -rotate-6 hover:rotate-0 transition-transform duration-300">
                            <Users className="w-10 h-10 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-foreground/90">No persons added yet</h3>
                        <p className="text-muted-foreground mb-8 max-w-[260px] mx-auto text-sm leading-relaxed">
                            Add people you frequently split expenses with or track shared costs.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {persons.map((person) => (
                            <motion.div
                                key={person.id}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.04 * persons.indexOf(person), type: 'spring', stiffness: 280, damping: 22 }}
                                className="bg-card interactive-card p-4 rounded-2xl border border-border/50 hover:border-primary/20 transition-all hover:shadow-md flex items-center justify-between group cursor-pointer"
                                onClick={() => navigate(`/persons/${encodeURIComponent(person.name)}`)}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                        {person.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">{person.name}</h3>
                                        <p className="text-xs text-muted-foreground">Added {new Date(person.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1">
                                    <motion.button
                                        onClick={(e) => { e.stopPropagation(); handleDelete(person.id); }}
                                        className={`p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 text-xs font-semibold px-3 flex items-center gap-1 ${confirmingDeleteId === person.id
                                                ? 'bg-destructive text-destructive-foreground opacity-100'
                                                : 'text-muted-foreground hover:text-destructive hover:bg-destructive/10'
                                            }`}
                                        aria-label={confirmingDeleteId === person.id ? 'Confirm delete' : `Delete ${person.name}`}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        {confirmingDeleteId === person.id && <span>Confirm?</span>}
                                    </motion.button>
                                    <ChevronRight className="w-5 h-5 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* FAB */}
            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-24 right-6 w-14 h-14 bg-[#88E2C8] text-[#0D3E36] rounded-[24px] shadow-lg flex items-center justify-center active:scale-95 transition-transform z-20 md:left-auto md:right-auto md:ml-[14rem]"
                aria-label="Add new person"
            >
                <Plus className="w-6 h-6" strokeWidth={2.5} />
            </button>

            <AddPersonModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={handleAddPerson}
                isLoading={createPersonMutation.isPending}
            />
        </div>
    );
};
