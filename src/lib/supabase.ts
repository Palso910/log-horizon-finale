// Client navigateur (admin). Null si Supabase n'est pas configuré.
import { createClient } from "@supabase/supabase-js";

const u = process.env.NEXT_PUBLIC_SUPABASE_URL;
const k = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const sb = u && k ? createClient(u, k) : null;
