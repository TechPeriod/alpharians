// Preload audio to avoid browser restrictions
const audioCache: Record<string, HTMLAudioElement> = {
    message: new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3'),
    match: new Audio('https://assets.mixkit.co/active_storage/sfx/2012/2012-preview.mp3'),
    notification: new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3')
};

// Preload all sounds
Object.values(audioCache).forEach(audio => {
    audio.volume = 0.3;
    audio.preload = 'auto';
    // Try to load audio silently
    audio.load();
});

export const playNotificationSound = (type: 'message' | 'match' | 'notification' = 'notification') => {
    try {
        const audio = audioCache[type];
        if (audio) {
            // Reset to beginning in case it was already playing
            audio.currentTime = 0;
            // Try to play with user interaction fallback
            const playPromise = audio.play();
            
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.log('Audio play failed, trying user interaction fallback:', error);
                    // Create a silent audio context to enable future sounds
                    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
                    if (AudioContext) {
                        new AudioContext().resume();
                    }
                });
            }
        }
    } catch (e) {
        console.error('Error playing sound:', e);
    }
};

// Initialize audio context on first user interaction
let audioContextInitialized = false;
export const initializeAudio = () => {
    if (!audioContextInitialized) {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
            const audioContext = new AudioContext();
            // Resume the audio context
            audioContext.resume();
            audioContextInitialized = true;
        }
    }
};
