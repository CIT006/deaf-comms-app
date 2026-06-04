import { useEffect, useRef, useCallback } from 'react';

// เสียงแจ้งเตือนแบบ Base64 (สั้นๆ ง่ายๆ)
const NOTIFICATION_SOUND = 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU' + 'N'.repeat(100);

export function useNotification({ enabled = true, sound = true, vibrate = true } = {}) {
  const audioRef = useRef(null);
  const permissionRef = useRef('default');

  useEffect(() => {
    if (!('Notification' in window)) {
      console.warn('⚠️ Browser ไม่รองรับ Notification API');
      return;
    }

    permissionRef.current = Notification.permission;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return false;
    
    try {
      const permission = await Notification.requestPermission();
      permissionRef.current = permission;
      console.log('🔔 Notification permission:', permission);
      return permission === 'granted';
    } catch (err) {
      console.error('❌ Notification permission error:', err);
      return false;
    }
  }, []);

  const sendNotification = useCallback((title, body) => {
    if (!enabled) return;
    
    if (Notification.permission === 'granted') {
      try {
        const notification = new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: 'deaf-comms-message',
          requireInteraction: false,
        });

        setTimeout(() => notification.close(), 5000);
      } catch (err) {
        console.error('❌ Failed to show notification:', err);
      }
    }
  }, [enabled]);

  const playSound = useCallback(() => {
    if (!sound || !enabled) return;
    
    try {
      if (!audioRef.current) {
        // สร้างเสียง Beep ง่ายๆ
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
        
        audioRef.current = oscillator;
      } else {
        // เล่นเสียงซ้ำ
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
      }
    } catch (err) {
      console.warn('⚠️ ไม่สามารถเล่นเสียงได้:', err);
    }
  }, [sound, enabled]);

  const vibrateDevice = useCallback((pattern = [200, 100, 200]) => {
    if (!vibrate || !enabled) return;
    
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }, [vibrate, enabled]);

  const notify = useCallback((title, body) => {
    if (enabled) {
      sendNotification(title, body);
      playSound();
      vibrateDevice();
    }
  }, [enabled, sendNotification, playSound, vibrateDevice]);

  return {
    notify,
    requestPermission,
    permission: permissionRef.current,
  };
}