import { createClient } from '@supabase/supabase-js';

// Keep the public site renderable even if GitHub Actions secrets have not
// been configured yet. Database requests will show an error in the UI until
// the real public anon key is added to the repository Actions secrets.
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://xyemvgqmjclrybcucdij.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'missing-public-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
