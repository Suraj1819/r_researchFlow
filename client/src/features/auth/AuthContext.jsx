import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { useQueryClient } from '@tanstack/react-query';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const activeUser = useRef(null);
  const generation = useRef(0);
  const pending = useRef(null);
  const cached = useRef(null);

  const ensureProfile = useCallback((user, force = false) => {
    if (!user?.id || activeUser.current !== user.id) return Promise.resolve(null);
    const epoch = generation.current;
    if (pending.current?.epoch === epoch) return pending.current.promise;
    if (!force && cached.current?.epoch === epoch && Date.now() - cached.current.at < 60_000) return Promise.resolve(cached.current.data);
    const current = () => generation.current === epoch && activeUser.current === user.id;
    const promise = (async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (!current()) return null;
      if (error) {
        console.warn('Profile fetch:', error.message);
        return null;
      }
      let result = data;
      if (!result) {
        const meta = user.user_metadata || {};
        const row = {
          id: user.id,
          full_name: meta.full_name || user.email?.split('@')[0] || 'Student',
          role: 'student',
          registration_number: meta.registration_number || null,
          roll_number: meta.roll_number || null,
        };
        // Never overwrite an existing role or profile if creation races a trigger.
        const { error: insertError } = await supabase.from('profiles').upsert(row, { onConflict: 'id', ignoreDuplicates: true });
        if (!current()) return null;
        if (insertError) console.warn('Profile create:', insertError.message);
        const lookup = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
        if (lookup.error) console.warn('Profile lookup:', lookup.error.message);
        result = lookup.data;
      }
      if (!current()) return null;
      if (result) cached.current = { epoch, data: result, at: Date.now() };
      setProfile(result || null);
      return result || null;
    })().finally(() => {
      if (pending.current?.promise === promise) pending.current = null;
    });
    pending.current = { epoch, promise };
    return promise;
  }, []);

  const applySession = useCallback(async (nextSession) => {
    const id = nextSession?.user?.id ?? null;
    if (activeUser.current !== id) {
      generation.current += 1;
      activeUser.current = id;
      // Discard the previous identity's server data and in-flight cached queries.
      // Token refresh for the same user does not invalidate the cache.
      queryClient.clear();
      cached.current = null;
      pending.current = null;
      setProfile(null);
      setLoading(true);
    }
    const epoch = generation.current;
    setSession(nextSession);
    try {
      if (id) await ensureProfile(nextSession.user);
    } catch (error) {
      console.warn('Profile load:', error.message);
    } finally {
      if (generation.current === epoch) setLoading(false);
    }
  }, [ensureProfile, queryClient]);

  useEffect(() => {
    let mounted = true;
    let sequence = 0;
    let timer;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      sequence += 1;
      clearTimeout(timer);
      // Defer Supabase calls until the auth callback has returned.
      timer = setTimeout(() => {
        if (mounted) void applySession(nextSession);
      }, 0);
    });
    const initialSequence = sequence;
    supabase.auth.getSession().then(({ data, error }) => {
      if (mounted && sequence === initialSequence) void applySession(error ? null : data.session);
    }).catch(() => {
      if (mounted && sequence === initialSequence) setLoading(false);
    });
    return () => {
      mounted = false;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [applySession]);

  const signUp = async ({ email, password, metadata = {} }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
        emailRedirectTo: `${window.location.origin}/verify-email`,
      },
    });

    // If session exists immediately, ensure profile row
    if (!error && data?.session) {
      await applySession(data.session);
    }

    return { data, error };
  };

  const signIn = async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (!error && data?.session) {
      await applySession(data.session);
    }
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) await applySession(null);
    return { error };
  };

  const resetPassword = async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { data, error };
  };

  const updatePassword = async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    return { data, error };
  };

  const refreshProfile = async () => {
    if (session?.user) {
      return ensureProfile(session.user, true);
    }
  };

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAuthenticated: !!session?.user,
    role: profile?.role ?? null,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
