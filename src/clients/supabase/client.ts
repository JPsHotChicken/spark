// Creates and exports the Supabase client.
// Applies common configuration (timeouts, headers).

import { createClient } from "@supabase/supabase-js";
import { env } from "../../config/env";

export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: { persistSession: true },
    realtime: { params: { eventsPerSecond: 5 } }
});