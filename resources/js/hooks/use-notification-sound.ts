import { useCallback, useRef } from 'react';

// Web Audio API context pour les notifications sonores
export function useNotificationSound() {
    const audioContextRef = useRef<AudioContext | null>(null);

    const initAudioContext = useCallback(() => {
        if (!audioContextRef.current) {
            try {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            } catch (error) {
                console.warn('Web Audio API not supported:', error);
            }
        }
    }, []);

    // Créer un son de notification simple
    const createNotificationSound = useCallback((frequency: number = 800, duration: number = 200, type: OscillatorType = 'sine') => {
        initAudioContext();
        
        if (!audioContextRef.current) return;

        const oscillator = audioContextRef.current.createOscillator();
        const gainNode = audioContextRef.current.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        
        oscillator.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime);
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0, audioContextRef.current.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, audioContextRef.current.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContextRef.current.currentTime + duration / 1000);
        
        oscillator.start(audioContextRef.current.currentTime);
        oscillator.stop(audioContextRef.current.currentTime + duration / 1000);
    }, [initAudioContext]);

    // Sons prédéfinis pour différents événements
    const playNewTicketSound = useCallback(() => {
        createNotificationSound(600, 150, 'sine');
        setTimeout(() => createNotificationSound(800, 150, 'sine'), 200);
    }, [createNotificationSound]);

    const playSuccessSound = useCallback(() => {
        createNotificationSound(800, 100, 'triangle');
    }, [createNotificationSound]);

    const playErrorSound = useCallback(() => {
        createNotificationSound(300, 300, 'sawtooth');
    }, [createNotificationSound]);

    const playCallTicketSound = useCallback(() => {
        // Son d'appel plus complexe
        createNotificationSound(1000, 200, 'sine');
        setTimeout(() => createNotificationSound(1200, 200, 'sine'), 250);
        setTimeout(() => createNotificationSound(1000, 300, 'sine'), 500);
    }, [createNotificationSound]);

    return {
        playNewTicketSound,
        playSuccessSound,
        playErrorSound,
        playCallTicketSound,
        createNotificationSound
    };
}