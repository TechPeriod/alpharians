import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Heart, Sparkles, MessageCircle, Check, X, CheckCheck } from 'lucide-react';
import { dbService, Notification } from '../dbService';

interface NotificationDropdownProps {
    userId: string;
    onNotificationClick?: (notification: Notification) => void;
}

export const NotificationDropdown = ({ userId, onNotificationClick }: NotificationDropdownProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const unreadCount = notifications.filter(n => !n.read).length;

    useEffect(() => {
        if (!userId) return;
        const unsubscribe = dbService.subscribeToNotifications(userId, setNotifications);
        return () => unsubscribe();
    }, [userId]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAllRead = async () => {
        await dbService.markAllNotificationsRead(userId);
    };

    const getNotificationIcon = (type: Notification['type']) => {
        switch (type) {
            case 'like':
                return <Heart className="w-5 h-5 text-pink-500" />;
            case 'superlike':
                return <Sparkles className="w-5 h-5 text-indigo-500" />;
            case 'match':
                return <Heart className="w-5 h-5 text-red-500 fill-red-500" />;
            case 'message':
                return <MessageCircle className="w-5 h-5 text-blue-500" />;
            default:
                return <Bell className="w-5 h-5 text-gray-500" />;
        }
    };

    const formatTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const mins = Math.floor(diff / 60000);
        const hours = Math.floor(mins / 60);
        const days = Math.floor(hours / 24);

        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    return (
        <div ref={dropdownRef} className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-4 text-gray-400 hover:text-indigo-600 rounded-3xl transition-all"
            >
                <Bell className="w-8 h-8 md:w-10 md:h-10" />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        className="absolute right-0 top-full mt-2 w-80 md:w-96 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-[500]"
                    >
                        {/* Header */}
                        <div className="px-6 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-between">
                            <h3 className="text-white font-black text-lg">Notifications</h3>
                            {unreadCount > 0 && (
                                <button
                                    onClick={handleMarkAllRead}
                                    className="text-white/80 hover:text-white text-xs font-bold flex items-center gap-1"
                                >
                                    <CheckCheck className="w-4 h-4" /> Mark all read
                                </button>
                            )}
                        </div>

                        {/* Notification List */}
                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="py-12 px-6 text-center">
                                    <Bell className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                    <p className="text-gray-400 font-bold">No notifications yet</p>
                                    <p className="text-gray-300 text-sm">When someone likes you or sends a message, you'll see it here</p>
                                </div>
                            ) : (
                                notifications.map((notif) => (
                                    <motion.div
                                        key={notif.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        onClick={() => {
                                            dbService.markNotificationRead(notif.id);
                                            onNotificationClick?.(notif);
                                            setIsOpen(false);
                                        }}
                                        className={`flex items-start gap-4 p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-50 transition-colors ${!notif.read ? 'bg-indigo-50/50' : ''
                                            }`}
                                    >
                                        {/* Avatar */}
                                        <div className="relative flex-shrink-0">
                                            {notif.fromUserImage ? (
                                                <img
                                                    src={notif.fromUserImage}
                                                    alt={notif.fromUserName}
                                                    className="w-12 h-12 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center">
                                                    <span className="text-white font-black text-lg">{notif.fromUserName[0]}</span>
                                                </div>
                                            )}
                                            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white shadow flex items-center justify-center">
                                                {getNotificationIcon(notif.type)}
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm ${!notif.read ? 'font-bold text-gray-800' : 'text-gray-600'}`}>
                                                {notif.message}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">{formatTime(notif.timestamp)}</p>
                                        </div>

                                        {/* Unread indicator */}
                                        {!notif.read && (
                                            <div className="w-2 h-2 bg-indigo-500 rounded-full flex-shrink-0 mt-2" />
                                        )}
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
