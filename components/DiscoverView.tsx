import { Plus } from 'lucide-react';
import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { X, Star, Heart, Share2, Info, CheckCircle2, Church, Search, SlidersHorizontal, Loader2, UserPlus } from 'lucide-react';
import { Badge } from './Badge';
import { Profile } from '../types';
import { SPIRITUAL_TAGS } from '../constants';
import { FilterModal, DiscoveryFilters, defaultFilters } from './FilterModal';

interface SwipeCardProps {
    profile: Profile;
    onSwipe: (dir: 'left' | 'right', isSuper?: boolean) => void;
    onConnect: (p: Profile) => void;
    onShare: (p: Profile) => void;
}

const SwipeCard: React.FC<SwipeCardProps> = ({ profile, onSwipe, onConnect, onShare }) => {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);

    const handleDragEnd = (event: any, info: any) => {
        if (info.offset.x > 100) onSwipe('right');
        else if (info.offset.x < -100) onSwipe('left');
    };

    return (
        <motion.div
            style={{ x, rotate, opacity }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
            <div className="relative h-full w-full bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-gray-100 group">
                <img src={profile.images[0]} alt={profile.name} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                <div className="absolute top-6 right-6 md:top-8 md:right-8 flex flex-col gap-2 md:gap-3">
                    <button
                        onClick={(e) => { e.stopPropagation(); onShare(profile); }}
                        className="p-2 md:p-4 rounded-xl md:rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-white hover:bg-white/20 transition-all shadow-lg"
                        title="Share Profile"
                    >
                        <Share2 className="w-4 h-4 md:w-6 md:h-6" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); onConnect(profile); }} className="p-2 md:p-4 rounded-xl md:rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-white hover:bg-white/20 transition-all shadow-lg"><UserPlus className="w-4 h-4 md:w-6 md:h-6" /></button>
                    <button className="p-2 md:p-4 rounded-xl md:rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-white hover:bg-white/20 transition-all shadow-lg"><Info className="w-4 h-4 md:w-6 md:h-6" /></button>
                </div>

                <div className="absolute bottom-8 left-6 right-6 md:bottom-10 md:left-10 md:right-10">
                    <div className="flex flex-wrap gap-2 mb-3">
                        {profile.badges?.map((badge, idx) => (
                            <Badge key={`${profile.id}_badge_${idx}`} type={badge as any} size="sm" />
                        ))}
                    </div>
                    <h3 className="text-2xl md:text-5xl font-black text-white mb-1 md:mb-2 flex items-center gap-2 md:gap-4">
                        {profile.name}, {profile.age} {profile.isVerified && <CheckCircle2 className="w-4 h-4 md:w-8 md:h-8 text-indigo-400" />}
                    </h3>
                    <p className="text-indigo-200 font-black text-xs md:text-sm uppercase tracking-widest mb-4 md:mb-6 flex items-center gap-2">
                        <Church className="w-3 h-3 md:w-4 md:h-4" /> {profile.church} • {profile.denomination}
                    </p>
                    <div className="flex gap-2 md:gap-3 overflow-x-auto no-scrollbar pb-2">
                        {profile.tags.map(tag => (
                            <span key={tag} className="px-3 py-1.5 md:px-5 md:py-2 rounded-xl md:rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white text-[8px] md:text-[10px] font-black uppercase tracking-wider">{tag}</span>
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

interface DiscoverViewProps {
    profiles: Profile[];
    currentIndex: number;
    onSwipe: (dir: 'left' | 'right', isSuper?: boolean) => void;
    onConnect: (p: Profile) => void;
    onShare: (p: Profile) => void;
    filterTag: string | null;
    setFilterTag: (tag: string | null) => void;
    setActiveTab: (tab: string) => void;
    setIsEditing: (editing: boolean) => void;
    onLoadMore?: () => void;
    isLoading?: boolean;
    hasMore?: boolean;
    advancedFilters?: DiscoveryFilters;
    onAdvancedFiltersChange?: (filters: DiscoveryFilters) => void;
}

export const DiscoverView = ({
    profiles,
    currentIndex,
    onSwipe,
    onConnect,
    onShare,
    filterTag,
    setFilterTag,
    setActiveTab,
    setIsEditing,
    onLoadMore,
    isLoading = false,
    hasMore = true,
    advancedFilters = defaultFilters,
    onAdvancedFiltersChange
}: DiscoverViewProps) => {
    const [showFilters, setShowFilters] = useState(false);

    const handleSwipe = useCallback((dir: 'left' | 'right') => {
        onSwipe(dir);
        // Load more when approaching end
        if (hasMore && onLoadMore && currentIndex >= profiles.length - 3) {
            onLoadMore();
        }
    }, [onSwipe, hasMore, onLoadMore, currentIndex, profiles.length]);

    return (
        <>
            <div className="flex flex-col items-center h-full pt-8 md:pt-12 px-6 overflow-hidden">
                {/* Filter Bar */}
                <div className="w-full max-w-4xl mb-8 flex items-center gap-4 overflow-x-auto no-scrollbar py-2">
                    <button
                        onClick={() => setShowFilters(true)}
                        className="flex-shrink-0 px-6 py-4 rounded-full bg-indigo-600 text-white text-sm font-black flex items-center gap-2 shadow-lg hover:scale-105 transition-transform"
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        Filters
                    </button>
                    <button onClick={() => { setFilterTag(null); }} className={`flex-shrink-0 px-10 py-4 rounded-full text-sm font-black transition-all shadow-lg ${!filterTag ? 'gradient-primary text-white' : 'bg-white text-gray-400 border border-gray-100'}`}>All Souls</button>
                    {SPIRITUAL_TAGS.map(tag => (
                        <button key={tag} onClick={() => { setFilterTag(tag); }} className={`flex-shrink-0 px-10 py-4 rounded-full text-sm font-black transition-all shadow-lg ${filterTag === tag ? 'gradient-primary text-white' : 'bg-white text-gray-400 border border-gray-100'}`}>{tag}</button>
                    ))}
                </div>

                {/* Card Stack */}
                <div className="relative w-full max-w-md md:max-w-xl aspect-[3/4] md:h-[65vh] flex items-center justify-center">
                    <AnimatePresence mode="popLayout">
                        {isLoading && profiles.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center gap-4">
                                <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
                                <p className="text-gray-500 font-bold">Loading believers...</p>
                            </motion.div>
                        ) : currentIndex < profiles.length ? (
                            <SwipeCard
                                key={profiles[currentIndex].id}
                                profile={profiles[currentIndex]}
                                onSwipe={onSwipe}
                                onConnect={onConnect}
                                onShare={onShare}
                            />
                        ) : (
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center h-full w-full text-center p-16 bg-white border border-gray-100 rounded-[4rem] shadow-2xl">
                                {hasMore ? (
                                    <>
                                        <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mb-10" />
                                        <h3 className="text-4xl font-black text-gray-800 mb-6">Finding More</h3>
                                        <p className="text-gray-500 text-xl">Discovering more believers nearby...</p>
                                    </>
                                ) : (
                                    <>
                                        <Search className="w-16 h-16 text-indigo-500 mb-10" />
                                        <h3 className="text-4xl font-black text-gray-800 mb-6">Faithful Patience</h3>
                                        <p className="text-gray-500 text-xl mb-12">No more believers in this range.</p>
                                        <button onClick={() => { setActiveTab('profile'); setIsEditing(true); }} className="bg-indigo-600 text-white px-16 py-6 rounded-[2.5rem] font-black text-xl shadow-2xl">Adjust Preferences</button>
                                    </>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-16 mt-16 mb-40 md:mb-16">
                    <button
                        onClick={() => onSwipe('left')}
                        className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white shadow-2xl flex items-center justify-center text-red-500 hover:scale-115 active:scale-90 border border-red-50"
                        title="Dislike"
                    >
                        <X className="w-10 h-10 md:w-12 md:h-12" strokeWidth={3} />
                    </button>

                    <button
                        onClick={() => onSwipe('right', true)}
                        className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white shadow-2xl flex items-center justify-center text-indigo-500 hover:scale-115 active:scale-90 border border-indigo-50"
                        title="Love (Super Like)"
                    >
                        <Star className="w-8 h-8 fill-current" strokeWidth={3} />
                    </button>

                    <button
                        onClick={() => onSwipe('right')}
                        className="w-20 h-20 md:w-24 md:h-24 rounded-full gradient-primary shadow-2xl flex items-center justify-center text-white hover:scale-115 active:scale-90"
                        title="Like"
                    >
                        <Heart className="w-10 h-10 md:w-12 md:h-12 fill-current" strokeWidth={3} />
                    </button>
                </div>
            </div>

            {/* Filter Modal */}
            <FilterModal
                isOpen={showFilters}
                onClose={() => setShowFilters(false)}
                filters={advancedFilters}
                onApply={(filters) => {
                    if (onAdvancedFiltersChange) {
                        onAdvancedFiltersChange(filters);
                    }
                }}
            />
        </>
    );
};
