export interface AlphaVideo {
    id: string;
    title: string;
    thumbnail: string;
    views: string;
    date: string;
    videoId: string;
    author: string;
}

export interface VerificationStatus {
    photo: boolean;
    email: boolean;
    phone: boolean;
    video: boolean;
}

export interface SocialLinks {
    instagram?: string;
    linkedin?: string;
}

// Unified Profile type that works with both Firebase and Supabase
export interface Profile {
    // Common fields
    id: string;
    email?: string;
    name: string;
    age?: number;
    height?: string;
    occupation?: string;
    education?: string;
    children?: string;
    gender?: string;
    seeking?: string;
    location: string;
    city?: string;
    state?: string;
    country?: string;
    church?: string;
    denomination?: string;
    faith_denomination?: string;
    faith_importance?: string;
    bio: string;
    verse?: string;
    images: string[];
    photos?: string[];
    avatar_url?: string;
    faithLevel?: string;
    tags?: string[];
    isVerified: boolean;
    is_verified?: boolean;
    badges?: string[];
    verification?: VerificationStatus;
    voiceBioUrl?: string;
    socialLinks?: SocialLinks;
    relationshipGoal?: string;
    boostUntil?: any;
    isShadowBanned?: boolean;
    isIncognito?: boolean;
    dateRequestEnabled?: boolean;
    testimony?: string;
    churchRole?: string;
    bibleVersion?: string;
    languages?: string[];
    personalityType?: string;
    maritalStatus?: string;
    prayerRequest?: string;
    
    // Supabase fields
    is_premium?: boolean;
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
    first_name?: string;
    last_name?: string;
    display_name?: string;
    birth_date?: string;
}

export interface WeddingAnnouncement {
    id: string;
    coupleNames: string;
    date: any;
    image: string;
    story: string;
    location: string;
    status?: 'pending' | 'approved' | 'rejected';
}

export interface Gift {
    id: string;
    name: string;
    icon: string;
    price: number;
}
