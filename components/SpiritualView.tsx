import React from 'react';
import { motion } from 'framer-motion';
import { Quote, Sparkles, Church, ChevronRight } from 'lucide-react';

interface SpiritualViewProps {
    icebreaker: string | null;
    loadingIcebreaker: boolean;
    onFetchIcebreaker: () => void;
}

export const SpiritualView = ({ icebreaker, loadingIcebreaker, onFetchIcebreaker }: SpiritualViewProps) => {
    return (
        <div className="pt-8 md:pt-16 pb-40 px-6 md:px-12 max-w-7xl mx-auto h-full overflow-y-auto">
            <div className="grid lg:grid-cols-5 gap-16 items-start">
                <div className="lg:col-span-3 bg-gradient-to-br from-amber-500 to-orange-600 rounded-[4rem] p-16 text-white shadow-2xl relative overflow-hidden min-h-[500px] flex flex-col justify-center">
                    <Quote className="absolute -top-16 -right-16 w-80 h-80 opacity-10 rotate-12" />
                    <div className="relative z-10 max-w-3xl">
                        <span className="bg-white/20 backdrop-blur-md px-8 py-3 rounded-full text-[14px] font-black uppercase tracking-[0.4em] mb-10 inline-block">Daily Word</span>
                        <h2 className="text-5xl md:text-6xl font-black leading-tight mb-12 heading-font italic">{loadingIcebreaker ? "Waiting on the Lord..." : icebreaker}</h2>
                        <button onClick={onFetchIcebreaker} disabled={loadingIcebreaker} className="group text-xl font-black flex items-center gap-6 bg-white/10 hover:bg-white/20 transition-all py-5 px-10 rounded-3xl"><Sparkles className="w-8 h-8 group-hover:rotate-45 transition-transform" />Refresh My Spirit</button>
                    </div>
                </div>
                <div className="lg:col-span-2 space-y-10">
                    <h3 className="text-3xl font-black text-gray-800">Spiritual Pulse</h3>
                    {[1, 2, 3].map((i) => (
                        <motion.div key={i} whileHover={{ y: -8 }} className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl flex gap-8 items-center">
                            <Church className="w-10 h-10 text-indigo-600" />
                            <div className="flex-1"><h4 className="font-black text-gray-800 text-2xl mb-2">Citywide Worship</h4><p className="text-base text-gray-500">Join believers for praise.</p></div>
                            <ChevronRight className="w-8 h-8 text-gray-200" />
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Chief Alpharian Social Wisdom */}
            <div className="mt-32 space-y-12">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-4xl font-black text-gray-900 mb-2 italic heading-font">Social Wisdom</h3>
                        <p className="text-gray-500 font-bold">Latest words from Chief Alpharian</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {SOCIAL_POSTS.map((post) => (
                        <motion.div
                            key={post.platform}
                            whileHover={{ y: -10 }}
                            className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-8">
                                    <span className="px-6 py-2 rounded-full gradient-primary text-white text-[10px] font-black uppercase tracking-widest">
                                        {post.platform}
                                    </span>
                                    <span className="text-[10px] font-black text-gray-300 uppercase underline cursor-pointer hover:text-indigo-600">
                                        View Post
                                    </span>
                                </div>
                                <Quote className="w-8 h-8 text-indigo-100 mb-4" />
                                <p className="text-lg font-bold text-gray-700 leading-relaxed mb-8">
                                    {post.content}
                                </p>
                            </div>
                            <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                                <span className="text-xs font-black text-indigo-500">{post.handle}</span>
                                <span className="text-[10px] font-bold text-gray-300">{post.date}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const SOCIAL_POSTS = [
    {
        platform: 'Facebook',
        handle: 'PastorAgyemangElvis',
        content: "Obeying the voice of God is your insurance for 2026. Do not miss the voice of the Spirit in this season.",
        date: 'Jan 7, 2026'
    },
    {
        platform: 'Instagram',
        handle: 'rev_elvis_agyemang',
        content: "You will suffer a broken heart if you don't have God in your life. Men will disappoint, but God never fails.",
        date: 'Feb 2, 2026'
    },
    {
        platform: 'Telegram',
        handle: 'PastorElvisAgyemang',
        content: "ALPHA HOUR: Early Visitation from God. Prophetic prayers for no more disappointments in 2026!",
        date: 'Jan 14, 2026'
    },
    {
        platform: 'TikTok',
        handle: '@psagyemangelvisofficial',
        content: "Effortless breakthrough is your portion in 2026! Prophesy over your life everyday on Alpha Hour.",
        date: 'Jan 2, 2026'
    },
    {
        platform: 'Twitter',
        handle: 'reagyemang',
        content: "Everything is working for your good. Stay connected to the Source. The beginning of mighty things!",
        date: 'Feb 8, 2026'
    }
];
