import { createClient } from '@supabase/supabase-js';

/* =========================================================
   SUPABASE CONFIGURATION
========================================================= */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase environment variables are missing.');
}

/* =========================================================
   AUTH STORAGE
========================================================= */

const projectRef = new URL(supabaseUrl).hostname.split('.')[0];
const storageKey = `sb-${projectRef}-auth-token`;

// Remove old persistent login data for this project only.
try {
  window.localStorage.removeItem(storageKey);
} catch (error) {
  console.warn('Auth storage cleanup failed:', error.message);
}

/* =========================================================
   SUPABASE CLIENT
========================================================= */

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      storageKey,

      // Maintain login during the current tab session.
      persistSession: true,

      // Automatically refresh expired access tokens.
      autoRefreshToken: true,

      // Support email verification and password recovery.
      detectSessionInUrl: true,

      // Do not permanently save login in localStorage.
      storage: window.sessionStorage,
    },
  }
);