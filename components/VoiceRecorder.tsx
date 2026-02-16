import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Trash2, Loader2 } from 'lucide-react';
import { storageService } from '../storageService';

interface VoiceRecorderProps {
    audioUrl: string | null;
    userId: string;
    onChange: (url: string | null) => void;
    maxDuration?: number; // seconds
}

export const VoiceRecorder = ({ audioUrl, userId, onChange, maxDuration = 60 }: VoiceRecorderProps) => {
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [duration, setDuration] = useState(0);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = async () => {
                stream.getTracks().forEach(track => track.stop());
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                await uploadAudio(blob);
            };

            mediaRecorder.start();
            setIsRecording(true);
            setDuration(0);

            timerRef.current = setInterval(() => {
                setDuration(prev => {
                    if (prev >= maxDuration - 1) {
                        stopRecording();
                        return maxDuration;
                    }
                    return prev + 1;
                });
            }, 1000);
        } catch (error) {
            console.error('Failed to start recording:', error);
            alert('Could not access microphone. Please check permissions.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }
    };

    const uploadAudio = async (blob: Blob) => {
        setUploading(true);
        try {
            const file = new File([blob], `voice_bio_${Date.now()}.webm`, { type: 'audio/webm' });
            const url = await storageService.uploadVoiceBio(file, userId, (progress) => {
                console.log('Voice upload progress:', progress);
                if (progress.status === 'error') {
                    console.error('Voice upload error:', progress.error);
                }
            });
            onChange(url);
        } catch (error) {
            console.error('Failed to upload audio:', error);
            const errorMessage = error instanceof Error ? error.message : 'Failed to save voice bio. Please try again.';
            alert(errorMessage);
        } finally {
            setUploading(false);
        }
    };

    const togglePlayback = () => {
        if (!audioRef.current || !audioUrl) return;

        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    const handleDelete = () => {
        onChange(null);
        setDuration(0);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="space-y-4">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">
                Voice Bio ({maxDuration}s max)
            </label>

            {audioUrl ? (
                <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-2xl">
                    <button
                        onClick={togglePlayback}
                        className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                    >
                        <Play className={`w-5 h-5 ${isPlaying ? 'opacity-50' : ''}`} />
                    </button>
                    <div className="flex-1">
                        <p className="text-sm font-bold text-gray-700">Your Voice Bio</p>
                        <p className="text-xs text-gray-500">Tap to play</p>
                    </div>
                    <button
                        onClick={handleDelete}
                        className="w-10 h-10 rounded-full bg-red-100 text-red-500 flex items-center justify-center hover:bg-red-200 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                    <audio
                        ref={audioRef}
                        src={audioUrl}
                        onEnded={() => setIsPlaying(false)}
                        className="hidden"
                    />
                </div>
            ) : (
                <div className="flex flex-col items-center gap-4 p-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                    {uploading ? (
                        <div className="flex items-center gap-3">
                            <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                            <span className="text-sm text-gray-500">Saving...</span>
                        </div>
                    ) : isRecording ? (
                        <>
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                                <span className="text-lg font-bold text-gray-700">{formatTime(duration)}</span>
                            </div>
                            <button
                                onClick={stopRecording}
                                className="w-16 h-16 rounded-full bg-red-500 text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
                            >
                                <Square className="w-6 h-6" />
                            </button>
                            <p className="text-xs text-gray-400">Tap to stop</p>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={startRecording}
                                className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
                            >
                                <Mic className="w-6 h-6" />
                            </button>
                            <p className="text-sm text-gray-500">Tap to record your testimony</p>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};
