
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Plus, Trash2, ArrowLeft, ChevronRight } from 'lucide-react';
import { AddPersonModal } from '@/components/persons/AddPersonModal';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getErrorMessage } from '@/lib/errors';
import { PageHeader } from '@/components/page/PageHeader';
import { PageState } from '@/components/page/PageState';
import { InlineError } from '@/components/page/InlineError';
import { ConfirmActionDialog } from '@/components/page/ConfirmActionDialog';
import type { Person } from '@/types/expense';

export const PersonsPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [personToDelete, setPersonToDelete] = useState<Person | null>(null);
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const { data: persons = [], isLoading, isError, error, refetch } = useQuery({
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
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, 'Failed to add person'));
        },
    });

    const deletePersonMutation = useMutation({
        mutationFn: api.deletePerson,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
            toast.success('Person deleted successfully');
        },
        onError: (error: unknown) => {
            toast.error(getErrorMessage(error, 'Failed to delete person'));
        },
    });

    const handleDelete = (person: Person) => {
        setPersonToDelete(person);
    };

    const confirmDelete = () => {
        if (!personToDelete) return;
        deletePersonMutation.mutate(personToDelete.id);
        setPersonToDelete(null);
    };

    const handleAddPerson = (name: string) => {
        const normalizedName = name.trim().toLowerCase();
        const exists = persons.some((person) => person.name.trim().toLowerCase() === normalizedName);

        if (exists) {
            toast.error('A person with that name already exists');
            setIsModalOpen(false);
            return;
        }

        createPersonMutation.mutate(name.trim());
    };

    return (
        <div className="app-page-shell app-safe-bottom">
            <PageHeader
                title="Manage Persons"
                subtitle={`${persons.length} contact${persons.length === 1 ? '' : 's'}`}
                leading={(
                    <button
                        className="p-2 rounded-full hover:bg-muted/50 transition-all active:scale-95"
                        onClick={() => navigate(-1)}
                        aria-label="Go back"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                )}
            />

            <div className="app-page-content lg:max-w-4xl lg:mx-auto">
                {isLoading ? (
                    <PageState
                        variant="loading"
                        title="Loading people"
                        description="Fetching your saved contacts."
                    />
                ) : isError ? (
                    <InlineError
                        message={getErrorMessage(error, "Couldn't load persons")}
                        onRetry={() => refetch()}
                    />
                ) : persons.length === 0 ? (
                    <PageState
                        variant="empty"
                        title="No persons added yet"
                        description="Add people you frequently split expenses with or track shared costs."
                        actionLabel="Add person"
                        onAction={() => setIsModalOpen(true)}
                    />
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
                                        onClick={(e) => { e.stopPropagation(); handleDelete(person); }}
                                        className="p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 text-xs font-semibold px-3 flex items-center gap-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                        aria-label={`Delete ${person.name}`}
                                    >
                                        <Trash2 className="w-4 h-4" />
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
                className="fixed right-6 w-14 h-14 bg-[#88E2C8] text-[#0D3E36] rounded-[24px] shadow-lg flex items-center justify-center active:scale-95 transition-transform z-20 md:left-auto md:right-auto md:ml-[14rem]"
                style={{ bottom: 'max(6rem, calc(6rem + env(safe-area-inset-bottom, 0px)))' }}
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

            <ConfirmActionDialog
                open={!!personToDelete}
                onOpenChange={(open) => {
                    if (!open) setPersonToDelete(null);
                }}
                title="Delete person?"
                description={personToDelete ? `${personToDelete.name} will be removed from your saved persons.` : 'This person will be removed.'}
                confirmLabel={deletePersonMutation.isPending ? 'Deleting...' : 'Delete'}
                onConfirm={confirmDelete}
                destructive
            />
        </div>
    );
};
