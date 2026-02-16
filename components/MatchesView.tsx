import React from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Video, CheckCircle2, Sparkles, Users, UserPlus, X, Check } from 'lucide-react';
import { Profile } from '../types';

interface MatchesViewProps {
    matches: Profile[];
    receivedRequests: Profile[];
    setActiveChat: (profile: Profile) => void;
    setActiveTab: (tab: string) => void;
    setIsCalling: (profile: Profile | null) => void;
    onAcceptRequest: (profile: Profile) => void;
    onRejectRequest: (profile: Profile) => void;
}

export const MatchesView = ({ matches, receivedRequests, setActiveChat, setActiveTab, setIsCalling, onAcceptRequest, onRejectRequest }: MatchesViewProps) => {
    if (matches.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-pink-100 to-indigo-100 flex items-center justify-center mb-8">
                    <Heart className="w-16 h-16 text-indigo-400" />
                </div>
                <h3 className="text-3xl font-black text-gray-800 mb-4">No Matches Yet</h3>
                <p className="text-gray-500 max-w-md mb-8">
                    When you and another person both like each other, you'll see them here. Keep swiping!
                </p>
                <button 
                    onClick={() => setActiveTab('discover')}
                    className="px-8 py-4 gradient-primary text-white font-black rounded-full shadow-lg hover:scale-105 transition-transform"
                >
                    Start Discovering
                </button>
            </div>
        );
    }

    return (
        <div className="pt-8 md:pt-16 px-6 md:px-12 pb-32 h-full max-w-7xl mx-auto overflow-y-auto">
            {/* Connection Requests Section */}
            {receivedRequests.length > 0 && (
                <div className="mb-12">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-2xl font-black text-gray-800 mb-2">Connection Requests</h3>
                            <p className="text-gray-500 font-bold flex items-center gap-2">
                                <UserPlus className="w-4 h-4" /> {receivedRequests.length} pending request{receivedRequests.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                        {receivedRequests.map((request, index) => (
                            <motion.div
                                key={request.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-white rounded-[2rem] overflow-hidden shadow-lg border border-gray-100 group hover:shadow-xl transition-all"
                            >
                                <div className="relative aspect-[3/4]">
                                    <img 
                                        src={request.images[0]} 
                                        alt={request.name} 
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                    
                                    {/* Request info overlay */}
                                    <div className="absolute bottom-0 left-0 right-0 p-4">
                                        <h4 className="text-lg font-black text-white flex items-center gap-2">
                                            {request.name}, {request.age}
                                            {request.isVerified && <CheckCircle2 className="w-3 h-3 text-indigo-400" />}
                                        </h4>
                                        <p className="text-white/70 text-xs font-bold truncate">{request.church}</p>
                                    </div>

                                    {/* Request badge */}
                                    <div className="absolute top-4 left-4">
                                        <div className="px-3 py-1 bg-indigo-600 text-white rounded-full font-black text-xs flex items-center gap-1">
                                            <UserPlus className="w-3 h-3" />
                                            Request
                                        </div>
                                    </div>
                                </div>

                                {/* Accept/Reject buttons */}
                                <div className="p-3 flex gap-2">
                                    <button
                                        onClick={() => onRejectRequest(request)}
                                        className="flex-1 py-2 bg-red-50 text-red-600 rounded-xl font-black text-xs hover:bg-red-100 transition-colors flex items-center justify-center"
                                    >
                                        <X className="w-3 h-3 mr-1" />
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => onAcceptRequest(request)}
                                        className="flex-1 py-2 bg-green-50 text-green-600 rounded-xl font-black text-xs hover:bg-green-100 transition-colors flex items-center justify-center"
                                    >
                                        <Check className="w-3 h-3 mr-1" />
                                        Accept
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Matches Section */}
            <div className="flex items-center justify-between mb-12">
                <div>
                    <h3 className="text-4xl md:text-5xl font-black text-gray-800 mb-2">Your Matches</h3>
                    <p className="text-gray-500 font-bold flex items-center gap-2">
                        <Users className="w-4 h-4" /> {matches.length} connection{matches.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <div className="px-6 py-3 bg-gradient-to-r from-pink-500 to-indigo-500 text-white rounded-full font-black text-sm shadow-lg">
                    <Sparkles className="w-4 h-4 inline mr-2" />
                    {matches.length} Match{matches.length !== 1 ? 'es' : ''}
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {matches.map((match, index) => (
                    <motion.div
                        key={match.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-white rounded-[2rem] overflow-hidden shadow-lg border border-gray-100 group hover:shadow-xl transition-all"
                    >
                        <div className="relative aspect-[3/4]">
                            <img 
                                src={match.images[0]} 
                                alt={match.name} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            
                            {/* Match info overlay */}
                            <div className="absolute bottom-0 left-0 right-0 p-4">
                                <h4 className="text-xl font-black text-white flex items-center gap-2">
                                    {match.name}, {match.age}
                                    {match.isVerified && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                                </h4>
                                <p className="text-white/70 text-sm font-bold truncate">{match.church}</p>
                            </div>

                            {/* Action buttons */}
                            <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => { setActiveChat(match); setActiveTab('messages'); }}
                                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                                >
                                    <MessageCircle className="w-5 h-5 text-indigo-600" />
                                </button>
                                <button
                                    onClick={() => setIsCalling(match)}
                                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                                >
                                    <Video className="w-5 h-5 text-green-600" />
                                </button>
                            </div>
                        </div>

                        {/* Bottom action bar */}
                        <div className="p-4 flex items-center justify-between">
                            <button
                                onClick={() => { setActiveChat(match); setActiveTab('messages'); }}
                                className="flex-1 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-black text-sm hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
                            >
                                <MessageCircle className="w-4 h-4" />
                                Message
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};
