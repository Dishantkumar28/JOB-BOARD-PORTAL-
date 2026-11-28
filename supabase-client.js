import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const SUPABASE_URL = "https://mmpupkuozxvxqefbfzyu.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_OAlGO9Qm6FPhgfBLLEyuzA_r4ilyh1t";

export const isSupabaseConfigured =
    SUPABASE_URL.startsWith("https://") &&
    SUPABASE_ANON_KEY.trim() !== "" &&
    SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY";

export const supabase = isSupabaseConfigured
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;
