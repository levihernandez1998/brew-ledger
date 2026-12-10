import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { ConfigurationError } from '../domain/errors.ts';

interface SupabaseEnv {
  url: string;
  anonKey: string;
  serviceRoleKey: string;
}

function readSupabaseEnv(): SupabaseEnv {
  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!url || !anonKey || !serviceRoleKey) {
    throw new ConfigurationError('Supabase environment variables are not configured.');
  }

  return { url, anonKey, serviceRoleKey };
}

export function createAnonSupabaseClient(): SupabaseClient {
  const { url, anonKey } = readSupabaseEnv();
  return createClient(url, anonKey);
}

export function createUserSupabaseClient(authHeader: string): SupabaseClient {
  const { url, anonKey } = readSupabaseEnv();
  return createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
}

export function createServiceSupabaseClient(): SupabaseClient {
  const { url, serviceRoleKey } = readSupabaseEnv();
  return createClient(url, serviceRoleKey);
}
