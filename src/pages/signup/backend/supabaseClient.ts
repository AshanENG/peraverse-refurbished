import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseAnonKey = 'demo-placeholder'

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
