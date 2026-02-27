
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
        const fetchUsername = async (userId: string) => {
            try {
                const { data, error } = await supabase.from('profiles').select('username').eq('id', userId).single();
                if (!error && data) {
                    setUsername(data.username);
                }
            } catch (err) {
                console.error("Error fetching username:", err);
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
                fetchUsername(session.user.id);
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
                fetchUsername(session.user.id);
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
