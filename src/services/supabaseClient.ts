// Public Supabase endpoint and publishable key (safe for browser bundles; protected by RLS).
// Environment variables override these defaults when provided.
const DEFAULT_SUPABASE_URL = 'https://vmtotxzgcnfklxayvokc.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_j4w6cxW4fyKgXi6IG4hKFA_OHw2pqPl';

const supabaseUrl = (
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  DEFAULT_SUPABASE_URL
)
  .trim()
  .replace(/\/+$/, '');

const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  DEFAULT_SUPABASE_PUBLISHABLE_KEY
).trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

function buildHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: supabaseKey,
    ...extra,
  };
  // Legacy anon JWT keys also require Authorization: Bearer <key>; sb_publishable_ keys use apikey only.
  if (supabaseKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }
  return headers;
}

export interface SupabaseRestError {
  code?: string;
  message: string;
}

export async function fetchResumeRow(
  table: string,
  rowId: string
): Promise<{ data: { data: unknown; updated_at: string } | null; error: SupabaseRestError | null }> {
  const url = `${supabaseUrl}/rest/v1/${encodeURIComponent(table)}?id=eq.${encodeURIComponent(rowId)}&select=data,updated_at&limit=1`;
  const res = await fetch(url, {
    method: 'GET',
    headers: buildHeaders({ Accept: 'application/json' }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    return {
      data: null,
      error: {
        code: errBody?.code,
        message: errBody?.message || `Database error (${res.status})`,
      },
    };
  }

  const rows = (await res.json()) as Array<{ data: unknown; updated_at: string }>;
  return { data: rows[0] ?? null, error: null };
}

export async function upsertResumeRow(
  table: string,
  payload: { id: string; data: unknown; updated_at: string }
): Promise<{ error: SupabaseRestError | null }> {
  const url = `${supabaseUrl}/rest/v1/${encodeURIComponent(table)}?on_conflict=id`;
  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders({
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify(payload),
    cache: 'no-store',
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    return {
      error: {
        code: errBody?.code,
        message: errBody?.message || `Database save error (${res.status})`,
      },
    };
  }
  return { error: null };
}
