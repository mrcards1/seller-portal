import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://suvpifgnlclqzqxzuoph.supabase.co'
const supabaseAnonKey = 'sb_publishable_3zYc3-Bn7sXZ2hwmqmy48A_Oxyv-MuL'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
