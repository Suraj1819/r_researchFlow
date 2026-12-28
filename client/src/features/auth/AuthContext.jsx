import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { useQueryClient } from '@tanstack/react-query';

const AuthContext = createContext(null);
const FACULTY_ROLES = new Set(['faculty', 'reviewer', 'coordinator', 'admin']);
const normalizeRole = (role) => String(role || '').trim().toLowerCase();
const knownRole = (role) => role === 'student' || FACULTY_ROLES.has(role);
const EMPTY = { session: null, profile: null, loading: false };
const authError = (message, code) => Object.assign(new Error(message), { code });

// Pass portal explicitly from the login form. The URL fallback also supports
// the existing /auth?tab=faculty-login (and legacy staff-login) tabs.
function resolvePortal(portal) {
  if (portal != null) {
    const value = String(portal).trim().toLowerCase();
    if (['faculty', 'staff', 'faculty-login', 'staff-login'].includes(value)) return 'faculty';
    if (['student', 'student-login'].includes(value)) return 'student';
    return null;
  }
  const tab = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('tab')
    : null;
  return ['faculty-login', 'staff-login', 'faculty', 'staff'].includes(tab)
    ? 'faculty'
    : 'student';
}

function portalAllows(portal, role) {
  return portal === 'faculty' ? FACULTY_ROLES.has(role) : portal === 'student' && role === 'student';
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState({ ...EMPTY, loading: true });
  const snapshot = useRef({ ...EMPTY, loading: true });
  const activeUser = useRef(null);
  const generation = useRef(0);
  const pending = useRef(null);
  const cached = useRef(null);
  const authOperation = useRef(false);
  const eventVersion = useRef(0);
  const rejectedUser = useRef(null);

  const publish = useCallback((next) => {
    snapshot.current = next;
    setState(next);
  }, []);

  const resetIdentity = useCallback((id = null, loading = false) => {
    generation.current += 1;
    if (activeUser.current !== id || snapshot.current.session) queryClient.clear();
    activeUser.current = id;
    pending.current = null;
    cached.current = null;
    publish({ ...EMPTY, loading });
  }, [publish, queryClient]);

  // No session or profile is published by this function. It only resolves
  // the database profile for the current identity, with request deduplication.
  const ensureProfile = useCallback((user, { force = false, create = false } = {}) => {
    if (!user?.id || activeUser.current !== user.id) return Promise.resolve(null);
    const epoch = generation.current;
    const current = () => generation.current === epoch && activeUser.current === user.id;
    if (pending.current?.epoch === epoch) return pending.current.promise;
    if (!force && cached.current?.epoch === epoch &&
        Date.now() - cached.current.at < 60_000) {
      return Promise.resolve(cached.current.data);
    }

    const promise = (async () => {
      const { data, error } = await supabase.from('profiles')
        .select('*').eq('id', user.id).maybeSingle();
      if (!current()) return null;
      if (error) throw error;
      let result = data;
      // Only a new student registration can create a missing profile.
      // Never manufacture a student role while authenticating an existing account.
      if (!result && create) {
        const meta = user.user_metadata || {};
        const row = {
          id: user.id,
          full_name: meta.full_name || user.email?.split('@')[0] || 'Student',
          role: 'student',
          registration_number: meta.registration_number || null,
          roll_number: meta.roll_number || null,
        };
        if (meta.branch) row.branch = meta.branch;
        const { error: insertError } = await supabase.from('profiles')
          .upsert(row, { onConflict: 'id', ignoreDuplicates: true });
        if (!current()) return null;
        if (insertError) console.warn('Profile create:', insertError.message);
        const lookup = await supabase.from('profiles').select('*')
          .eq('id', user.id).maybeSingle();
        if (lookup.error) throw lookup.error;
        result = lookup.data;
      }
      if (!current()) return null;
      if (result) cached.current = { epoch, data: result, at: Date.now() };
      return result || null;
    })().finally(() => {
      if (pending.current?.promise === promise) pending.current = null;
    });
    pending.current = { epoch, promise };
    return promise;
  }, []);

  const applySession = useCallback(async (nextSession, version) => {
    const isCurrentEvent = () => !authOperation.current && eventVersion.current === version;
    if (!isCurrentEvent()) return;
    const id = nextSession?.user?.id ?? null;
    if (!id) {
      resetIdentity();
      return;
    }
    if (rejectedUser.current === id) {
      resetIdentity();
      return;
    }

    // A refresh of a verified session must not remount the dashboard or clear
    // the query cache. A new identity must be verified before it is published.
    const existing = snapshot.current;
    if (existing.session?.user?.id === id && existing.profile?.id === id &&
        knownRole(normalizeRole(existing.profile.role))) {
      publish({ session: nextSession, profile: existing.profile, loading: false });
      return;
    }

    if (activeUser.current !== id) resetIdentity(id, true);
    const epoch = generation.current;
    try {
      const profile = await ensureProfile(nextSession.user);
      if (!isCurrentEvent() || generation.current !== epoch) return;
      if (!profile || profile.id !== id || !knownRole(normalizeRole(profile.role))) {
        resetIdentity();
        return;
      }
      publish({ session: nextSession, profile, loading: false });
    } catch (error) {
      if (!isCurrentEvent() || generation.current !== epoch) return;
      console.warn('Profile load:', error.message);
      resetIdentity();
    }
  }, [ensureProfile, publish, resetIdentity]);

  useEffect(() => {
    let mounted = true;
    let timer;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const version = ++eventVersion.current;
      clearTimeout(timer);
      // Supabase emits SIGNED_IN before signInWithPassword finishes. During
      // an explicit login/signup/logout, only that operation may publish auth.
      if (authOperation.current) return;
      timer = setTimeout(() => {
        if (mounted && eventVersion.current === version) {
          void applySession(nextSession, version);
        }
      }, 0);
    });
    const initialVersion = eventVersion.current;
    supabase.auth.getSession().then(({ data, error }) => {
      if (mounted && eventVersion.current === initialVersion && !authOperation.current) {
        void applySession(error ? null : data?.session, initialVersion);
      }
    }).catch(() => {
      if (mounted && eventVersion.current === initialVersion && !authOperation.current) {
        resetIdentity();
      }
    });
    return () => {
      mounted = false;
      eventVersion.current += 1;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [applySession, resetIdentity]);

  const beginOperation = useCallback(() => {
    if (authOperation.current) return false;
    authOperation.current = true;
    eventVersion.current += 1;
    return true;
  }, []);

  const endOperation = useCallback(() => {
    eventVersion.current += 1;
    authOperation.current = false;
  }, []);

  const rejectSession = useCallback(async (id) => {
    rejectedUser.current = id || null;
    resetIdentity();
    // Reject only this browser's session, not every device of that account.
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) console.warn('Rejected login cleanup:', error.message);
    } catch (error) {
      console.warn('Rejected login cleanup:', error.message);
    }
  }, [resetIdentity]);

  const verifyAndPublish = async (nextSession, portal, create = false) => {
    const id = nextSession?.user?.id;
    if (!id) throw authError('Unable to verify your account.', 'ACCOUNT_UNVERIFIED');
    resetIdentity(id, false);
    const epoch = generation.current;
    const result = await ensureProfile(nextSession.user, { force: true, create });
    const role = normalizeRole(result?.role);
    if (!result || result.id !== id || !knownRole(role)) {
      throw authError('Unable to verify your account profile.', 'PROFILE_UNVERIFIED');
    }
    if (!portalAllows(portal, role)) {
      throw authError('Invalid credentials.', 'PORTAL_ROLE_MISMATCH');
    }
    // Check that the SDK still holds the same identity before publishing it.
    const { data, error } = await supabase.auth.getSession();
    if (error || data?.session?.user?.id !== id || generation.current !== epoch) {
      throw authError('Your login session changed. Please try again.', 'SESSION_CHANGED');
    }
    rejectedUser.current = null;
    publish({ session: data.session, profile: result, loading: false });
    return result;
  };

  const signIn = async ({ email, password, portal } = {}) => {
    const selectedPortal = resolvePortal(portal);
    if (!selectedPortal) return { data: null, error: authError('Invalid login portal.', 'INVALID_PORTAL') };
    if (!beginOperation()) return { data: null, error: authError('Authentication is already in progress.', 'AUTH_BUSY') };
    let issuedSession = null;
    try {
      resetIdentity(null, false);
      const { data, error } = await supabase.auth.signInWithPassword({ email: email?.trim(), password });
      if (error) {
        resetIdentity();
        return { data: null, error };
      }
      issuedSession = data?.session;
      const profile = await verifyAndPublish(issuedSession, selectedPortal);
      return { data, error: null, profile, role: normalizeRole(profile.role) };
    } catch (error) {
      if (issuedSession?.user?.id) await rejectSession(issuedSession.user.id);
      else resetIdentity();
      return { data: null, error };
    } finally {
      endOperation();
    }
  };

  const signUp = async ({ email, password, metadata = {} }) => {
    if (!beginOperation()) return { data: null, error: authError('Authentication is already in progress.', 'AUTH_BUSY') };
    let issuedSession = null;
    try {
      resetIdentity(null, false);
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: {
          data: { ...metadata, role: 'student' },
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      });
      if (error) {
        resetIdentity();
        return { data: null, error };
      }
      issuedSession = data?.session;
      if (issuedSession) await verifyAndPublish(issuedSession, 'student', true);
      else resetIdentity();
      return { data, error: null };
    } catch (error) {
      if (issuedSession?.user?.id) await rejectSession(issuedSession.user.id);
      else resetIdentity();
      return { data: null, error };
    } finally {
      endOperation();
    }
  };

  const signOut = async () => {
    if (!beginOperation()) return { error: authError('Authentication is already in progress.', 'AUTH_BUSY') };
    try {
      const { error } = await supabase.auth.signOut();
      if (!error) resetIdentity();
      return { error };
    } catch (error) {
      return { error };
    } finally {
      endOperation();
    }
  };

  const resetPassword = async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { data, error };
  };

  const updatePassword = async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    return { data, error };
  };

  const refreshProfile = async () => {
    const existing = snapshot.current;
    if (!existing.session?.user || authOperation.current) return null;
    const epoch = generation.current;
    try {
      const result = await ensureProfile(existing.session.user, { force: true });
      if (generation.current !== epoch || authOperation.current) return null;
      if (!result || result.id !== existing.session.user.id || !knownRole(normalizeRole(result.role))) {
        resetIdentity();
        return null;
      }
      publish({ ...snapshot.current, profile: result });
      return result;
    } catch (error) {
      console.warn('Profile refresh:', error.message);
      return null;
    }
  };

  const { session, profile, loading } = state;
  const role = normalizeRole(profile?.role) || null;
  const isAuthenticated = Boolean(session?.user?.id && profile?.id === session.user.id && knownRole(role));
  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAuthenticated,
    role,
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
