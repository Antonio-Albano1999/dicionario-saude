
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://uisiwtziyevhpxsarkqd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_sSAV4dMM1eSMPRwgb324iA_J_7yRbBd';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
