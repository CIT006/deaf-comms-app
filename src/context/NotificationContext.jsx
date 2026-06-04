import { createContext, useContext, useState, useEffect } from 'react';
import { useNotification } from '../hooks/useNotification';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('notificationSettings');
      return saved ? JSON.parse(saved) : {
        enabled: true,
        sound: true,
        vibrate: true,
        permission: 'default',
      };
    } catch {
      return {
        enabled: true,
        sound: true,
        vibrate: true,
        permission: 'default',
      };
    }
  });

  const { notify, requestPermission, permission } = useNotification({
    enabled: settings.enabled,
    sound: settings.sound,
    vibrate: settings.vibrate,
  });

  useEffect(() => {
    try {
      localStorage.setItem('notificationSettings', JSON.stringify({
        ...settings,
        permission,
      }));
    } catch (err) {
      console.error('Error saving notification settings:', err);
    }
  }, [settings, permission]);

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const requestNotifPermission = async () => {
    const granted = await requestPermission();
    setSettings(prev => ({ ...prev, permission: granted ? 'granted' : 'denied' }));
    return granted;
  };

  return (
    <NotificationContext.Provider value={{
      settings,
      updateSettings,
      notify,
      requestNotifPermission,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationSettings() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationSettings must be used within NotificationProvider');
  }
  return context;
}