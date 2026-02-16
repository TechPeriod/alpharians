import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Heart, X, MessageCircle, User, Church, BookOpen, Sparkles, Bell,
  Settings, ChevronRight, Star, CheckCircle2, Send, ArrowLeft,
  Camera, MapPin, Quote, Share2, Copy, ExternalLink, Edit3, Check,
  Info, Tag, Search, Filter, ShieldCheck, Zap, Loader2, SlidersHorizontal,
  Video, Mic, MicOff, VideoOff, PhoneOff, MoreVertical, Plus, LogOut,
  Tv, Play, Clock, ThumbsUp, Medal, Award, Globe, Mail, Smartphone,
  Video as VideoIcon, Lock, Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { dbService, Profile, ChatMessage } from './dbService';
import { authService } from './authService';
import { AuthView } from './AuthView';
import { User as FirebaseUser } from 'firebase/auth';

import { DiscoverView } from './components/DiscoverView';
import { SpiritualView } from './components/SpiritualView';
import { AlphaHourView } from './components/AlphaHourView';
import { MessagesView } from './components/MessagesView';
import { ProfileView } from './components/ProfileView';
import { MatchesView } from './components/MatchesView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { AdminView } from './components/AdminView';
import { playNotificationSound, initializeAudio } from './utils/sounds';

type AppView = 'discover' | 'spiritual' | 'alpha-hour' | 'messages' | 'profile' | 'matches' | 'announcements' | 'admin';
import { DiscoveryFilters, defaultFilters } from './components/FilterModal';
import { DEFAULT_USER_DATA, MOCK_PROFILES, ALPHA_HOUR_VIDEOS, SPIRITUAL_TAGS } from './constants';
import { AlphaVideo } from './types';

// --- Global Error Handling ---
window.onerror = (msg, url, lineNo, columnNo, error) => {
  console.error("Global Error:", msg, error);
  document.body.innerHTML = `<div style="padding: 20px; color: red;"><h1>Critical Error</h1><p>${msg}</p><pre>${error?.stack}</pre></div>`;
  return false;
};

// --- AI Service ---

  // Initialize AI service only if API key is available
  const ai = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'PLACEHOLDER_API_KEY'
    ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
    : null;

async function getSpiritualIcebreaker(): Promise<string> {
  if (!ai) {
    return "What's a verse that has been speaking to you lately?";
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate a thoughtful, engaging spiritual icebreaker for a Christian dating app. It should be a single creative question that helps two people connect on a deeper level beyond surface-level small talk. Format as a short sentence.",
    });
    return response.text || "What's a verse that has been speaking to you lately?";
  } catch (error) {
    console.warn('AI service unavailable, using fallback:', error);
    return "What's a verse that has been speaking to you lately?";
  }
}

async function getQuickReplies(lastMessage: string): Promise<string[]> {
  if (!ai) {
    return ["God bless you!", "Have a blessed day", "That's wonderful!"];
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The following is the last message received in a Christian dating app: "${lastMessage}". Generate 3 very short (under 6 words each), warm, and faith-aligned quick reply suggestions.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });
    try {
      return JSON.parse(response.text) as string[];
    } catch (e) {
      return ["God bless you!", "Have a blessed day", "That's wonderful!"];
    }
  } catch (error) {
    console.warn('AI service unavailable, using fallback:', error);
    return ["God bless you!", "Have a blessed day", "That's wonderful!"];
  }
}

// --- Components ---

