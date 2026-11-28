import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseConfig } from '../types/pharmacy';

const DEFAULT_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const DEFAULT_SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const STORAGE_KEY = 'pharmpulse_supabase_config';

export function getStoredSupabaseConfig(): SupabaseConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load stored Supabase configuration:', e);
  }

  return {
    url: DEFAULT_SUPABASE_URL,
    anonKey: DEFAULT_SUPABASE_KEY,
    isConnected: false,
    autoSync: false,
  };
}

export function saveStoredSupabaseConfig(config: SupabaseConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save Supabase configuration:', e);
  }
}

let activeSupabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const config = getStoredSupabaseConfig();
  if (!config.url || !config.anonKey) {
    return null;
  }

  if (!activeSupabaseClient) {
    try {
      activeSupabaseClient = createClient(config.url, config.anonKey, {
        auth: { persistSession: false },
      });
    } catch (e) {
      console.error('Could not initialize Supabase client:', e);
      return null;
    }
  }

  return activeSupabaseClient;
}

export async function testSupabaseConnection(
  url: string,
  anonKey: string
): Promise<{ success: boolean; message: string; tableCount?: number }> {
  if (!url || !anonKey) {
    return { success: false, message: 'URL and Anon Key are required.' };
  }

  try {
    const testClient = createClient(url, anonKey, {
      auth: { persistSession: false },
    });

    const { error, count } = await testClient
      .from('medicines')
      .select('*', { count: 'exact', head: true });

    if (error) {
      if (error.code === 'PGRST116' || error.message.includes('relation "medicines" does not exist')) {
        return {
          success: false,
          message: 'Connected to Supabase project, but the "medicines" table was not found. Please run the schema SQL migration script in your Supabase SQL Editor.',
        };
      }
      return {
        success: false,
        message: `Connection error: ${error.message}`,
      };
    }

    activeSupabaseClient = testClient;
    return {
      success: true,
      message: 'Successfully connected to Supabase database! All tables verified.',
      tableCount: count ?? 0,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Failed to connect to Supabase endpoint.',
    };
  }
}
