import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Users, Flag, Heart, Ban, Check, X, ShieldAlert, Award, ArrowRight } from 'lucide-react';
import { dbService } from '../dbService';
import { Profile, WeddingAnnouncement } from '../types';

export const AdminView = () => {
    const [reports, setReports] = useState<any[]>([]);
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [announcements, setAnnouncements] = useState<WeddingAnnouncement[]>([]);
    const [activeTab, setActiveTab] = useState<'reports' | 'users' | 'weddings'>('reports');

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        try {
            if (activeTab === 'reports') {
                const data = await dbService.getReports();
                setReports(data);
            } else if (activeTab === 'users') {
                const { profiles } = await dbService.getProfiles(50);
                setProfiles(profiles);
            } else if (activeTab === 'weddings') {
                const data = await dbService.getWeddingAnnouncements();
                setAnnouncements(data);
            }
        } catch (e) {
            console.error("Error loading admin data:", e);
        }
    };

    const handleUpdateWeddingStatus = async (id: string, status: 'approved' | 'rejected') => {
        await dbService.updateWeddingAnnouncementStatus(id, status);
        loadData();
    };

    const handleShadowBan = async (userId: string) => {
        await dbService.shadowBanUser(userId, true);
        alert('User shadow-banned successfully');
        loadData();
    };

    return (
        <div className="h-full flex flex-col bg-gray-50 overflow-hidden">
            <header className="bg-white border-b px-10 py-6 flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                        <Shield className="w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 heading-font italic">Sanctuary Control</h2>
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Admin Dashboard</p>
                    </div>
                </div>
            </header>

            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                {/* Admin Sidebar */}
                <div className="w-full md:w-64 bg-white border-r p-4 md:p-6 flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto shrink-0 no-scrollbar">
                    {[
                        { id: 'reports', icon: Flag, label: 'Safety' },
                        { id: 'users', icon: Users, label: 'Users' },
                        { id: 'weddings', icon: Award, label: 'Weddings' },
                    ].map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-4 p-4 rounded-2xl font-black text-xs md:text-sm transition-all shrink-0 ${activeTab === item.id ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:bg-gray-50'}`}
                        >
                            <item.icon className="w-5 h-5 shrink-0" />
                            <span className="hidden md:inline">{item.label}</span>
                            <span className="md:hidden">{item.label}</span>
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-4 md:p-10 pb-32">
                    <div className="grid grid-cols-3 gap-4 mb-8">
                        {[
                            { label: 'Live Reports', value: reports.length, color: 'text-red-600', bg: 'bg-red-50' },
                            { label: 'Total Souls', value: profiles.length || '5.2k', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                            { label: 'Holy Unions', value: announcements.length, color: 'text-pink-600', bg: 'bg-pink-50' },
                        ].map((stat, i) => (
                            <div key={i} className={`${stat.bg} p-4 md:p-6 rounded-3xl border border-white shadow-sm`}>
                                <p className="text-[8px] md:text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">{stat.label}</p>
                                <p className={`text-xl md:text-3xl font-black ${stat.color}`}>{stat.value}</p>
                            </div>
                        ))}
                    </div>

                    <AnimatePresence mode="wait">
                        {activeTab === 'reports' && (
                            <motion.div key="reports" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                                <h3 className="text-xl font-black text-gray-800">Recent Safety Reports</h3>
                                {reports.length === 0 ? (
                                    <div className="p-20 text-center bg-white rounded-[3rem] border border-dashed border-gray-200">
                                        <Shield className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                                        <p className="text-gray-400 font-bold">The Sanctuary is currently peaceful.</p>
                                    </div>
                                ) : reports.map(report => (
                                    <div key={report.id} className="bg-white p-6 rounded-[2.5rem] border border-red-50 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center shrink-0">
                                                <ShieldAlert className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="font-black text-gray-800 text-sm md:text-base">{report.reporterName} reported {report.reportedName}</p>
                                                <p className="text-xs text-gray-400 font-bold uppercase mt-1">{report.reason}</p>
                                                {report.timestamp && <p className="text-[10px] text-gray-300 mt-1">{new Date(report.timestamp).toLocaleString()}</p>}
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleShadowBan(report.targetId)} className="flex-1 md:flex-none px-4 py-2 bg-red-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-700 shadow-lg shadow-red-100 transition-all">Shadow Ban</button>
                                            <button className="flex-1 md:flex-none px-4 py-2 bg-gray-100 text-gray-500 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-200 transition-all">Dismiss</button>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}

                        {activeTab === 'users' && (
                            <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {profiles.map(p => (
                                        <div key={p.id} className="bg-white p-5 rounded-[2.5rem] border border-gray-100 shadow-sm group hover:border-indigo-200 transition-all">
                                            <div className="flex items-center gap-4 mb-6">
                                                <img src={p.images[0]} className="w-14 h-14 rounded-2xl object-cover" />
                                                <div className="min-w-0">
                                                    <h4 className="font-black text-gray-800 truncate">{p.name}</h4>
                                                    <p className="text-[10px] text-gray-400 font-bold truncate uppercase">{p.location}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleShadowBan(p.id)} className={`flex-1 py-3 ${p.isShadowBanned ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-600'} rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition-all`}>
                                                    {p.isShadowBanned ? 'Banned' : 'Shadow Ban'}
                                                </button>
                                                <button className="flex-1 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-indigo-100 transition-all">Profile</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'weddings' && (
                            <motion.div key="weddings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                <div className="space-y-4">
                                    {announcements.length === 0 ? (
                                        <div className="p-20 text-center bg-white rounded-[3rem] border border-dashed border-gray-200">
                                            <Award className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                                            <p className="text-gray-400 font-bold">No pending wedding stories.</p>
                                        </div>
                                    ) : announcements.map(story => (
                                        <div key={story.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="flex items-center gap-6">
                                                <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border-4 border-gray-50 shadow-md">
                                                    <img src={story.image} className="w-full h-full object-cover" />
                                                </div>
                                                <div>
                                                    <p className="font-black text-gray-800 text-sm md:text-xl">{story.coupleNames}</p>
                                                    <p className="text-xs text-gray-400 line-clamp-2 mt-1 font-medium">{story.story}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleUpdateWeddingStatus(story.id, 'approved')} className="p-4 bg-green-50 text-green-600 rounded-2xl hover:bg-green-100 transition-all"><Check className="w-6 h-6" /></button>
                                                <button onClick={() => handleUpdateWeddingStatus(story.id, 'rejected')} className="p-4 bg-red-50 text-red-600 rounded-2xl hover:bg-red-100 transition-all"><X className="w-6 h-6" /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
};
