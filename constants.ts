import { Profile } from './types';

export const SPIRITUAL_TAGS = [
    'Prayer Warrior', 'Worship Leader', 'Bible Study', 'Missionary Heart',
    'Kids Ministry', 'Sunday School', 'Tech Ministry', 'Choir Member',
    'Evangelism', 'Community Service', 'Intercessor', 'Youth Mentor'
];

export const ALPHA_HOUR_VIDEOS = [
    { id: '1', title: 'Start Your Day With Jesus', thumbnail: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=600', views: '12K', date: '2h ago', videoId: 'dQw4w9WgXcQ', author: 'Alpha Daily' },
    { id: '2', title: 'Understanding Grace', thumbnail: 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&q=80&w=600', views: '45K', date: '5h ago', videoId: 'dQw4w9WgXcQ', author: 'Pastor Michael' },
    { id: '3', title: 'Worship Flow #42', thumbnail: 'https://images.unsplash.com/photo-1510936111840-65d151c801b6?auto=format&fit=crop&q=80&w=600', views: '8.2K', date: '1d ago', videoId: 'dQw4w9WgXcQ', author: 'Alpha Worship' },
];

export const MOCK_PROFILES: Profile[] = [
    {
        id: '1',
        name: "Sarah",
        age: 26,
        location: "Brooklyn, NY",
        church: "Hillsong NYC",
        denomination: "Non-Denom",
        bio: "Seeking a God-fearing man who loves worship and adventure. Romans 8:28 is my life verse.",
        verse: "And we know that in all things God works for the good of those who love him...",
        images: [
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600",
            "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=600"
        ],
        faithLevel: "Devout",
        tags: ['Worship Leader', 'Bible Study'],
        isVerified: true,
        badges: ['verified', 'alpha-premium'],
        verification: { photo: true, email: true, phone: true, video: false }
    },
    {
        id: '2',
        name: "Michael",
        age: 29,
        location: "Manhatten, NY",
        church: "Redeemer Presbyterian",
        denomination: "Presbyterian",
        bio: "Tech entrepreneur by day, youth mentor by night. Let's grab coffee and talk theology.",
        verse: "For I know the plans I have for you...",
        images: [
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=600",
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600"
        ],
        faithLevel: "Sincere",
        tags: ['Youth Mentor', 'Tech Ministry'],
        isVerified: false,
        badges: [],
        verification: { photo: false, email: true, phone: false, video: false }
    }
];

export const DEFAULT_USER_DATA: Profile = {
    id: 'anonymous',
    name: 'Brother/Sister',
    age: 25,
    height: '',
    occupation: '',
    education: '',
    children: '',
    location: 'City of God',
    church: 'The Global Church',
    denomination: 'Christian',
    bio: 'Walking by faith...',
    verse: 'Philippians 4:13',
    images: ["https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=600"],
    faithLevel: 'Seeker',
    tags: [],
    isVerified: false,
    badges: [],
    verification: { photo: false, email: false, phone: false, video: false }
};

export const VIRTUAL_GIFTS = [
    { id: 'g1', name: 'Alabaster Box', icon: '🏺', price: 50 },
    { id: 'g2', name: 'Golden Harp', icon: '🪕', price: 100 },
    { id: 'g3', name: 'Olive Branch', icon: '🌿', price: 20 },
    { id: 'g4', name: 'Holy Bible', icon: '📖', price: 10 },
    { id: 'g5', name: 'Frankincense', icon: '🔥', price: 75 }
];

export const DATE_VENUES = [
    {
        id: 'v1',
        name: 'Grace Garden Cafe',
        type: 'Restaurant',
        image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=400',
        affiliateLink: 'https://example.com/book/grace-garden'
    },
    {
        id: 'v2',
        name: 'Zion Cinema',
        type: 'Entertainment',
        image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=400',
        affiliateLink: 'https://example.com/book/zion-cinema'
    },
    {
        id: 'v3',
        name: 'Mighty Waters Park',
        type: 'Nature',
        image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=400',
        affiliateLink: 'https://example.com/book/mighty-waters'
    }
];
