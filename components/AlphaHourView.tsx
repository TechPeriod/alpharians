import React, { useEffect, useState } from 'react';
import { Tv, Loader2 } from 'lucide-react';
import { AlphaVideo } from '../types';
import { youtubeService } from '../youtubeService';

export const AlphaHourView = () => {
    const [videos, setVideos] = useState<AlphaVideo[]>([]);
    const [selectedVideo, setSelectedVideo] = useState<AlphaVideo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadVideos = async () => {
            const data = await youtubeService.fetchAlphaHourVideos();
            setVideos(data);
            if (data.length > 0) setSelectedVideo(data[0]); // Auto-select latest
            setLoading(false);
        };
        loadVideos();
    }, []);

    if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
    if (!selectedVideo) return <div className="p-20 text-center">No live streams found.</div>;

    return (
        <div className="pt-8 md:pt-16 pb-40 px-6 md:px-12 max-w-7xl mx-auto h-full overflow-y-auto">
            <div className="grid lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-8">
                    <div className="relative aspect-video w-full rounded-[3.5rem] overflow-hidden shadow-2xl bg-black border-[6px] border-white">
                        <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${selectedVideo.videoId}?autoplay=1`} title="Alpha Hour" frameBorder="0" allowFullScreen className="absolute inset-0"></iframe>
                    </div>
                    <div className="bg-white p-10 rounded-[3.5rem] shadow-xl border border-gray-100">
                        <h2 className="text-3xl font-black text-gray-800 mb-2">{selectedVideo.title}</h2>
                        <div className="flex items-center gap-6 text-gray-400 font-bold text-sm uppercase"><Tv className="w-4 h-4" /> {selectedVideo.author}</div>
                    </div>
                </div>
                <div className="lg:col-span-4 space-y-8">
                    <h3 className="text-2xl font-black text-gray-800 px-4">Recent Streams</h3>
                    <div className="space-y-6">
                        {videos.map((video) => (
                            <button key={video.id} onClick={() => setSelectedVideo(video)} className={`w-full flex gap-5 p-5 bg-white rounded-[2.5rem] shadow-lg border ${selectedVideo.id === video.id ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-gray-100'}`}>
                                <img src={video.thumbnail} className="w-32 h-20 rounded-2xl object-cover" alt="" />
                                <h4 className="font-black text-gray-800 text-sm line-clamp-2 text-left">{video.title}</h4>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};