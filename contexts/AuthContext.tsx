import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

type AuthContextType = {
    session: Session | null;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string, user_type: string) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType|null>(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState<Session|null>(null);

  useEffect(() => {
      supabase.auth.getSession().then(({ data: { session: session_res } }) => setSession(session_res));
      // automatically updates the session state whenever some auth state changes
      // this is why we dont need to call `setSession` in the signIn/Up/Out methods
      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session_res) => setSession(session_res));
      return () => authListener.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
  };

  const signUp = async (email: string, password: string, user_type: string) => {
      const { error } = await supabase.auth.signUp({
          email: email,
          password: password,
          options: {
              data: {
                  user_type: user_type
              }
          }
      });
      if (error) throw error;
  }

  const signOut = async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
  }

  return (
    <AuthContext.Provider value={{
        session,
        signIn,
        signUp,
        signOut
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
