import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const configurationMessage =
  'League services are unavailable. Configure the Supabase URL and publishable key.';
let client = null;
let configurationError = '';
if (url && key) {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid protocol');
    if (!key.startsWith('sb_publishable_')) throw new Error('Use a publishable key');
    client = createClient(url, key);
  } catch {
    configurationError =
      'Supabase configuration is invalid. Use a valid HTTP(S) project URL and an sb_publishable_ key.';
  }
}
export const supabase = client;
export const isSupabaseConfigured = Boolean(client);
export const supabaseConfigurationError = configurationError;
