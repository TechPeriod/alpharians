import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, Check, Video as VideoIcon, Send, Smile, X, MoreVertical, ShieldAlert, Flag, Ban, Gift as GiftIcon, Calendar as CalendarIcon, ExternalLink, ShieldCheck, Heart, Mic, MicOff } from 'lucide-react';
import { Profile, ChatMessage, dbService } from '../dbService';
import EmojiPicker, { EmojiClickData, Theme } from 'emoji-picker-react';
import { motion, AnimatePresence } from 'framer-motion';
import { VIRTUAL_GIFTS, DATE_VENUES } from '../constants';

import { playNotificationSound } from '../utils/sounds';

interface MessagesViewProps {
    activeChat: Profile | null;
    setActiveChat: (profile: Profile | null) => void;
    chatHistories: Record<string, ChatMessage[]>;
    userData: any;
    messageInput: string;
    setMessageInput: (text: string) => void;
    sendMessage: (text: string) => void;
    matches: Profile[];
    setIsCalling: (profile: Profile | null) => void;
    onBlockUser: (profile: Profile) => void;
    onReportUser: (profile: Profile, reason: string) => void;
}

export const MessagesView = ({
    activeChat,
    setActiveChat,
    chatHistories,
    userData,
    messageInput,
    setMessageInput,
    sendMessage,
    matches,
    setIsCalling,
    onBlockUser,
    onReportUser
}: MessagesViewProps) => {
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showSafetyMenu, setShowSafetyMenu] = useState(false);
    const [showGiftPicker, setShowGiftPicker] = useState(false);
    const [showAffiliateVenues, setShowAffiliateVenues] = useState(false);
    const [unblurredMessages, setUnblurredMessages] = useState<Set<string>>(new Set());
    const [typingStatus, setTypingStatus] = useState<any>({});
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const recorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<any>(null);

    // Scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistories, activeChat]);

    useEffect(() => {
        if (activeChat && userData?.id) {
            const chatId = dbService.getChatId(userData.id, activeChat.id);
            const unsubscribe = dbService.subscribeToTypingStatus(chatId, (status) => {
                setTypingStatus(status);
            });

            // Mark as read when entering chat
            dbService.markMessagesAsRead(userData.id, activeChat.id);

            return () => unsubscribe();
        }
    }, [activeChat, userData?.id]);

    const handleTyping = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setMessageInput(e.target.value);
        if (activeChat && userData?.id) {
            const chatId = dbService.getChatId(userData.id, activeChat.id);
            dbService.setTypingStatus(chatId, userData.id, e.target.value.length > 0);
        }
    };

    // Close emoji picker when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleEmojiClick = (emojiData: EmojiClickData) => {
        setMessageInput(messageInput + emojiData.emoji);
    };

    const handleSendGift = async (gift: any) => {
        if (!activeChat) return;
        await dbService.sendGift(userData.id, activeChat.id, gift);
        setShowGiftPicker(false);
        playNotificationSound('message');
    };

    const handleSendDateRequest = async () => {
        if (!activeChat) return;
        await dbService.sendDateRequest(userData.id, activeChat.id);
        setShowAffiliateVenues(true);
    };

    const toggleBlur = (msgId: string) => {
        const next = new Set(unblurredMessages);
        if (next.has(msgId)) next.delete(msgId);
        else next.add(msgId);
        setUnblurredMessages(next);
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            recorderRef.current = recorder;
            chunksRef.current = [];

            recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
            recorder.onstop = async () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                // We'd upload here if we had the service ready, but let's just mock for now
                // await dbService.sendVoiceMessage(...)
                console.log("Voice message ready", blob);
                playNotificationSound('message');
            };

            recorder.start();
            setIsRecording(true);
            setRecordingTime(0);
            timerRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
        } catch (e) {
            console.error("Recording failed", e);
        }
    };

    const stopRecording = () => {
        if (recorderRef.current && isRecording) {
            recorderRef.current.stop();
            recorderRef.current.stream.getTracks().forEach(t => t.stop());
            setIsRecording(false);
            clearInterval(timerRef.current);
        }
    };

    if (activeChat) {
        const history = chatHistories[activeChat.id] || [];
        return (
            <div className="h-full flex flex-col bg-white md:border-l md:border-r max-w-6xl mx-auto shadow-2xl shrink-0">
                {/* Header */}
                <div className="flex items-center justify-between p-6 md:p-10 bg-white border-b z-30 sticky top-0 shadow-sm shrink-0">
                    <div className="flex items-center gap-4 md:gap-8">
                        <button onClick={() => setActiveChat(null)} className="p-3 md:p-4 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full">
                            <ArrowLeft className="w-6 h-6 md:w-8 md:h-8" />
                        </button>
                        <div className="relative">
                            <img src={activeChat.images[0]} alt={activeChat.name} className="w-12 h-12 md:w-16 md:h-16 rounded-[1.5rem] md:rounded-[2rem] object-cover border-2 border-indigo-50" />
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 md:w-6 md:h-6 bg-green-500 rounded-full border-2 md:border-4 border-white shadow-md" />
                        </div>
                        <div>
                            <h4 className="font-black text-gray-800 flex items-center gap-2 md:gap-3 text-sm md:text-2xl">
                                {activeChat.name} {activeChat.isVerified && <CheckCircle2 className="w-4 h-4 md:w-6 md:h-6 text-indigo-500" />}
                            </h4>
                            <p className="text-xs text-gray-400 font-bold">Tap to view profile</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 md:gap-5">
                        <button onClick={() => setIsCalling(activeChat)} className="w-12 h-12 md:w-16 md:h-16 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center bg-indigo-50 text-indigo-600 hover:scale-110 shadow-sm transition-all"><VideoIcon className="w-6 h-6 md:w-8 md:h-8" /></button>
                        <div className="relative">
                            <button onClick={() => setShowSafetyMenu(!showSafetyMenu)} className="w-12 h-12 md:w-16 md:h-16 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center bg-gray-50 text-gray-400 hover:text-gray-600 shadow-sm transition-all"><MoreVertical className="w-6 h-6 md:w-8 md:h-8" /></button>
                            {showSafetyMenu && (
                                <div className="absolute top-full right-0 mt-4 w-72 bg-white rounded-[2rem] shadow-2xl border border-gray-100 py-6 px-4 z-50">
                                    <h5 className="px-6 text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Safety & Privacy</h5>
                                    <button onClick={() => { onBlockUser(activeChat); setShowSafetyMenu(false); }} className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl hover:bg-red-50 text-red-600 transition-colors"><Ban className="w-5 h-5" /><div className="text-left"><p className="font-black text-sm">Block {activeChat.name}</p><p className="text-[10px] font-bold opacity-70">Prevent all future contact</p></div></button>
                                    <button onClick={() => { const reason = window.prompt("Reason?"); if (reason) onReportUser(activeChat, reason); setShowSafetyMenu(false); }} className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl hover:bg-orange-50 text-orange-600 transition-colors"><Flag className="w-5 h-5" /><div className="text-left"><p className="font-black text-sm">Report Profile</p><p className="text-[10px] font-bold opacity-70">Confidential safety report</p></div></button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 md:p-12 space-y-6 md:space-y-10 no-scrollbar">
                    {history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center mb-6"><Send className="w-10 h-10 text-indigo-400" /></div>
                            <h4 className="text-xl font-black text-gray-800 mb-2">Start the Conversation</h4>
                            <p className="text-gray-500">Send a message to begin your connection with {activeChat.name}</p>
                        </div>
                    ) : (
                        history.map((msg) => {
                            const isDateRequest = (msg as any).type === 'date_request';
                            const gift = (msg as any).gift;
                            const isSensitive = msg.text.toLowerCase().includes('http') || msg.text.length > 500;
                            const isBlurred = isSensitive && !unblurredMessages.has(msg.id) && msg.senderId !== userData.id;

                            return (
                                <div key={msg.id} className={`flex ${msg.senderId === userData.id ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`relative p-5 md:p-8 rounded-[2rem] md:rounded-[3rem] max-w-[80%] md:max-w-[60%] text-base md:text-xl font-medium shadow-md ${msg.senderId === userData.id ? 'bg-indigo-600 text-white rounded-br-lg shadow-indigo-100' : 'bg-white text-gray-800 border border-gray-100 rounded-bl-lg'} ${isBlurred ? 'overflow-hidden' : ''}`}>
                                        {isBlurred && (
                                            <div onClick={() => toggleBlur(msg.id)} className="absolute inset-0 bg-white/40 backdrop-blur-xl z-20 flex flex-col items-center justify-center cursor-pointer p-10 text-center">
                                                <ShieldAlert className="w-12 h-12 text-orange-500 mb-4" />
                                                <p className="text-sm font-black text-gray-800">Sensitive Content Filtered</p>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase mt-2">Tap to view</p>
                                            </div>
                                        )}
                                        {gift ? (
                                            <div className="flex flex-col items-center gap-4 py-4">
                                                <span className="text-6xl">{gift.icon}</span>
                                                <span className="text-xs font-black uppercase tracking-widest opacity-80">{gift.name} Sent</span>
                                            </div>
                                        ) : isDateRequest ? (
                                            <div className="flex flex-col gap-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center"><Heart className="w-8 h-8 text-white fill-current" /></div>
                                                    <div><p className="font-black text-2xl tracking-tight leading-none">Let's go for a date!</p><p className="text-xs opacity-80 font-bold uppercase mt-2">Sent via AlphaDate Scheduler</p></div>
                                                </div>
                                                {msg.senderId !== userData.id && (
                                                    <div className="flex gap-4">
                                                        <button className="flex-1 py-4 bg-white text-indigo-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-50 transition-colors">Yes, I'd Love to!</button>
                                                        <button className="flex-1 py-4 bg-white/10 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white/20 transition-colors">Maybe Later</button>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            msg.text
                                        )}
                                        {msg.senderId === userData.id && (
                                            <div className="absolute -bottom-6 right-2 flex items-center gap-1">
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${msg.read ? 'text-indigo-500' : 'text-gray-300'}`}>
                                                    {msg.read ? 'Seen' : 'Delivered'}
                                                </span>
                                                {msg.read ? <CheckCircle2 className="w-3 h-3 text-indigo-500" /> : <Check className="w-3 h-3 text-gray-300" />}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                    {activeChat && typingStatus[activeChat.id] && (
                        <div className="flex justify-start">
                            <div className="bg-gray-100 p-4 rounded-[1.5rem] flex gap-1">
                                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-3 md:p-8 bg-white flex flex-col gap-4 border-t shrink-0 relative">
                    <AnimatePresence>
                        {showGiftPicker && (
                            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="bg-white rounded-[3rem] shadow-2xl border border-gray-100 p-8 z-50">
                                <div className="flex justify-between items-center mb-6">
                                    <h5 className="text-xl font-black text-gray-800">Select virtual gift</h5>
                                    <button onClick={() => setShowGiftPicker(false)}><X /></button>
                                </div>
                                <div className="grid grid-cols-5 gap-4">
                                    {VIRTUAL_GIFTS.map(gift => (
                                        <button key={gift.id} onClick={() => handleSendGift(gift)} className="flex flex-col items-center gap-2 p-4 hover:bg-indigo-50 rounded-2xl transition-all">
                                            <span className="text-4xl">{gift.icon}</span>
                                            <span className="text-[10px] font-black uppercase text-gray-400">{gift.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                        {showAffiliateVenues && (
                            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="bg-white rounded-[3rem] shadow-2xl border border-gray-100 p-8 z-50">
                                <div className="flex justify-between items-center mb-6">
                                    <h5 className="text-xl font-black text-gray-800">Plan your date night</h5>
                                    <button onClick={() => setShowAffiliateVenues(false)}><X /></button>
                                </div>
                                <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
                                    {DATE_VENUES.map(venue => (
                                        <div key={venue.id} className="flex-shrink-0 w-64 bg-gray-50 rounded-[2rem] overflow-hidden border border-gray-100">
                                            <img src={venue.image} className="h-32 w-full object-cover" />
                                            <div className="p-5">
                                                <h6 className="font-black text-gray-800 mb-1">{venue.name}</h6>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase mb-4">{venue.type}</p>
                                                <a href={venue.affiliateLink} target="_blank" rel="noopener noreferrer" className="w-full py-3 bg-white border border-indigo-100 text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-50 transition-all"><ExternalLink className="w-3 h-3" /> Book Now</a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="flex items-center gap-2 md:gap-4">
                        <div className="flex gap-1 md:gap-2">
                            <button onClick={() => setShowGiftPicker(!showGiftPicker)} className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all ${showGiftPicker ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`} title="Send Gift"><GiftIcon className="w-5 h-5" /></button>
                            <button onClick={handleSendDateRequest} className="w-10 h-10 md:w-12 md:h-12 bg-gray-50 text-gray-400 hover:bg-indigo-100 hover:text-indigo-600 rounded-full flex items-center justify-center transition-all" title="Request Date"><CalendarIcon className="w-5 h-5" /></button>
                        </div>
                        <div className="flex-1 relative flex items-center gap-2 md:gap-4">
                            <div className="relative" ref={emojiPickerRef}>
                                <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all shrink-0 ${showEmojiPicker ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}>{showEmojiPicker ? <X className="w-5 h-5" /> : <Smile className="w-5 h-5" />}</button>
                                {showEmojiPicker && (
                                    <div className="absolute bottom-16 left-0 z-50"><EmojiPicker onEmojiClick={handleEmojiClick} theme={Theme.LIGHT} width={280} height={350} /></div>
                                )}
                            </div>

                            {isRecording ? (
                                <div className="flex-1 bg-red-50 rounded-[2rem] py-2 md:py-4 px-6 flex items-center justify-between animate-pulse">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-red-500" />
                                        <span className="text-red-600 font-bold text-sm tracking-widest">{Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}</span>
                                    </div>
                                    <button onClick={stopRecording} className="text-red-600 font-black text-xs uppercase tracking-widest">Stop</button>
                                </div>
                            ) : (
                                <input type="text" value={messageInput} onChange={handleTyping} onBlur={() => activeChat && userData && dbService.setTypingStatus(dbService.getChatId(userData.id, activeChat.id), userData.id, false)} onKeyDown={(e) => e.key === 'Enter' && messageInput.trim() && sendMessage(messageInput)} placeholder="Type a message..." className="flex-1 bg-gray-50 rounded-[2rem] py-2.5 md:py-5 px-5 md:px-8 text-sm md:text-lg focus:ring-4 focus:ring-indigo-50 outline-none" />
                            )}

                            <div className="flex gap-1 md:gap-2">
                                <button onClick={isRecording ? stopRecording : startRecording} className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all shrink-0 ${isRecording ? 'bg-red-600 text-white animate-pulse' : 'bg-gray-50 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600'}`}>
                                    {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                                </button>
                                <button onClick={() => messageInput.trim() && sendMessage(messageInput)} disabled={!messageInput.trim()} className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all shrink-0 ${messageInput.trim() ? 'gradient-primary text-white shadow-lg' : 'bg-gray-50 text-gray-300'}`}><Send className="w-5 h-5" /></button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-8 md:pt-16 px-6 md:px-12 h-full max-w-7xl mx-auto overflow-y-auto pb-32">
            <h3 className="text-4xl md:text-5xl font-black text-gray-800 mb-12 md:mb-16">Messages</h3>
            {matches.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-32 h-32 rounded-full bg-indigo-50 flex items-center justify-center mb-8"><Send className="w-14 h-14 text-indigo-400" /></div>
                    <h4 className="text-2xl font-black text-gray-800 mb-4">No Matches Yet</h4>
                    <p className="text-gray-500 max-w-md">Connect with users to message them.</p>
                </div>
            ) : (
                <>
                    <div className="flex gap-6 md:gap-10 overflow-x-auto pb-8 no-scrollbar mb-8">
                        {matches.map((m) => (
                            <div key={m.id} onClick={() => setActiveChat(m)} className="flex flex-col items-center gap-3 flex-shrink-0 cursor-pointer group">
                                <div className="w-20 h-20 md:w-28 md:h-28 rounded-full p-1 bg-gradient-to-br from-indigo-500 to-purple-500 group-hover:scale-105 transition-transform"><img src={m.images[0]} alt={m.name} className="w-full h-full rounded-full object-cover border-2 border-white" /></div>
                                <span className="text-sm font-bold text-gray-700">{m.name.split(' ')[0]}</span>
                            </div>
                        ))}
                    </div>
                    <div className="space-y-4">
                        {matches.map((m) => {
                            const lastMessage = chatHistories[m.id]?.[chatHistories[m.id]?.length - 1];
                            return (
                                <div key={m.id} onClick={() => setActiveChat(m)} className="flex items-center gap-4 p-4 bg-white rounded-[2rem] shadow-sm border border-gray-100 cursor-pointer hover:shadow-md hover:border-indigo-100 transition-all">
                                    <div className="relative"><img src={m.images[0]} alt={m.name} className="w-16 h-16 rounded-[1.5rem] object-cover" /><div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" /></div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1"><h4 className="font-black text-gray-800 text-lg">{m.name}</h4>{lastMessage && <span className="text-xs text-gray-400">{new Date(lastMessage.timestamp).toLocaleDateString()}</span>}</div>
                                        <p className="text-gray-500 text-sm truncate">{lastMessage?.text || 'Start a conversation...'}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
};
