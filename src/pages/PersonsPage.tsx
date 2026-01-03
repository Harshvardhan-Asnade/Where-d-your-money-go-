
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Plus, Users, Trash2, ArrowLeft } from 'lucide-react';
import { AddPersonModal } from '@/components/persons/AddPersonModal';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';

export const PersonsPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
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

    const handleDelete = (id: string, name: string) => {
        if (window.confirm(`Are you sure you want to delete ${name}?`)) {
            deletePersonMutation.mutate(id);
        }
    };

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Header */}
            <div className="bg-card px-4 py-3 flex items-center gap-4 card-shadow sticky top-0 z-10">
                <button
                    className="p-2 rounded-full hover:bg-muted/50 transition-all active:scale-95"
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-xl font-bold">Manage Persons</h1>
            </div>

            <div className="p-4">
                {isLoading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-20 bg-muted/50 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : persons.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium text-foreground">No persons added yet</h3>
                        <p className="text-muted-foreground mt-1">Add people to split expenses or track loans.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {persons.map((person) => (
                            <div
                                key={person.id}
                                className="bg-card p-4 rounded-2xl card-shadow flex items-center justify-between group"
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

                                <button
                                    onClick={() => handleDelete(person.id, person.name)}
                                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* FAB */}
            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center active:scale-90 transition-transform z-20"
            >
                <Plus className="w-6 h-6" />
            </button>

            <AddPersonModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={(name) => createPersonMutation.mutate(name)}
                isLoading={createPersonMutation.isPending}
            />
        </div>
    );
};
