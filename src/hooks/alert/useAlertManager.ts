import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useBroadcastStore } from '@/store/broadcast.store'; // Adjust path
// import { playLoop, stopLoop } from '@/utils/sound'; // Adjust path to your sound service

export const useAlertManager = () => {
    const broadcastOffers = useBroadcastStore((state) => state.broadcastOffers);
    const appState = useRef(AppState.currentState);

    // 1. Listen for background/foreground state changes
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            // If the app goes to background or becomes inactive, kill the sound immediately
            if (
                appState.current.match(/active/) &&
                nextAppState.match(/inactive|background/)
            ) {
                // stopLoop("alert"); // Replace with your actual stop function
                console.log("App backgrounded: Stopping alert sound");
            }

            // If the app comes back to the foreground and there are still active offers, resume sound
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                if (useBroadcastStore.getState().broadcastOffers.length > 0) {
                    // playLoop("alert"); // Replace with your actual play function
                    console.log("App active: Resuming alert sound");
                }
            }

            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, []);

    // 2. Play sound when new offers arrive (only if app is active)
    useEffect(() => {
        if (broadcastOffers.length > 0) {
            if (AppState.currentState === 'active') {
                // playLoop("alert");
            }
        } else {
            // stopLoop("alert");
        }
    }, [broadcastOffers.length]);
};