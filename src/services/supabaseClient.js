import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://nxzkzkjqdyizthhwnzdr.supabase.co";
const supabaseAnonKey = "sb_publishable_4BOsE2jIXeNX92RoeJJgOQ_DAUWri4s";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
