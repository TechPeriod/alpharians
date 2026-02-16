import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  }
})

// Profile type
export interface Profile {
  id: string
  email: string
  display_name: string
  first_name: string
  last_name: string
  name: string
  birth_date: string
  gender: string
  seeking: string
  bio: string
  city: string
  state: string
  country: string
  photos: string[]
  avatar_url: string
  is_premium: boolean
  is_verified: boolean
  is_active: boolean
  isShadowBanned?: boolean
  isIncognito?: boolean
  faith_denomination?: string
  faith_importance?: string
  boostUntil?: any
  created_at: string
  updated_at: string
}

export interface ChatMessage {
  id: string
  match_id: string
  sender_id: string
  receiver_id: string
  content: string
  is_read: boolean
  read_at: string | null
  created_at: string
}

export interface Like {
  id: string
  sender_id: string
  receiver_id: string
  action: 'like' | 'superlike' | 'pass'
  created_at: string
}

export interface Match {
  id: string
  user1_id: string
  user2_id: string
  created_at: string
  is_active: boolean
}

export interface Notification {
  id: string
  user_id: string
  type: 'like' | 'superlike' | 'match' | 'message'
  from_user_id: string
  from_user_name: string
  from_user_image: string
  message: string
  is_read: boolean
  created_at: string
}
