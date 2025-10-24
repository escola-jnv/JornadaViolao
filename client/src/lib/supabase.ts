import { createClient } from '@supabase/supabase-js';

// Get config from backend API
let supabaseUrl = '';
let supabaseAnonKey = '';

// Try to get from Vite env first (for development)
if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY) {
  supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
} else {
  // Fallback to fetching from API
  try {
    const response = await fetch('/api/config');
    const config = await response.json();
    supabaseUrl = config.VITE_SUPABASE_URL || '';
    supabaseAnonKey = config.VITE_SUPABASE_ANON_KEY || '';
  } catch (error) {
    console.error('Failed to fetch config from API:', error);
  }
}

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});
