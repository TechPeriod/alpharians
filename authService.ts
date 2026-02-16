import { supabase, Profile } from './supabase'

export const authService = {
  subscribeToAuth(callback: (user: any) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        callback({
          uid: session.user.id,
          email: session.user.email,
          displayName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
          photoURL: session.user.user_metadata?.avatar_url
        })
      } else {
        callback(null)
      }
    })
  },

  async signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    })
    
    if (error) throw error
    return data
  },

  async login(email: string, pass: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass
    })
    
    if (error) throw error
    return data
  },

  async signUp(email: string, pass: string, name: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: {
          full_name: name
        }
      }
    })
    
    if (error) throw error
    
    // Create initial profile
    if (data.user) {
      await this.createInitialProfile(data.user.id, name)
    }
    
    return data
  },

  async createInitialProfile(uid: string, name: string) {
    const { error } = await supabase
      .from('profiles')
      .insert({
        id: uid,
        email: (await supabase.auth.getUser()).data.user?.email,
        display_name: name,
        first_name: name.split(' ')[0],
        last_name: name.split(' ').slice(1).join(' '),
        name: name,
        age: 25,
        gender: 'prefer-not-to-say',
        seeking: 'men',
        bio: 'Just joined Alpharians!',
        city: 'Unknown',
        state: 'Unknown',
        country: 'Unknown',
        photos: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600'],
        avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=600',
        faith_denomination: 'Non-denominational',
        faith_importance: 'Important',
        is_premium: false,
        is_verified: false,
        is_active: true,
        isShadowBanned: false,
        isIncognito: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

    if (error) console.error('Error creating profile:', error)
  },

  async logout() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async fetchUserProfile(uid: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .single()

    if (error) return null
    return data
  },

  async getCurrentUser() {
    const { data } = await supabase.auth.getUser()
    return data?.user || null
  },

  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })
    if (error) throw error
  }
}
