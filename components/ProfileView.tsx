import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Mail, Smartphone, Video as VideoIcon, MapPin, ShieldCheck, BookOpen, Sparkles, ArrowLeft, CheckCircle2, Check, Ruler, Briefcase, GraduationCap, Baby, Instagram, Linkedin, Heart, Zap, EyeOff, Eye, Church } from 'lucide-react';
import { Badge } from './Badge';
import { Profile } from '../types';
import { DEFAULT_USER_DATA } from '../constants';
import { storageService } from '../storageService';
import { PhotoGallery } from './PhotoGallery';
import { VoiceRecorder } from './VoiceRecorder';
import { dbService } from '../dbService';

interface ProfileViewProps {
    userData: Profile;
    setUserData: (data: Profile) => void;
    isEditing: boolean;
    setIsEditing: (isEditing: boolean) => void;
    onSave: () => void;
    onLogout: () => void;
    isVerifying: boolean;
    setIsVerifying: (isVerifying: boolean) => void;
}

export const ProfileView = ({
    userData,
    setUserData,
    isEditing,
    setIsEditing,
    onSave,
    onLogout,
    isVerifying,
    setIsVerifying
}: ProfileViewProps) => {
    const [uploading, setUploading] = useState(false);

    if (!userData || !userData.verification) return <div className="p-20 text-center font-black text-gray-400">Loading Grace...</div>;

    const verifiedCount = Object.values(userData.verification).filter(Boolean).length;
    const totalSteps = Object.keys(userData.verification).length;
    const progress = (verifiedCount / totalSteps) * 100;

    const verificationMethods = [
        { key: 'photo', icon: Camera, label: 'Photo' },
        { key: 'email', icon: Mail, label: 'Email' },
        { key: 'phone', icon: Smartphone, label: 'Phone' },
        { key: 'video', icon: VideoIcon, label: 'Video' }
    ];

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const url = await storageService.uploadProfileImage(file, userData.id);
            setUserData({ ...userData, images: [url, ...userData.images.slice(1)] });
        } catch (error) {
            alert("Failed to upload image.");
        } finally {
            setUploading(false);
        }
    };

    const handleBoost = async () => {
        await dbService.boostProfile(userData.id);
        setUserData({ ...userData, boostUntil: { toDate: () => new Date(Date.now() + 3600000) } });
    };

    const handleToggleIncognito = async () => {
        const newState = !userData.isIncognito;
        await dbService.toggleIncognito(userData.id, newState);
        setUserData({ ...userData, isIncognito: newState });
    };

    return (
        <div className="pt-4 md:pt-16 px-4 md:px-12 pb-32 md:pb-20 h-full max-w-7xl mx-auto overflow-y-auto">
            <AnimatePresence mode="wait">
                {!isEditing ? (
                    <motion.div key="display" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid lg:grid-cols-12 gap-16">
                        <div className="lg:col-span-5 flex flex-col items-center">
                            <div className="relative group mb-12">
                                <div className="w-64 h-64 md:w-80 md:h-80 rounded-[5rem] overflow-hidden border-[12px] border-white shadow-2xl relative">
                                    <img src={userData.images?.[0] || DEFAULT_USER_DATA.images[0]} alt="Me" className="w-full h-full object-cover" />
                                    {userData.boostUntil && (
                                        <div className="absolute top-4 left-4 bg-yellow-400 text-white p-2 rounded-xl shadow-lg animate-pulse">
                                            <Zap className="w-6 h-6 fill-current" />
                                        </div>
                                    )}
                                </div>
                                <button onClick={() => setIsEditing(true)} className="absolute bottom-4 right-4 bg-indigo-600 text-white p-6 rounded-[2.5rem] border-4 border-white shadow-lg hover:scale-105 transition-transform">
                                    <Camera className="w-8 h-8" />
                                </button>
                            </div>

                            <div className="text-center space-y-4 w-full">
                                <div className="flex flex-wrap justify-center gap-2 mb-6">
                                    {userData.badges?.map((badge: string) => (
                                        <Badge key={badge} type={badge as any} />
                                    ))}
                                </div>
                                <h2 className="text-3xl md:text-5xl font-black text-gray-900 flex items-center justify-center gap-4">{userData.name}, {userData.age}{userData.isVerified && <CheckCircle2 className="w-6 h-6 md:w-10 md:h-10 text-indigo-600" />}</h2>
                                <div className="flex items-center justify-center gap-3 text-gray-500 font-bold text-base uppercase tracking-widest"><MapPin className="w-5 h-5" /> {userData.location}</div>
                            </div>

                            <div className="mt-12 w-full p-10 bg-white rounded-[3.5rem] shadow-2xl border border-indigo-50 relative overflow-hidden">
                                <div className="absolute top-0 left-0 h-2 gradient-primary" style={{ width: `${progress}%` }} />
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h4 className="text-xl font-black text-gray-800">Identity Integrity</h4>
                                        <p className="text-xs text-indigo-400 font-bold uppercase mt-1">{verifiedCount === totalSteps ? 'Fully Sanctuary Verified' : `${verifiedCount}/${totalSteps} Steps Complete`}</p>
                                    </div>
                                    <ShieldCheck className={`w-10 h-10 ${verifiedCount === totalSteps ? 'text-green-500' : 'text-indigo-200'}`} />
                                </div>
                                <div className="grid grid-cols-4 gap-4">
                                    {verificationMethods.map((m) => (
                                        <div key={m.key} className="flex flex-col items-center gap-3">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${userData.verification?.[m.key as keyof typeof userData.verification] ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-gray-50 border-transparent text-gray-300'}`}>
                                                <m.icon className="w-6 h-6" />
                                            </div>
                                            <span className={`text-[9px] font-black uppercase tracking-wider ${userData.verification?.[m.key as keyof typeof userData.verification] ? 'text-indigo-600' : 'text-gray-300'}`}>{m.label}</span>
                                        </div>
                                    ))}
                                </div>
                                {progress < 100 && (
                                    <button onClick={() => setIsVerifying(true)} className="w-full mt-10 py-5 gradient-primary text-white rounded-[1.8rem] font-black uppercase shadow-xl hover:scale-105 transition-all">Strengthen Verification</button>
                                )}
                            </div>

                            <div className="mt-8 w-full space-y-4">
                                <button onClick={handleBoost} className="w-full p-6 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-[2rem] font-black flex items-center justify-center gap-4 shadow-xl hover:scale-[1.02] transition-all">
                                    <Zap className="w-6 h-6 fill-current" /> BOOST VISIBILITY (1 HR)
                                </button>
                                <button onClick={handleToggleIncognito} className={`w-full p-6 ${userData.isIncognito ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-800'} rounded-[2rem] font-black flex items-center justify-center gap-4 transition-all`}>
                                    {userData.isIncognito ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
                                    {userData.isIncognito ? 'DISABLE PRIVACY MODE' : 'ENABLE PRIVACY MODE (INCOGNITO)'}
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-7 space-y-10">
                            <div className="grid grid-cols-2 gap-6">
                                {[
                                    { icon: Briefcase, label: "Occupation", value: userData.occupation },
                                    { icon: GraduationCap, label: "Education", value: userData.education },
                                    { icon: Ruler, label: "Height", value: userData.height },
                                    { icon: Baby, label: "Children", value: userData.children },
                                    { icon: Heart, label: "Status", value: userData.maritalStatus },
                                    { icon: Church, label: "Role", value: userData.churchRole },
                                ].map((item, i) => item.value && (
                                    <div key={i} className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-gray-100 flex items-center gap-3 md:gap-4">
                                        <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-50 rounded-lg md:rounded-xl flex items-center justify-center text-indigo-500 shrink-0"><item.icon className="w-4 h-4 md:w-5 md:h-5" /></div>
                                        <div className="min-w-0"><p className="text-[8px] md:text-[10px] uppercase font-black text-gray-400 truncate">{item.label}</p><p className="font-bold text-gray-800 text-sm md:text-base truncate">{item.value}</p></div>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-white p-16 rounded-[4rem] shadow-2xl border border-gray-100 space-y-12">
                                <div><h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6 flex items-center gap-4"><BookOpen className="w-6 h-6" /> Anchoring Verse</h4><p className="text-3xl text-gray-800 italic font-bold border-l-8 border-indigo-600 pl-8">"{userData.verse}"</p></div>
                                <div><h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6 flex items-center gap-4"><Sparkles className="w-6 h-6" /> My Story</h4><p className="text-gray-700 text-xl">{userData.bio}</p></div>
                            </div>
                            <button onClick={onLogout} className="w-full p-6 bg-red-50 text-red-500 rounded-[2rem] font-black text-xl hover:bg-red-100 transition-all">Sign Out</button>
                            <button onClick={() => setIsEditing(true)} className="w-full p-10 bg-white border-2 border-indigo-50 rounded-[3rem] shadow-xl text-indigo-600 font-black text-2xl hover:bg-indigo-50 transition-all">Edit My Testimony</button>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div key="edit" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto space-y-16 pb-32">
                        <div className="flex items-center justify-between"><button onClick={() => setIsEditing(false)} className="p-4 text-gray-400 hover:text-gray-600 bg-white rounded-3xl shadow-sm"><ArrowLeft className="w-8 h-8" /></button><h3 className="text-4xl font-black text-gray-800">Edit Faith Profile</h3><div className="w-16"></div></div>
                        <div className="bg-white p-16 rounded-[4rem] shadow-2xl border border-gray-100 space-y-16">
                            <PhotoGallery images={userData.images || []} userId={userData.id} onChange={(images) => setUserData({ ...userData, images })} maxPhotos={6} />
                            <VoiceRecorder audioUrl={userData.voiceBioUrl || null} userId={userData.id} onChange={(url) => setUserData({ ...userData, voiceBioUrl: url })} maxDuration={60} />
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Display Name</label><input type="text" value={userData.name} onChange={(e) => setUserData({ ...userData, name: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold focus:ring-8 focus:ring-indigo-50 outline-none transition-all shadow-sm" /></div>
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Age</label><input type="number" value={userData.age} onChange={(e) => setUserData({ ...userData, age: parseInt(e.target.value) || 18 })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold focus:ring-8 focus:ring-indigo-50 outline-none transition-all shadow-sm" /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Location</label><input type="text" value={userData.location} onChange={(e) => setUserData({ ...userData, location: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold focus:ring-8 focus:ring-indigo-50 outline-none transition-all shadow-sm" /></div>
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Gender</label><select value={userData.gender || ''} onChange={(e) => setUserData({ ...userData, gender: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold focus:ring-8 focus:ring-indigo-50 outline-none transition-all shadow-sm appearance-none"><option value="">Select...</option><option value="Male">Male</option><option value="Female">Female</option></select></div>
                            </div>
                            <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Interests</label><input type="text" value={userData.tags?.join(', ') || ''} onChange={(e) => setUserData({ ...userData, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold focus:ring-8 focus:ring-indigo-50 outline-none transition-all shadow-sm" /></div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Occupation</label><input type="text" value={userData.occupation || ''} onChange={(e) => setUserData({ ...userData, occupation: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold outline-none" /></div>
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Education</label><input type="text" value={userData.education || ''} onChange={(e) => setUserData({ ...userData, education: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold outline-none" /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Marital Status</label><select value={userData.maritalStatus || ''} onChange={(e) => setUserData({ ...userData, maritalStatus: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold outline-none"><option value="">Select...</option><option value="Single">Always Single</option><option value="Divorced">Divorced</option><option value="Widowed">Widowed</option></select></div>
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Church Role</label><input type="text" placeholder="e.g. Choir, Deacon" value={userData.churchRole || ''} onChange={(e) => setUserData({ ...userData, churchRole: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold outline-none" /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Bible Version</label><input type="text" placeholder="e.g. KJV, ESV" value={userData.bibleVersion || ''} onChange={(e) => setUserData({ ...userData, bibleVersion: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold outline-none" /></div>
                                <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Personality (MBTI/Enneagram)</label><input type="text" value={userData.personalityType || ''} onChange={(e) => setUserData({ ...userData, personalityType: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-xl font-bold outline-none" /></div>
                            </div>
                            <div className="space-y-4"><label className="text-[10px] uppercase font-black text-gray-400 ml-2">Testimony</label><textarea rows={4} value={userData.bio} onChange={(e) => setUserData({ ...userData, bio: e.target.value })} className="w-full bg-gray-50 border-none rounded-[1.5rem] p-6 text-lg outline-none transition-all shadow-sm resize-none" /></div>
                            <button onClick={onSave} className="w-full gradient-primary text-white py-8 rounded-[3rem] font-black text-3xl shadow-2xl">Update My Walk</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
