
import { createContext, useContext, useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface AuthContextType {
    user: User | null;
    session: Session | null;
    loading: boolean;
    signOut: () => Promise<void>;
    profilePhoto: string | null;
    displayName: string | null;
    username: string | null;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    loading: true,
    signOut: async () => { },
    profilePhoto: null,
    displayName: null,
    username: null,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
    const [displayName, setDisplayName] = useState<string | null>(null);
    const [username, setUsername] = useState<string | null>(null);

    useEffect(() => {
        // Auto-generate a username from email prefix + UID suffix
        const generateUsername = (email: string, uid: string) => {
            const emailPrefix = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 14);
            const uidSuffix = uid.replace(/-/g, '').slice(0, 5);
            return (emailPrefix || 'user') + '_' + uidSuffix;
        };

        const fetchOrCreateUsername = async (user: { id: string; email?: string }) => {
            try {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('username')
                    .eq('id', user.id)
                    .single();

                if (!error && data?.username) {
                    // Username already exists — just set it
                    setUsername(data.username);
                    return;
                }

                // Username is NULL or missing — generate and save one
                const generated = generateUsername(user.email || '', user.id);
                const { error: updateError } = await supabase
                    .from('profiles')
                    .update({ username: generated })
                    .eq('id', user.id);

                if (!updateError) {
                    setUsername(generated);
                } else {
                    console.error('Failed to save generated username:', updateError);
                }
            } catch (err) {
                console.error('Error in fetchOrCreateUsername:', err);
            }
        };

        // Check active sessions and sets the user
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);

            // Extract Google profile data from user metadata
            if (session?.user) {
                const metadata = session.user.user_metadata;
                setProfilePhoto(metadata?.avatar_url || metadata?.picture || null);
                setDisplayName(metadata?.full_name || metadata?.name || null);
                fetchOrCreateUsername(session.user);
            } else {
                setUsername(null);
            }

            setLoading(false);
        });

        // Listen for changes on auth state (sign in, sign out, etc.)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);

            // Extract Google profile data from user metadata
            if (session?.user) {
                const metadata = session.user.user_metadata;
                setProfilePhoto(metadata?.avatar_url || metadata?.picture || null);
                setDisplayName(metadata?.full_name || metadata?.name || null);
                fetchOrCreateUsername(session.user);
            } else {
                setProfilePhoto(null);
                setDisplayName(null);
                setUsername(null);
            }

            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signOut = async () => {
        await supabase.auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ user, session, loading, signOut, profilePhoto, displayName, username }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
