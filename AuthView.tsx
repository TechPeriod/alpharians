import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Mail, Lock, User as UserIcon, Sparkles, Heart, Loader2, ArrowRight, CheckCircle2, Shield, Globe, Users, Smartphone } from 'lucide-react';
import { authService } from './authService';

export const AuthView = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (isLogin) {
                await authService.login(email, password);
            } else {
                await authService.signUp(email, password, name);
            }
        } catch (err: any) {
            setError(err.message || "An error occurred during authentication.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col items-center overflow-x-hidden overflow-y-auto selection:bg-indigo-100 italic heading-font">
            {/* --- Hero Section --- */}
            <section className="relative w-full min-h-screen flex flex-col items-center justify-center p-8 md:p-20">
                {/* Immersive Background */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                    <img
                        src="https://images.unsplash.com/photo-1510154221590-ff63e90a136f?auto=format&fit=crop&q=80&w=2000"
                        className="w-full h-full object-cover scale-105"
                        alt="Faith Background"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-white" />
                </div>

                {/* Hero Content */}
                <div className="relative z-10 text-center max-w-5xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-4 bg-white/10 backdrop-blur-xl px-8 py-4 rounded-full border border-white/20 mb-12"
                    >
                        <Heart className="text-pink-400 w-6 h-6 fill-current" />
                        <span className="text-white text-sm font-black uppercase tracking-[0.4em]">The Sanctuary of Faith</span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl md:text-[10rem] font-black text-white leading-none tracking-tighter uppercase mb-8"
                    >
                        ALPHA <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">FAITH</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-2xl md:text-4xl text-white/90 font-medium max-w-3xl mx-auto leading-tight mb-16 italic"
                    >
                        "Find your God-ordained partner in a sanctuary built for holy connections, intentional dating, and lifelong fellowship."
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex flex-col md:flex-row gap-6 justify-center items-center"
                    >
                        <button
                            onClick={() => { setIsLogin(false); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
                            className="w-full md:w-auto px-16 py-7 rounded-full gradient-primary text-white font-black text-2xl shadow-[0_20px_50px_rgba(99,102,241,0.4)] hover:scale-105 active:scale-95 transition-all"
                        >
                            Begin Journey
                        </button>
                        <button
                            onClick={() => { setIsLogin(true); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
                            className="w-full md:w-auto px-16 py-7 rounded-full bg-white text-gray-900 font-black text-2xl shadow-xl hover:bg-indigo-50 transition-all"
                        >
                            Sign In
                        </button>
                    </motion.div>
                </div>

                {/* Stat Badges */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-12 text-white/60 font-black text-xs uppercase tracking-[0.3em] hidden md:flex"
                >
                    <div className="flex items-center gap-3"><Users className="w-4 h-4" /> 150k+ Active Souls</div>
                    <div className="flex items-center gap-3"><Shield className="w-4 h-4" /> Faith Verified</div>
                    <div className="flex items-center gap-3"><Globe className="w-4 h-4" /> Global Community</div>
                </motion.div>
            </section>

            {/* --- Features Grid --- */}
            <section className="w-full bg-gray-50/50 py-32 px-8">
                <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-16">
                    {[
                        { title: "Spiritual Pulse", icon: Sparkles, desc: "Connect with events, fellowships, and city-wide worship movements." },
                        { title: "Identity Integrity", icon: Shield, desc: "Our 4-layer verification ensures you meet real people with real testimonies." },
                        { title: "Alpha Hour", icon: Zap, desc: "Daily inspiration through video content to keep your walk strong." }
                    ].map((f, i) => (
                        <div key={i} className="bg-white p-12 rounded-[3.5rem] shadow-xl border border-gray-100 hover:y-[-10px] transition-all">
                            <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mb-8">
                                <f.icon className="text-indigo-600 w-10 h-10" />
                            </div>
                            <h3 className="text-3xl font-black text-gray-800 mb-4 uppercase tracking-tighter">{f.title}</h3>
                            <p className="text-gray-500 font-medium leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* --- Auth Section --- */}
            <section id="auth-section" className="w-full py-32 flex flex-col items-center justify-center p-8">
                <div className="w-full max-w-xl">
                    <div className="text-center mb-16">
                        <div className="w-24 h-24 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl">
                            <Lock className="text-white w-10 h-10" />
                        </div>
                        <h2 className="text-5xl font-black text-gray-900 mb-4 tracking-tighter uppercase">{isLogin ? 'Welcome Back' : 'Create Sanctuary'}</h2>
                        <p className="text-gray-500 text-xl font-medium">Continue your journey with the fellowship.</p>
                    </div>

                    <div className="flex flex-col gap-4 mb-8">
                        <button
                            type="button"
                            onClick={async () => {
                                setLoading(true);
                                setError(null);
                                try {
                                    await authService.signInWithGoogle();
                                } catch (err: any) {
                                    setError(err.message);
                                } finally {
                                    setLoading(false);
                                }
                            }}
                            className="w-full flex items-center justify-center gap-4 py-6 bg-white border-2 border-gray-100 rounded-[2rem] font-black text-xl hover:bg-gray-50 transition-all shadow-sm group"
                        >
                            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
                            Sign in with Google
                        </button>
                        <div className="flex items-center gap-4 text-gray-300">
                            <div className="flex-1 h-[1px] bg-gray-100" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Or with Sanctuary Email</span>
                            <div className="flex-1 h-[1px] bg-gray-100" />
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <AnimatePresence mode="wait">
                            {!isLogin && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-2"
                                >
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] ml-2">Full Soul Name</label>
                                    <div className="relative">
                                        <UserIcon className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Alex Believer"
                                            className="w-full bg-gray-50 border-4 border-transparent focus:border-indigo-100 focus:bg-white rounded-[2.2rem] py-8 pl-20 pr-10 text-xl font-bold outline-none transition-all shadow-sm italic"
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] ml-2">Email Sanctuary</label>
                            <div className="relative">
                                <Mail className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="faith@alpha.com"
                                    className="w-full bg-gray-50 border-4 border-transparent focus:border-indigo-100 focus:bg-white rounded-[2.2rem] py-8 pl-20 pr-10 text-xl font-bold outline-none transition-all shadow-sm italic"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] ml-2">Sacred Code</label>
                            <div className="relative">
                                <Lock className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-gray-50 border-4 border-transparent focus:border-indigo-100 focus:bg-white rounded-[2.2rem] py-8 pl-20 pr-10 text-xl font-bold outline-none transition-all shadow-sm"
                                />
                            </div>
                        </div>

                        {error && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm font-black bg-red-50/50 p-6 rounded-[2rem] border-2 border-red-100 flex items-center gap-4">
                                <div className="w-8 h-8 bg-red-500 rounded-full text-white flex items-center justify-center shrink-0 font-black">!</div>
                                {error}
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full gradient-primary text-white py-8 rounded-[2.5rem] font-black text-2xl shadow-2xl flex items-center justify-center gap-6 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-8 h-8 animate-spin" /> : (
                                <>
                                    {isLogin ? 'Enter Sanctuary' : 'Begin Journey'}
                                    <ArrowRight className="w-8 h-8" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-16 text-center space-y-8">
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-indigo-600 font-black text-xl hover:underline underline-offset-[12px] group"
                        >
                            {isLogin ? "New to the fellowship? Create account" : "Already have a testimony? Sign in"}
                            <ArrowRight className="inline-block ml-3 group-hover:translate-x-2 transition-transform" />
                        </button>

                        <div className="pt-8 border-t border-gray-100">
                            <a
                                href="/AlphaFaith-debug.apk"
                                download
                                className="inline-flex items-center gap-4 px-10 py-5 bg-gray-900 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-black transition-all shadow-xl hover:scale-105 active:scale-95"
                            >
                                <Smartphone className="w-5 h-5" />
                                Download for Android
                            </a>
                            <p className="text-[10px] text-gray-400 font-bold uppercase mt-4 tracking-widest">Early Access Beta v0.1</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- Footer --- */}
            <footer className="w-full py-16 px-8 border-t border-gray-100 text-center">
                <div className="flex items-center justify-center gap-4 mb-8">
                    <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                        <Sparkles className="text-white w-6 h-6" />
                    </div>
                    <span className="text-2xl font-black text-gray-900 tracking-tighter uppercase">Alpharians</span>
                </div>
                <p className="text-gray-400 text-sm font-bold tracking-widest uppercase">© 2026 Alpharians - Built for Holy Connections</p>
            </footer>
        </div>
    );
};
