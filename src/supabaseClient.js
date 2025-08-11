import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zydiaeeedusamfhphogy.supabase.co';
const supabasekey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5ZGlhZWVlZHVzYW1maHBob2d5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIwODU1OTUsImV4cCI6MjA2NzY2MTU5NX0.jq0dH_A9LVVDEam85hF2RN84OjfPnJVC67h_75AbVXg'

export const supabase = createClient(supabaseUrl,supabasekey);

