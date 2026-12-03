import { supabase } from '../lib/supabase';
import { demoTournaments } from '../features/tournaments/demoTournaments';
// Live reads are intentionally deferred until a reviewed schema and RLS exist.
export async function getTournaments() { return demoTournaments; }
export async function getTournament(id) { return demoTournaments.find(item => item.id === id) ?? null; }
export function getTournamentDataMode() { return { demo: true, configured: Boolean(supabase) }; }
