import { supabase, Profile, ChatMessage, Like, Match, Notification } from './supabase';

// Pagination helper
interface PaginatedResult<T> {
  data: T[]
  nextPage: number | null
  hasMore: boolean
}

export const dbService = {
  // PROFILES
  async getProfiles(pageSize: number = 20, page: number = 1, currentUserId?: string): Promise<PaginatedResult<Profile>> {
    let query = supabase
      .from('profiles')
      .select('*')
      .eq('is_active', true)
      .eq('isShadowBanned', false)
      .eq('isIncognito', false)
      .order('created_at', { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1)

    const { data, error, count } = await query

    if (error) throw error

    return {
      data: data || [],
      nextPage: count && count > page * pageSize ? page + 1 : null,
      hasMore: count ? count > page * pageSize : false
    }
  },

  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) return null
    return data
  },

  async createProfile(profile: Partial<Profile>): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .insert(profile)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // MATCHES
  async getMatches(userId: string): Promise<Match[]> {
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .eq('is_active', true)

    if (error) throw error
    return data || []
  },

  async getMatch(matchId: string): Promise<Match | null> {
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .single()

    if (error) return null
    return data
  },

  // MESSAGES
  async getMessages(matchId: string, limit: number = 50): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true })
      .limit(limit)

    if (error) throw error
    return data || []
  },

  async sendMessage(matchId: string, senderId: string, receiverId: string, content: string): Promise<ChatMessage> {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        match_id: matchId,
        sender_id: senderId,
        receiver_id: receiverId,
        content,
        is_read: false
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async markMessagesAsRead(matchId: string, userId: string): Promise<void> {
    await supabase
      .from('messages')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('match_id', matchId)
      .eq('receiver_id', userId)
      .eq('is_read', false)
  },

  // Subscribe to new messages
  subscribeToMessages(matchId: string, callback: (message: ChatMessage) => void) {
    const channel = supabase
      .channel(`messages:${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${matchId}`
        },
        (payload) => callback(payload.new as ChatMessage)
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  },

  // LIKES / SWIPES
  async sendLike(senderId: string, receiverId: string, action: 'like' | 'superlike' | 'pass'): Promise<Like> {
    const { data, error } = await supabase
      .from('swipes')
      .insert({
        sender_id: senderId,
        receiver_id: receiverId,
        action
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async getLikesReceived(userId: string): Promise<Like[]> {
    const { data, error } = await supabase
      .from('swipes')
      .select('*')
      .eq('receiver_id', userId)
      .in('action', ['like', 'superlike'])

    if (error) throw error
    return data || []
  },

  async checkMatch(user1Id: string, user2Id: string): Promise<boolean> {
    // Check if there's already a like from the other person
    const { data, error } = await supabase
      .from('swipes')
      .select('*')
      .eq('sender_id', user2Id)
      .eq('receiver_id', user1Id)
      .in('action', ['like', 'superlike'])
      .limit(1)

    if (error || !data || data.length === 0) return false
    return true
  },

  async createMatch(user1Id: string, user2Id: string): Promise<Match> {
    const { data, error } = await supabase
      .from('matches')
      .insert({
        user1_id: user1Id < user2Id ? user1Id : user2Id,
        user2_id: user1Id < user2Id ? user2Id : user1Id
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // NOTIFICATIONS
  async getNotifications(userId: string, limit: number = 20): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data || []
  },

  async createNotification(notification: Partial<Notification>): Promise<Notification> {
    const { data, error } = await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId)
  },

  // Subscribe to notifications
  subscribeToNotifications(userId: string, callback: (notification: Notification) => void) {
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => callback(payload.new as Notification)
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  },

  // BLOCKS
  async blockUser(blockerId: string, blockedId: string): Promise<void> {
    await supabase
      .from('blocks')
      .insert({ blocker_id: blockerId, blocked_id: blockedId })
  },

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    await supabase
      .from('blocks')
      .delete()
      .eq('blocker_id', blockerId)
      .eq('blocked_id', blockedId)
  },

  async isBlocked(userId: string, potentialBlockerId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('blocks')
      .select('*')
      .eq('blocker_id', potentialBlockerId)
      .eq('blocked_id', userId)
      .limit(1)

    return data && data.length > 0
  },

  // Compatibility methods for Firebase app
  async getAllProfiles(): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_active', true)
      .eq('isShadowBanned', false)
      .eq('isIncognito', false)
    
    if (error) throw error
    return data || []
  },

  async seedProfiles(profiles: Profile[]): Promise<void> {
    for (const profile of profiles) {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          ...profile,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' })
      if (error) console.error('Error seeding profile:', error)
    }
  },

  async getMutualMatches(userId: string): Promise<any[]> {
    // Get matches with profiles
    const { data: matches } = await supabase
      .from('matches')
      .select('*, profile1:profiles!user1_id(*), profile2:profiles!user2_id(*)')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .eq('is_active', true)
    
    return matches || []
  },

  async getReceivedRequests(userId: string): Promise<any[]> {
    // For now, return empty - connections not implemented in Supabase yet
    return []
  },

  getChatId(userId1: string, userId2: string): string {
    return userId1 < userId2 ? `${userId1}_${userId2}` : `${userId2}_${userId1}`
  },

  // Typing status
  subscribeToTypingStatus(chatId: string, callback: (status: boolean) => void) {
    // Typing status not implemented in Supabase
    return () => {}
  },

  async setTypingStatus(chatId: string, userId: string, isTyping: boolean): Promise<void> {
    // Typing status not implemented
  },

  // Gifts & Date Requests
  async sendGift(senderId: string, matchId: string, gift: any): Promise<void> {
    // Gifts not implemented
  },

  async sendDateRequest(senderId: string, matchId: string): Promise<void> {
    // Date requests not implemented
  },

  // Wedding Announcements
  async getWeddingAnnouncements(): Promise<any[]> {
    return []
  },

  async postWeddingAnnouncement(announcement: any): Promise<void> {
    // Not implemented
  },

  // Admin
  async getReports(): Promise<any[]> {
    return []
  },

  async updateWeddingAnnouncementStatus(id: string, status: string): Promise<void> {
    // Not implemented
  },

  async shadowBanUser(userId: string, ban: boolean): Promise<void> {
    await supabase
      .from('profiles')
      .update({ isShadowBanned: ban })
      .eq('id', userId)
  },

  async boostProfile(userId: string): Promise<void> {
    const boostUntil = new Date()
    boostUntil.setHours(boostUntil.getHours() + 24)
    await supabase
      .from('profiles')
      .update({ boostUntil: boostUntil.toISOString() })
      .eq('id', userId)
  },

  async toggleIncognito(userId: string, enabled: boolean): Promise<void> {
    await supabase
      .from('profiles')
      .update({ isIncognito: enabled })
      .eq('id', userId)
  },

  // Connections
  async sendConnectionRequest(fromUserId: string, toUserId: string): Promise<void> {
    // Connection requests not implemented
  },

  async handleConnectionResponse(fromUserId: string, toUserId: string, response: string): Promise<void> {
    // Not implemented
  },

  // Reports
  async reportUser(reporterId: string, reportedUserId: string, reason: string): Promise<void> {
    // Reports not implemented
  },

  // Notifications
  async markAllNotificationsRead(userId: string): Promise<void> {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false)
  },

  async markNotificationRead(notificationId: string): Promise<void> {
    await this.markNotificationAsRead(notificationId)
  }
}
