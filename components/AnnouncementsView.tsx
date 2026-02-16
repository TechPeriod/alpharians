import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MapPin, Calendar, Camera, Share2, Sparkles, Plus } from 'lucide-react';
import { dbService } from '../dbService';
import { WeddingAnnouncement } from '../types';

export const AnnouncementsView = () => {
    const [announcements, setAnnouncements] = useState<WeddingAnnouncement[]>([]);
    const [showPostModal, setShowPostModal] = useState(false);
    const [newAnnouncement, setNewAnnouncement] = useState({
        coupleNames: '',
        story: '',
        location: '',
        date: '',
        image: ''
    });

    useEffect(() => {
        loadAnnouncements();
    }, []);

    const loadAnnouncements = async () => {
        const data = await dbService.getWeddingAnnouncements();
        // Only show approved stories in the public feed
        const approved = data.filter((a: any) => a.status === 'approved');
        setAnnouncements(approved as WeddingAnnouncement[]);
    };

    const handlePost = async (e: React.FormEvent) => {
        e.preventDefault();
        await dbService.postWeddingAnnouncement({
            ...newAnnouncement,
            status: 'pending'
        });
        setShowPostModal(false);
        alert("Success! Your story has been sent for sanctuary approval. ✨");
        loadAnnouncements();
    };

    return (
        <div className="h-full flex flex-col bg-[#fdfcfd] overflow-y-auto px-6 md:px-20 py-8 md:py-16 pb-32">
            <header className="mb-16 flex justify-between items-end">
                <div>
                    <h2 className="text-6xl font-black text-gray-900 italic heading-font tracking-tight mb-4 flex items-center gap-4">
                        Alpha Weddings <Heart className="text-red-500 fill-current w-10 h-10" />
                    </h2>
                    <p className="text-gray-500 font-bold text-xl uppercase tracking-widest">Celebrating Godly Unions from AlphaDate</p>
                </div>
                <button
                    onClick={() => setShowPostModal(true)}
                    className="flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-3xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                >
                    <Plus className="w-6 h-6" /> POST OUR STORY
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                {announcements.length === 0 ? (
                    <div className="col-span-full py-32 text-center bg-white rounded-[4rem] border border-gray-100 shadow-xl">
                        <Sparkles className="w-20 h-20 text-indigo-400 mx-auto mb-8" />
                        <h3 className="text-3xl font-black text-gray-800 mb-4">The First of Many...</h3>
                        <p className="text-gray-500 font-bold">Waiting for our first AlphaDate success story to be told!</p>
                    </div>
                ) : (
                    announcements.map((story) => (
                        <motion.div
                            key={story.id}
                            whileHover={{ y: -10 }}
                            className="bg-white rounded-[4rem] overflow-hidden shadow-2xl border border-gray-100 group"
                        >
                            <div className="relative h-96">
                                <img src={story.image || "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800"} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                <div className="absolute bottom-8 left-8 right-8">
                                    <h3 className="text-3xl font-black text-white italic">{story.coupleNames}</h3>
                                </div>
                            </div>
                            <div className="p-10">
                                <div className="flex gap-6 mb-8">
                                    <div className="flex items-center gap-2 text-gray-400 font-bold text-sm">
                                        <Calendar className="w-5 h-5" /> {story.date}
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-400 font-bold text-sm">
                                        <MapPin className="w-5 h-5" /> {story.location}
                                    </div>
                                </div>
                                <p className="text-gray-600 leading-relaxed font-medium mb-8 line-clamp-3 italic">
                                    "{story.story}"
                                </p>
                                <button className="w-full py-4 rounded-3xl bg-gray-50 text-gray-500 font-black hover:bg-indigo-50 hover:text-indigo-600 transition-all flex items-center justify-center gap-3">
                                    <Share2 className="w-5 h-5" /> CONGRATULATE
                                </button>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            <AnimatePresence>
                {showPostModal && (
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-10 bg-black/40 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-2xl rounded-[4rem] p-16 shadow-2xl"
                        >
                            <h2 className="text-4xl font-black text-gray-900 mb-10 italic">Share Your Union</h2>
                            <form onSubmit={handlePost} className="space-y-6">
                                <input
                                    className="w-full px-8 py-5 rounded-3xl bg-gray-50 border-none font-bold text-gray-900 placeholder:text-gray-400 focus:ring-4 focus:ring-indigo-100"
                                    placeholder="Couple Names (e.g. David & Sarah)"
                                    value={newAnnouncement.coupleNames}
                                    onChange={e => setNewAnnouncement({ ...newAnnouncement, coupleNames: e.target.value })}
                                    required
                                />
                                <input
                                    className="w-full px-8 py-5 rounded-3xl bg-gray-50 border-none font-bold text-gray-900 placeholder:text-gray-400 focus:ring-4 focus:ring-indigo-100"
                                    placeholder="Image URL"
                                    value={newAnnouncement.image}
                                    onChange={e => setNewAnnouncement({ ...newAnnouncement, image: e.target.value })}
                                    required
                                />
                                <div className="grid grid-cols-2 gap-6">
                                    <input
                                        type="date"
                                        className="w-full px-8 py-5 rounded-3xl bg-gray-50 border-none font-bold text-gray-900 focus:ring-4 focus:ring-indigo-100"
                                        value={newAnnouncement.date}
                                        onChange={e => setNewAnnouncement({ ...newAnnouncement, date: e.target.value })}
                                        required
                                    />
                                    <input
                                        className="w-full px-8 py-5 rounded-3xl bg-gray-50 border-none font-bold text-gray-900 placeholder:text-gray-400 focus:ring-4 focus:ring-indigo-100"
                                        placeholder="Location"
                                        value={newAnnouncement.location}
                                        onChange={e => setNewAnnouncement({ ...newAnnouncement, location: e.target.value })}
                                        required
                                    />
                                </div>
                                <textarea
                                    className="w-full px-8 py-5 rounded-3xl bg-gray-50 border-none font-bold text-gray-900 placeholder:text-gray-400 focus:ring-4 focus:ring-indigo-100 min-h-[150px]"
                                    placeholder="Tell your AlphaDate story..."
                                    value={newAnnouncement.story}
                                    onChange={e => setNewAnnouncement({ ...newAnnouncement, story: e.target.value })}
                                    required
                                />
                                <div className="flex gap-4 pt-10">
                                    <button type="button" onClick={() => setShowPostModal(false)} className="flex-1 py-5 rounded-3xl bg-gray-100 text-gray-400 font-black uppercase tracking-widest">Cancel</button>
                                    <button type="submit" className="flex-2 py-5 rounded-3xl bg-indigo-600 text-white font-black uppercase tracking-widest shadow-xl shadow-indigo-100">Publish Story</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
