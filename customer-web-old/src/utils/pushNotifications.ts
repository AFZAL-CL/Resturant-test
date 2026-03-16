import api from '../api/axios';

const PUBLIC_VAPID_KEY = 'BKIyNeoh1Z5xU8UNBmvXCmSoOk8lheWNCeQUZ-7ZcNnbY5FRktdHlNR8aZhrwT-Eax06CyM3_b5yzIqJk__CEEw';

function urlBase64ToUint8Array(base64String: string) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

export async function registerPushNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.log('Push notifications not supported');
        return;
    }

    try {
        // Register Service Worker
        const register = await navigator.serviceWorker.register('/sw.js', {
            scope: '/'
        });
        console.log('Service Worker registered');

        // Wait for the service worker to be ready
        await navigator.serviceWorker.ready;

        // Subscribe to Push
        const subscription = await register.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY)
        });

        // Send Subscription to Backend
        await api.post('/notifications/subscribe', { subscription });
        console.log('Push Notification Subscribed');
    } catch (error) {
        console.error('Error registering push notifications:', error);
    }
}
