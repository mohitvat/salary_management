// Login with Supabase.
import { createClient, type Session } from "@supabase/supabase-js";
import { DEV_BYPASS, SUPABASE_ANON_KEY, SUPABASE_URL } from "../constants/config";
import { LOGIN_TEXT } from "../constants/text/login.text";

if (!DEV_BYPASS && (!SUPABASE_URL || !SUPABASE_ANON_KEY)) {
  throw new Error("VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set.");
}

const supabase = DEV_BYPASS ? null : createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);

const DEV_EMAIL = "dev@localhost";

export async function getAccessToken(): Promise<string | null> {
  if (!supabase) return "dev";
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function getCurrentEmail(): Promise<string | null> {
  if (!supabase) return DEV_EMAIL;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.email ?? null;
}

export function onAuthChange(callback: (email: string | null) => void): () => void {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session: Session | null) => {
    callback(session?.user.email ?? null);
  });
  return () => data.subscription.unsubscribe();
}

export async function signIn(email: string, password: string): Promise<string | null> {
  if (!supabase) return null;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? LOGIN_TEXT.wrongLogin : null;
}

export async function signOut(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
}
