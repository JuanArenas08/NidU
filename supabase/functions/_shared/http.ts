// Utilidades comunes de las funciones de NidU (Supabase Edge Functions, Deno).
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://juanarenas08.github.io', 'http://localhost:5173', 'http://localhost:4173'];

export function cors(req: Request) {
  const o = req.headers.get('origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

export const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });

// Cliente con la clave secreta del servidor (variable de entorno de Supabase, nunca en el navegador).
export const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

// Usuario que hace la petición, comprobado con su token.
export async function userOf(req: Request) {
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await admin().auth.getUser(token);
  return error ? null : data.user;
}

// Límite de peticiones por usuario y acción (tabla rate_hits). Devuelve false si se pasó.
export async function allowed(key: string, max: number, seconds: number) {
  const { data, error } = await admin().rpc('hit_rate', { p_key: key, p_max: max, p_seconds: seconds });
  return !error && data === true;
}
