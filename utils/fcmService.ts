import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import { app } from './firebase';

// Firebase Cloud Messaging (FCM) Setup
// FCM is free and works on web and mobile

let messaging: ReturnType<typeof getMessaging> | null = null;

/**
 * Initialize FCM (call once on app load).
 * Returns false if messaging is not supported (e.g., Safari, private browsing).
 */
export async function initFCM(): Promise<boolean> {
    try {
        const supported = await isSupported();
        if (!supported) {
            console.log('FCM not supported in this browser');
            return false;
        }
        messaging = getMessaging(app);
        console.log('FCM initialized');
        return true;
    } catch (error) {
        console.error('FCM initialization failed:', error);
        return false;
    }
}

/**
 * Request notification permission and get FCM token.
 * The token should be saved to the user's profile in Firestore for server-side notifications.
 */
export async function requestNotificationPermission(): Promise<string | null> {
    if (!messaging) {
        console.warn('FCM not initialized');
        return null;
    }

    try {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
            console.log('Notification permission denied');
            return null;
        }

        // Get the FCM token
        // Note: You need to add a valid VAPID key from Firebase Console > Cloud Messaging
        const token = await getToken(messaging, {
            vapidKey: 'YOUR_VAPID_KEY_HERE' // Replace with your VAPID key from Firebase Console
        });

        console.log('FCM Token:', token);
        return token;
    } catch (error) {
        console.error('Error getting FCM token:', error);
        return null;
    }
}

/**
 * Listen for foreground messages.
 * Call this after initializing FCM.
 */
export function onForegroundMessage(callback: (payload: any) => void): () => void {
    if (!messaging) {
        console.warn('FCM not initialized');
        return () => { };
    }

    return onMessage(messaging, (payload) => {
        console.log('Foreground message received:', payload);
        callback(payload);
    });
}

/**
 * Show a browser notification (for foreground messages).
 */
export function showNotification(title: string, body: string, icon?: string) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body,
            icon: icon || '/icon.png',
            badge: '/badge.png'
        });
    }
}