const Toast = ({ message }: { message: string }) => (
  <motion.div
    initial={{ y: -50, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    exit={{ y: -50, opacity: 0 }}
    className="fixed top-20 left-1/2 -translate-x-1/2 z-[500] bg-white/90 backdrop-blur-xl border border-indigo-100 shadow-2xl px-6 py-3 rounded-full flex items-center gap-3"
  >
    <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center">
      <Check className="w-4 h-4 text-white" />
    </div>
    <span className="text-sm font-bold text-gray-800 tracking-tight">{message}</span>
  </motion.div>
);

const VideoCallModal = ({ profile, onClose }: { profile: Profile; onClose: () => void }) => {
  const [callStatus, setCallStatus] = useState<'connecting' | 'active'>('connecting');
  const [localVideo, setLocalVideo] = useState<string | null>(null);
  const [remoteVideo, setRemoteVideo] = useState<string | null>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        });
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        
        // Simulate connection
        setTimeout(() => {
          setCallStatus('active');
          setRemoteVideo(profile.images[0]); // Use profile image as "remote video" for demo
        }, 2500);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setCallStatus('active'); // Still show interface even if camera fails
      }
    };

    startVideo();

    return () => {
      // Cleanup streams
      if (localVideoRef.current?.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleVideo = () => {
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  return (
    <motion.div
      initial={{ scale: 1.1, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      className="fixed inset-0 z-[600] bg-black flex flex-col overflow-hidden"
    >
      {/* Remote Video/Profile */}
      <div className="absolute inset-0">
        {remoteVideo ? (
          <img 
            src={remoteVideo} 
            alt={profile.name} 
            className="w-full h-full object-cover transition-all duration-700" 
          />
        ) : (
          <div className="w-full h-full bg-gray-900 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-4">
                <User className="w-12 h-12 text-gray-600" />
              </div>
              <p className="text-white font-black">Connecting...</p>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
      </div>

      {/* Local Video */}
      <div className="absolute top-4 right-4 w-24 h-24 md:w-32 md:h-32 rounded-2xl overflow-hidden shadow-2xl border-2 border-white">
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
        />
      </div>

      {/* User Info */}
      <div className="relative z-10 p-12 md:p-20 flex flex-col items-center text-center">
        <h2 className="text-2xl md:text-4xl font-black text-white flex items-center gap-4 text-center heading-font italic">
          {profile.name} {profile.isVerified && <CheckCircle2 className="w-6 h-6 md:w-10 md:h-10 text-indigo-400" />}
        </h2>
        {callStatus === 'active' && (
          <div className="flex items-center gap-3 mt-4">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.6)]" />
            <span className="text-xs md:text-sm font-black text-gray-200 uppercase tracking-widest">
              In Communion
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="absolute bottom-8 left-0 right-0 px-8 flex items-center justify-center gap-4 md:gap-8 z-10">
        <button 
          onClick={toggleVideo}
          className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center transition-all ${
            isVideoEnabled ? 'bg-gray-800 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {isVideoEnabled ? <VideoOff className="w-6 h-6 md:w-8 md:h-8" /> : <Video className="w-6 h-6 md:w-8 md:h-8" />}
        </button>
        
        <button 
          onClick={toggleAudio}
          className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center transition-all ${
            isAudioEnabled ? 'bg-gray-800 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {isAudioEnabled ? <MicOff className="w-6 h-6 md:w-8 md:h-8" /> : <Mic className="w-6 h-6 md:w-8 md:h-8" />}
        </button>
        
        <button 
          onClick={onClose} 
          className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-red-600 flex items-center justify-center text-white shadow-2xl hover:scale-110 active:scale-95 transition-all"
        >
          <PhoneOff className="w-8 h-8 md:w-12 md:h-12" strokeWidth={3} />
        </button>
      </div>
    </motion.div>
  );
};

const VerificationModal = ({ statuses, onUpdate, onClose }: { statuses: Record<string, boolean>, onUpdate: (key: string, val: boolean) => void, onClose: () => void }) => {
  const [activeStep, setActiveStep] = useState<string | null>(null);

  const steps = [
    { key: 'photo', icon: Camera, label: 'Identity Selfie', desc: 'AI scan to match your photos' },
    { key: 'email', icon: Mail, label: 'Email Confirm', desc: 'Secure your spiritual journey' },
    { key: 'phone', icon: Smartphone, label: 'Phone Linking', desc: 'Two-factor faith protection' },
    { key: 'video', icon: VideoIcon, label: 'Intro Video', desc: 'Share your 15s testimony' },
  ];

  const handleStepComplete = (key: string) => {
    onUpdate(key, true);
    setActiveStep(null);
  };

  return (
    <div className="fixed inset-0 z-[700] flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-indigo-900/60 backdrop-blur-md" />
      <motion.div initial={{ scale: 0.9, y: 20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, y: 20, opacity: 0 }} className="relative bg-white w-full max-w-lg rounded-[3.5rem] overflow-hidden shadow-2xl">
        <div className="p-12">
          {!activeStep ? (
            <>
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-indigo-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="w-10 h-10 text-indigo-600" />
                </div>
                <h3 className="text-3xl font-black text-gray-800">Verification Center</h3>
                <p className="text-gray-500 mt-2">Build trust within the Alpha community</p>
              </div>
              <div className="space-y-4">
                {steps.map((step) => (
                  <button
                    key={step.key}
                    disabled={statuses[step.key]}
                    onClick={() => setActiveStep(step.key)}
                    className={`w-full p-6 rounded-[2rem] border-2 flex items-center gap-6 transition-all ${statuses[step.key] ? 'bg-green-50 border-green-100 opacity-60' : 'bg-white border-gray-100 hover:border-indigo-100 hover:shadow-lg'}`}
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${statuses[step.key] ? 'bg-green-100 text-green-600' : 'bg-indigo-50 text-indigo-600'}`}>
                      {statuses[step.key] ? <Check className="w-6 h-6" strokeWidth={3} /> : <step.icon className="w-6 h-6" />}
                    </div>
                    <div className="text-left flex-1">
                      <p className="font-black text-gray-800">{step.label}</p>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{step.desc}</p>
                    </div>
                    {!statuses[step.key] && <ChevronRight className="w-5 h-5 text-gray-300" />}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-10">
              <div className="w-full aspect-square bg-gray-900 rounded-[3rem] mb-8 relative border-4 border-indigo-100 flex items-center justify-center overflow-hidden">
                {activeStep === 'photo' && <Camera className="w-16 h-16 text-white/20" />}
                {activeStep === 'email' && <Mail className="w-16 h-16 text-white/20" />}
                {activeStep === 'phone' && <Smartphone className="w-16 h-16 text-white/20" />}
                {activeStep === 'video' && <VideoIcon className="w-16 h-16 text-white/20" />}
                <div className="absolute inset-0 border-2 border-indigo-500/30 rounded-[3rem] animate-pulse" />
              </div>
              <h3 className="text-2xl font-black text-gray-800 mb-2 uppercase tracking-tight">Active Step: {activeStep}</h3>
              <p className="text-gray-500 mb-10">Please complete the prompt to verify your account integrity.</p>
              <div className="flex gap-4">
                <button onClick={() => setActiveStep(null)} className="flex-1 py-5 rounded-[1.5rem] font-black text-gray-400 hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={() => handleStepComplete(activeStep)} className="flex-1 gradient-primary text-white py-5 rounded-[1.5rem] font-black shadow-xl">Complete Step</button>
              </div>
            </div>
          )}
        </div>
        <button onClick={onClose} className="absolute top-8 right-8 p-2 text-gray-300 hover:text-gray-500"><X className="w-6 h-6" /></button>
      </motion.div>
    </div>
  );
};

const Sidebar = ({ activeTab, setActiveTab, matchCount }: { activeTab: string; setActiveTab: (t: string) => void; matchCount: number }) => {
  const menuItems = [
    { id: 'discover', icon: Sparkles, label: 'Discover', badge: 0 },
    { id: 'matches', icon: Heart, label: 'Matches', badge: matchCount },
    { id: 'messages', icon: MessageCircle, label: 'Messages', badge: 0 },
    { id: 'spiritual', icon: BookOpen, label: 'Daily Word', badge: 0 },
    { id: 'announcements', icon: Award, label: 'Weddings', badge: 0 },
    { id: 'alphahour', icon: Tv, label: 'Alpha Hour', badge: 0 },
    { id: 'profile', icon: User, label: 'Profile', badge: 0 },
  ];

  return (
    <div className="hidden md:flex flex-col w-20 lg:w-64 bg-white border-r h-full py-6 lg:py-8 px-3 lg:px-6 shrink-0">
      <div className="flex items-center gap-2 lg:gap-4 mb-8 lg:mb-12 lg:px-2">
        <div className="w-8 h-8 lg:w-12 lg:h-12 rounded-xl lg:rounded-3xl gradient-primary flex items-center justify-center shadow-lg">
          <Zap className="text-white w-4 h-4 lg:w-7 lg:h-7" />
        </div>
        <h1 className="hidden lg:block text-xl font-black text-indigo-600 tracking-tighter uppercase">ALPHA</h1>
      </div>

      <nav className="flex-1 space-y-2 lg:space-y-3">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-2 lg:gap-4 p-3 lg:p-4 rounded-xl lg:rounded-[1.5rem] transition-all group ${activeTab === item.id ? 'gradient-primary text-white shadow-lg scale-105' : 'text-gray-400 hover:bg-indigo-50 hover:text-indigo-600'}`}
          >
            <item.icon className={`w-5 h-5 lg:w-7 lg:h-7 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
            <span className={`hidden lg:block font-black text-sm tracking-tight`}>{item.label}</span>
            {item.badge > 0 && (
              <span className="ml-auto bg-pink-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-2 lg:space-y-3">
        <button className="w-full flex items-center gap-2 lg:gap-4 p-3 lg:p-4 rounded-xl lg:rounded-[1.5rem] text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all group">
          <LogOut className="w-5 h-5 lg:w-7 lg:h-7 group-hover:rotate-12" />
          <span className="hidden lg:block font-black text-sm">Leave</span>
        </button>
      </div>
    </div>
  );
};

const MobileNavigation = ({ activeTab, setActiveTab, matchCount, onShowMore }: {
  activeTab: string;
  setActiveTab: (t: string) => void;
  matchCount: number;
  onShowMore: () => void;
}) => {
  const menuItems = [
    { id: 'discover', icon: Sparkles, badge: 0 },
    { id: 'matches', icon: Heart, badge: matchCount },
    { id: 'messages', icon: MessageCircle, badge: 0 },
    { id: 'profile', icon: User, badge: 0 },
  ];

  return (
    <nav className="md:hidden h-16 bg-white/95 backdrop-blur-2xl border-t flex items-center justify-around px-2 pb-1 z-[200] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] shrink-0">
      {menuItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`relative p-2 rounded-xl transition-all ${activeTab === item.id ? 'text-indigo-600' : 'text-gray-300'}`}
        >
          <item.icon className={`w-6 h-6 ${activeTab === item.id ? 'scale-110' : ''}`} strokeWidth={activeTab === item.id ? 2.5 : 2} />
          {item.badge > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-pink-500 text-white text-[8px] font-black rounded-full flex items-center justify-center">{item.badge}</span>
          )}
          {activeTab === item.id && <motion.div layoutId="mobileTab" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-600" />}
        </button>
      ))}
      <button
        onClick={onShowMore}
        className="relative p-2 rounded-xl text-gray-300 hover:text-indigo-600 transition-all"
      >
        <MoreVertical className="w-6 h-6" />
      </button>
    </nav>
  );
};

const NotificationDropdown = ({ receivedRequests, onAcceptRequest, onRejectRequest, setActiveTab }: {
  receivedRequests: Profile[];
  onAcceptRequest: (profile: Profile) => void;
  onRejectRequest: (profile: Profile) => void;
  setActiveTab: (tab: string) => void;
}) => {
  if (receivedRequests.length === 0) {
    return (
      <div className="absolute top-24 right-10 w-80 bg-white rounded-[2rem] shadow-2xl border border-gray-100 p-6 z-[300]">
        <div className="text-center py-8">
          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-bold">No new notifications</p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute top-24 right-10 w-80 bg-white rounded-[2rem] shadow-2xl border border-gray-100 p-6 z-[300]">
      <h3 className="text-lg font-black text-gray-800 mb-4">Connection Requests</h3>
      <div className="space-y-3">
        {receivedRequests.map((request) => (
          <div key={request.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <img src={request.images[0]} alt={request.name} className="w-12 h-12 rounded-xl object-cover" />
            <div className="flex-1">
              <p className="font-black text-gray-800">{request.name}</p>
              <p className="text-xs text-gray-500">wants to connect</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onRejectRequest(request)}
                className="w-8 h-8 bg-red-100 text-red-600 rounded-lg flex items-center justify-center hover:bg-red-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                onClick={() => onAcceptRequest(request)}
                className="w-8 h-8 bg-green-100 text-green-600 rounded-lg flex items-center justify-center hover:bg-green-200 transition-colors"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => setActiveTab('matches')}
        className="w-full mt-4 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-black text-sm hover:bg-indigo-100 transition-colors"
      >
        View All Requests
      </button>
    </div>
  );
};

const ShareModal = ({ profile, onClose }: { profile: Profile; onClose: () => void }) => {
  return (
    <div className="fixed inset-0 z-[800] flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-indigo-900/40 backdrop-blur-sm" />
      <motion.div initial={{ scale: 0.9, y: 20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, y: 20, opacity: 0 }} className="relative bg-white w-full max-w-md rounded-[3.5rem] p-10 shadow-2xl overflow-hidden">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-indigo-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
            <Share2 className="w-10 h-10 text-indigo-600" />
          </div>
          <h3 className="text-3xl font-black text-gray-800 tracking-tight">Invite to Fellowship</h3>
          <p className="text-gray-500 mt-2">Share {profile.name}'s profile with your faith community</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button className="flex flex-col items-center gap-3 p-6 rounded-[2rem] bg-gray-50 hover:bg-indigo-50 transition-colors group">
            <Copy className="w-8 h-8 text-gray-400 group-hover:text-indigo-600" />
            <span className="text-xs font-black uppercase tracking-widest text-gray-500">Copy Link</span>
          </button>
          <button className="flex flex-col items-center gap-3 p-6 rounded-[2rem] bg-gray-50 hover:bg-indigo-50 transition-colors group">
            <ExternalLink className="w-8 h-8 text-gray-400 group-hover:text-indigo-600" />
            <span className="text-xs font-black uppercase tracking-widest text-gray-500">Message</span>
          </button>
        </div>
        <button onClick={onClose} className="w-full mt-10 py-5 rounded-[2rem] font-black text-gray-400 hover:bg-gray-50 transition-colors uppercase tracking-widest text-sm">Close</button>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  // Initialize audio on component mount
  useEffect(() => {
    const handleFirstInteraction = () => {
      initializeAudio();
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  const [activeTab, setActiveTab] = useState<AppView>('discover');
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [icebreaker, setIcebreaker] = useState<string | null>(null);
  const [loadingIcebreaker, setLoadingIcebreaker] = useState(false);
  const [matches, setMatches] = useState<Profile[]>([]);
  const [sharedProfile, setSharedProfile] = useState<Profile | null>(null);
  const [connectionRequests, setConnectionRequests] = useState<Profile[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<Profile[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Your journey is updated!');
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [activeChat, setActiveChat] = useState<Profile | null>(null);
  const [isCalling, setIsCalling] = useState<Profile | null>(null);
  const [chatHistories, setChatHistories] = useState<Record<string, ChatMessage[]>>({});
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [selectedAlphaVideo, setSelectedAlphaVideo] = useState(ALPHA_HOUR_VIDEOS[0]);

  const [isEditing, setIsEditing] = useState(false);

  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<any>(DEFAULT_USER_DATA);

  useEffect(() => {
    try {
      fetchIcebreaker();
      loadProfiles();

      const unsubscribeAuth = authService.subscribeToAuth(async (firebaseUser) => {
        setUser(firebaseUser);
        setIsLoaded(true);
        if (firebaseUser) {
          try {
            const profile = await authService.fetchUserProfile(firebaseUser.uid);
            const fullUserData = profile ? { ...DEFAULT_USER_DATA, ...profile, id: firebaseUser.uid } : { ...DEFAULT_USER_DATA, id: firebaseUser.uid };
            setUserData(fullUserData);

            // Initial data fetch
            refreshMatchesAndRequests(firebaseUser.uid);

            // Listen for notifications which might signal new matches/requests
            const unwatchNotifs = dbService.subscribeToNotifications(firebaseUser.uid, () => {
              refreshMatchesAndRequests(firebaseUser.uid);
            });
            return () => unwatchNotifs();
          } catch (e) {
            console.error("Error in auth session:", e);
          }
        }
      });

      return () => unsubscribeAuth();
    } catch (e) {
      console.error("Error in initialization effect:", e);
    }
  }, []);

  const refreshMatchesAndRequests = async (uid: string) => {
    try {
      const [mutualMatches, incomingRequests] = await Promise.all([
        dbService.getMutualMatches(uid),
        dbService.getReceivedRequests(uid)
      ]);
      setMatches(mutualMatches);
      setReceivedRequests(incomingRequests);
    } catch (e) {
      console.error("Error refreshing data:", e);
    }
  };

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    if (activeChat && userData?.id) {
      generateRepliesForChat(activeChat.id);
      unsubscribe = dbService.subscribeToMessages(userData.id, activeChat.id, (msgs) => {
        setChatHistories(prev => ({ ...prev, [activeChat.id!]: msgs }));
      });
    }
    return () => unsubscribe?.();
  }, [activeChat]);

  const loadProfiles = async () => {
    try {
      let data = await dbService.getAllProfiles();
      if (data.length === 0) {
        await dbService.seedProfiles(MOCK_PROFILES);
        data = await dbService.getAllProfiles();
      }
      setProfiles(data);
    } catch (e) {
      console.error("Error loading profiles:", e);
      setProfiles(MOCK_PROFILES);
    } finally {
      setIsLoaded(true);
    }
  };

  const generateRepliesForChat = async (chatId: string) => {
    const history = chatHistories[chatId] || [{ id: '1', senderId: chatId, text: "It's been wonderful, thank you for asking!", timestamp: new Date() }];
    const lastMsg = history[history.length - 1].text;
    setLoadingReplies(true);
    try {
      const replies = await getQuickReplies(lastMsg);
      setQuickReplies(replies);
    } catch (e) {
      setQuickReplies(["God bless!", "That's great!", "Nice to hear!"]);
    } finally {
      setLoadingReplies(false);
    }
  };

  const fetchIcebreaker = async () => {
    setLoadingIcebreaker(true);
    try {
      const text = await getSpiritualIcebreaker();
      setIcebreaker(text || "What's a verse that has been speaking to you lately?");
    } catch (e) {
      setIcebreaker("How has your faith journey evolved this year?");
    } finally {
      setLoadingIcebreaker(false);
    }
  };

  const [advancedFilters, setAdvancedFilters] = useState<DiscoveryFilters>(defaultFilters);

  const filteredDiscoveryProfiles = useMemo(() => {
    return profiles.filter(p => {
      if (p.id === userData?.id) return false;

      const { minAge, maxAge, denomination, relationshipGoal, hasPhotos, isVerified } = advancedFilters;

      const ageMatch = p.age >= minAge && p.age <= maxAge;
      const denomMatch = denomination === 'Any' || p.denomination === denomination;
      const goalMatch = relationshipGoal === 'Any' || p.relationshipGoal === relationshipGoal;
      const photoMatch = !hasPhotos || (p.images && p.images.length > 0);
      const verifyMatch = !isVerified || p.isVerified;

      const uiFilterMatch = !filterTag || p.tags.includes(filterTag);

      return ageMatch && denomMatch && goalMatch && photoMatch && verifyMatch && uiFilterMatch;
    });
  }, [profiles, userData, filterTag, advancedFilters]);

  const handleAdvancedFiltersChange = (filters: DiscoveryFilters) => {
    setAdvancedFilters(filters);
    setCurrentIndex(0); // Reset stack
  };

  const handleSwipe = async (dir: 'left' | 'right', isSuper: boolean = false) => {
    const target = filteredDiscoveryProfiles[currentIndex];
    if (dir === 'right' && target && userData?.id) {
      await dbService.sendLike(userData.id, target.id, isSuper ? 'superlike' : 'like');
      refreshMatchesAndRequests(userData.id);
      if (isSuper) {
        setToastMessage(`You sent a Super Like to ${target.name}! 🌟`);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    }
    setCurrentIndex(prev => prev + 1);
  };

  const handleShare = (profile: Profile) => {
    setSharedProfile(profile);
  };

  const handleConnect = async (profile: Profile) => {
    if (!userData?.id) return;
    try {
      await dbService.sendConnectionRequest(userData.id, profile.id);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (e) {
      console.error("Error sending connection request:", e);
    }
  };

  const handleAcceptRequest = async (profile: Profile) => {
    if (!userData?.id) return;
    try {
      await dbService.handleConnectionResponse(profile.id, userData.id, 'accept');
      refreshMatchesAndRequests(userData.id);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (e) {
      console.error("Error accepting request:", e);
    }
  };

  const handleRejectRequest = async (profile: Profile) => {
    if (!userData?.id) return;
    try {
      await dbService.handleConnectionResponse(profile.id, userData.id, 'reject');
      refreshMatchesAndRequests(userData.id);
    } catch (e) {
      console.error("Error rejecting request:", e);
    }
  };

  const handleBlockUser = async (profile: Profile) => {
    if (!userData?.id) return;
    try {
      await dbService.blockUser(userData.id, profile.id);
      setActiveChat(null);
      refreshMatchesAndRequests(userData.id);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (e) {
      console.error("Error blocking user:", e);
    }
  };

  const handleReportUser = async (profile: Profile, reason: string) => {
    if (!userData?.id) return;
    try {
      await dbService.reportUser(userData.id, profile.id, reason);
      setActiveChat(null);
      refreshMatchesAndRequests(userData.id);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (e) {
      console.error("Error reporting user:", e);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await dbService.updateProfile(userData.id, {
        name: userData.name,
        bio: userData.bio,
        faithLevel: userData.faithLevel,
        denomination: userData.denomination,
        location: userData.location,
        church: userData.church,
        verse: userData.verse,
        tags: userData.tags,
        images: userData.images,
        verification: userData.verification,
        isVerified: userData.isVerified,
        badges: userData.badges,
        height: userData.height,
        occupation: userData.occupation,
        education: userData.education,
        children: userData.children,
        age: userData.age,
        gender: userData.gender,
        voiceBioUrl: userData.voiceBioUrl,
        maritalStatus: userData.maritalStatus,
        churchRole: userData.churchRole,
        bibleVersion: userData.bibleVersion,
        personalityType: userData.personalityType,
        languages: userData.languages,
        testimony: userData.testimony,
        socialLinks: userData.socialLinks,
        relationshipGoal: userData.relationshipGoal,
      });
      setIsEditing(false);
      setShowToast(true);
      setCurrentIndex(0);
      setTimeout(() => setShowToast(false), 3000);
    } catch (e) {
      console.error("Error saving profile:", e);
    }
  };

  const sendMessage = async (text: string) => {
    if (!activeChat || !text.trim()) return;
    try {
      await dbService.sendMessage(userData.id, activeChat.id, text.trim());
      setMessageInput('');
      setQuickReplies([]);
    } catch (e) {
      console.error("Error sending message:", e);
    }
  };

  const handleVerificationUpdate = (key: string, value: boolean) => {
    setUserData((prev: any) => {
      const nextVer = { ...prev.verification, [key]: value };
      const isGenerallyVerified = nextVer.photo; // Photo is mandatory for badge
      const badges = [...prev.badges];
      if (isGenerallyVerified && !badges.includes('verified')) badges.push('verified');
      return { ...prev, verification: nextVer, isVerified: isGenerallyVerified, badges };
    });
  };

  // Handle Login Guard
  if (!user && isLoaded) {
    return <AuthView />;
  }

  return (
    <div className="flex h-screen bg-[#fdfcfd] overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} matchCount={matches.length} />
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-16 md:h-20 bg-white/80 backdrop-blur-2xl border-b flex items-center justify-between px-4 md:px-16 z-[200]">
          <div className="flex items-center gap-3 md:hidden"><div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center"><Sparkles className="text-white w-4 h-4" /></div><h1 className="text-lg font-black text-indigo-600 tracking-tighter uppercase">ALPHA</h1></div>
          <div className="hidden md:block"><h2 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">{activeTab === 'alphahour' ? 'Alpha Hour' : activeTab}</h2></div>
          <div className="flex items-center gap-10">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-400 hover:text-indigo-600 rounded-xl transition-all md:rounded-3xl md:p-4"
              >
                <Bell className="w-5 h-5 md:w-10 md:h-10" />
                {receivedRequests.length > 0 && (
                  <span className="absolute top-1 right-1 md:top-4 md:right-4 w-3 h-3 md:w-4 md:h-4 bg-red-500 rounded-full border-2 md:border-4 border-white shadow-lg flex items-center justify-center">
                    <span className="text-white text-[8px] md:text-[10px] font-black">{receivedRequests.length}</span>
                  </span>
                )}
              </button>
              {showNotifications && (
                <>
                  <div
                    className="fixed inset-0 z-[299]"
                    onClick={() => setShowNotifications(false)}
                  />
                  <NotificationDropdown
                    receivedRequests={receivedRequests}
                    onAcceptRequest={handleAcceptRequest}
                    onRejectRequest={handleRejectRequest}
                    setActiveTab={setActiveTab}
                  />
                </>
              )}
            </div>
            <div className="hidden md:flex items-center gap-4 pl-6 border-l border-gray-100">
              <div className="text-right"><p className="text-sm font-black text-gray-800 leading-none">{userData?.name || 'User'}</p><p className="text-[8px] font-black text-indigo-500 uppercase mt-1 tracking-[0.15em]">Platinum Soul</p></div>
              <img src={userData?.images?.[0] || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=600"} className="w-10 h-10 rounded-xl object-cover border-2 border-indigo-50 shadow-lg" />
            </div>
          </div>
        </header>
        <AnimatePresence>{showToast && <Toast message={toastMessage} />}</AnimatePresence>
        <main className="flex-1 relative overflow-hidden bg-gray-50/20">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.01 }} transition={{ duration: 0.4 }} className="h-full">
              {activeTab === 'discover' && (
                <DiscoverView
                  profiles={filteredDiscoveryProfiles}
                  currentIndex={currentIndex}
                  onSwipe={handleSwipe}
                  onConnect={handleConnect}
                  onShare={handleShare}
                  filterTag={filterTag}
                  setFilterTag={setFilterTag}
                  setActiveTab={setActiveTab}
                  setIsEditing={setIsEditing}
                  advancedFilters={advancedFilters}
                  onAdvancedFiltersChange={handleAdvancedFiltersChange}
                />
              )}
              {activeTab === 'matches' && (
                <MatchesView
                  matches={matches}
                  receivedRequests={receivedRequests}
                  setActiveChat={setActiveChat}
                  setActiveTab={setActiveTab}
                  setIsCalling={setIsCalling}
                  onAcceptRequest={handleAcceptRequest}
                  onRejectRequest={handleRejectRequest}
                />
              )}
              {activeTab === 'spiritual' && (
                <SpiritualView
                  icebreaker={icebreaker}
                  loadingIcebreaker={loadingIcebreaker}
                  onFetchIcebreaker={fetchIcebreaker}
                />
              )}
              {activeTab === 'announcements' && (
                <AnnouncementsView />
              )}
              {activeTab === 'admin' && (
                <AdminView />
              )}
              {activeTab === 'alphahour' && (
                <AlphaHourView
                  selectedAlphaVideo={selectedAlphaVideo}
                  setSelectedAlphaVideo={setSelectedAlphaVideo}
                />
              )}
              {activeTab === 'messages' && (
                <MessagesView
                  activeChat={activeChat}
                  setActiveChat={setActiveChat}
                  chatHistories={chatHistories}
                  userData={userData}
                  messageInput={messageInput}
                  setMessageInput={setMessageInput}
                  sendMessage={sendMessage}
                  matches={matches}
                  setIsCalling={setIsCalling}
                  onBlockUser={handleBlockUser}
                  onReportUser={handleReportUser}
                />
              )}
              {activeTab === 'profile' && (
                <ProfileView
                  userData={userData}
                  setUserData={setUserData}
                  isEditing={isEditing}
                  setIsEditing={setIsEditing}
                  onSave={handleSaveProfile}
                  onLogout={async () => { await authService.logout(); }}
                  isVerifying={isVerifying}
                  setIsVerifying={setIsVerifying}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
        <MobileNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          matchCount={matches.length}
          onShowMore={() => setShowMoreMenu(true)}
        />

        <AnimatePresence>
          {showMoreMenu && (
            <div className="fixed inset-0 z-[1001] flex items-end justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMoreMenu(false)} className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
              <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="relative bg-white w-full max-w-lg rounded-t-[3rem] p-10 shadow-2xl overflow-hidden pb-12">
                <div className="w-16 h-1.5 bg-gray-100 rounded-full mx-auto mb-10" />
                <h3 className="text-xl font-black text-gray-800 mb-8 px-4">Sanctuary Services</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: 'spiritual', icon: BookOpen, label: 'Spiritual Pulse' },
                    { id: 'announcements', icon: Award, label: 'Wedding Stories' },
                    { id: 'alphahour', icon: Tv, label: 'Alpha Hour' },
                    { id: 'admin', icon: Shield, label: 'Admin Sanctuary' },
                  ].map(item => (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id as AppView); setShowMoreMenu(false); }}
                      className="flex flex-col items-center gap-4 p-8 bg-gray-50 rounded-[2.5rem] hover:bg-indigo-50 hover:text-indigo-600 transition-all font-black"
                    >
                      <item.icon className="w-8 h-8" />
                      <span className="text-xs uppercase tracking-widest">{item.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {sharedProfile && <ShareModal profile={sharedProfile} onClose={() => setSharedProfile(null)} />}
        {isVerifying && userData?.verification && <VerificationModal statuses={userData.verification} onUpdate={handleVerificationUpdate} onClose={() => setIsVerifying(false)} />}
        {isCalling && <VideoCallModal profile={isCalling} onClose={() => setIsCalling(null)} />}
      </AnimatePresence>
    </div>
  );
}

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
