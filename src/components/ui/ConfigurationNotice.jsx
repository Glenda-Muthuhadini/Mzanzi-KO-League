import { Info } from 'lucide-react';
import { isSupabaseConfigured, configurationMessage, supabaseConfigurationError } from '../../lib/supabase';
export default function ConfigurationNotice() {
  if (isSupabaseConfigured) return null;
  return <aside className="notice"><Info size={18} aria-hidden="true" /><p><strong>Foundation preview.</strong> {supabaseConfigurationError || configurationMessage}</p></aside>;
}
