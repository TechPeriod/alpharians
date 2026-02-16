// WebRTC utilities for video/audio calling

export interface CallSignal {
    type: 'offer' | 'answer' | 'ice-candidate' | 'call-request' | 'call-accepted' | 'call-rejected' | 'call-ended';
    from: string;
    to: string;
    data?: any;
}

export class VideoCallService {
    private localPeer: RTCPeerConnection | null = null;
    private localStream: MediaStream | null = null;
    private remoteStream: MediaStream | null = null;
    private onCallRequest?: (from: string) => void;
    private onCallEnded?: () => void;
    private onRemoteStream?: (stream: MediaStream) => void;

    constructor(private userId: string) {
        this.setupPeerConnection();
    }

    private setupPeerConnection() {
        this.localPeer = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        });

        this.localPeer.onicecandidate = (event) => {
            if (event.candidate) {
                this.sendSignal({
                    type: 'ice-candidate',
                    from: this.userId,
                    to: '', // Will be set by caller
                    data: event.candidate
                });
            }
        };

        this.localPeer.ontrack = (event) => {
            this.remoteStream = event.streams[0];
            this.onRemoteStream?.(this.remoteStream);
        };
    }

    async startLocalVideo(): Promise<MediaStream> {
        try {
            this.localStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });

            this.localStream.getTracks().forEach(track => {
                this.localPeer?.addTrack(track, this.localStream!);
            });

            return this.localStream;
        } catch (error) {
            console.error('Error accessing media devices:', error);
            throw error;
        }
    }

    async createOffer(): Promise<string> {
        if (!this.localPeer) throw new Error('Peer connection not initialized');

        const offer = await this.localPeer.createOffer();
        await this.localPeer.setLocalDescription(offer);

        return JSON.stringify(offer);
    }

    async handleOffer(offerData: string): Promise<string> {
        if (!this.localPeer) throw new Error('Peer connection not initialized');

        const offer = JSON.parse(offerData);
        await this.localPeer.setRemoteDescription(offer);

        const answer = await this.localPeer.createAnswer();
        await this.localPeer.setLocalDescription(answer);

        return JSON.stringify(answer);
    }

    async handleAnswer(answerData: string): Promise<void> {
        if (!this.localPeer) throw new Error('Peer connection not initialized');

        const answer = JSON.parse(answerData);
        await this.localPeer.setRemoteDescription(answer);
    }

    async handleIceCandidate(candidateData: any): Promise<void> {
        if (!this.localPeer) throw new Error('Peer connection not initialized');

        try {
            await this.localPeer.addIceCandidate(candidateData);
        } catch (error) {
            console.error('Error adding ICE candidate:', error);
        }
    }

    private sendSignal(signal: CallSignal) {
        // In a real app, this would send via WebSocket or Firebase Realtime Database
        console.log('Sending signal:', signal);
    }

    endCall() {
        this.localStream?.getTracks().forEach(track => track.stop());
        this.remoteStream?.getTracks().forEach(track => track.stop());
        this.localPeer?.close();

        this.localStream = null;
        this.remoteStream = null;
        this.localPeer = null;
        this.setupPeerConnection();

        this.onCallEnded?.();
    }

    getLocalStream(): MediaStream | null {
        return this.localStream;
    }

    getRemoteStream(): MediaStream | null {
        return this.remoteStream;
    }

    on(event: 'callRequest' | 'callEnded' | 'remoteStream', callback: any) {
        switch (event) {
            case 'callRequest':
                this.onCallRequest = callback;
                break;
            case 'callEnded':
                this.onCallEnded = callback;
                break;
            case 'remoteStream':
                this.onRemoteStream = callback;
                break;
        }
    }
}

// Simple audio-only call service
export class AudioCallService {
    private localStream: MediaStream | null = null;
    private remoteStream: MediaStream | null = null;
    private audioContext: AudioContext | null = null;

    async startAudioCall(): Promise<MediaStream> {
        try {
            this.localStream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: false
            });

            return this.localStream;
        } catch (error) {
            console.error('Error accessing microphone:', error);
            throw error;
        }
    }

    endAudioCall() {
        this.localStream?.getTracks().forEach(track => track.stop());
        this.remoteStream?.getTracks().forEach(track => track.stop());
        this.audioContext?.close();

        this.localStream = null;
        this.remoteStream = null;
        this.audioContext = null;
    }

    getLocalStream(): MediaStream | null {
        return this.localStream;
    }

    getRemoteStream(): MediaStream | null {
        return this.remoteStream;
    }
}