import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface NotificationSettings {
  enabled: boolean;
  dailyReminder: boolean;
  reminderTime: string; // HH:mm format
  streakWarning: boolean;
  quizReminders: boolean;
  pomodoroAlerts: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: false,
  dailyReminder: true,
  reminderTime: '09:00',
  streakWarning: true,
  quizReminders: true,
  pomodoroAlerts: true,
};

export const usePushNotifications = (sessionId: string) => {
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isRegistered, setIsRegistered] = useState(false);

  // Check browser support
  useEffect(() => {
    const supported = 'Notification' in window && 'serviceWorker' in navigator;
    setIsSupported(supported);
    
    if (supported) {
      setPermission(Notification.permission);
    }

    // Load saved settings
    const saved = localStorage.getItem(`lia-notifications-${sessionId}`);
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse notification settings:', e);
      }
    }
  }, [sessionId]);

  // Register service worker
  useEffect(() => {
    if (!isSupported) return;

    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('Service Worker registered:', registration.scope);
        setIsRegistered(true);
      })
      .catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
  }, [isSupported]);

  // Save settings on change
  useEffect(() => {
    localStorage.setItem(`lia-notifications-${sessionId}`, JSON.stringify(settings));
  }, [settings, sessionId]);

  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      toast.error('Push notifications are not supported in this browser');
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result === 'granted') {
        toast.success('Notifications enabled! 🔔');
        setSettings(prev => ({ ...prev, enabled: true }));
        return true;
      } else if (result === 'denied') {
        toast.error('Notification permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      toast.error('Failed to enable notifications');
    }
    return false;
  }, [isSupported]);

  const sendLocalNotification = useCallback((title: string, body: string, options?: NotificationOptions) => {
    if (!isSupported || permission !== 'granted') return;

    const notification = new Notification(title, {
      body,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      ...options,
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    return notification;
  }, [isSupported, permission]);

  const scheduleReminder = useCallback((minutes: number, message: string) => {
    if (!settings.enabled || permission !== 'granted') return;

    const timeoutId = setTimeout(() => {
      sendLocalNotification('LIA Study Reminder', message, {
        tag: 'scheduled-reminder',
        requireInteraction: true,
      });
    }, minutes * 60 * 1000);

    return () => clearTimeout(timeoutId);
  }, [settings.enabled, permission, sendLocalNotification]);

  const notifyStreakWarning = useCallback((currentStreak: number) => {
    if (!settings.enabled || !settings.streakWarning || permission !== 'granted') return;

    sendLocalNotification(
      '🔥 Streak at Risk!',
      `Your ${currentStreak}-day streak is about to end! Study now to keep it going.`,
      { tag: 'streak-warning', requireInteraction: true }
    );
  }, [settings.enabled, settings.streakWarning, permission, sendLocalNotification]);

  const notifyPomodoroComplete = useCallback((sessionType: 'work' | 'break') => {
    if (!settings.enabled || !settings.pomodoroAlerts || permission !== 'granted') return;

    if (sessionType === 'work') {
      sendLocalNotification(
        '⏰ Pomodoro Complete!',
        'Great work! Time for a break.',
        { tag: 'pomodoro-work' }
      );
    } else {
      sendLocalNotification(
        '☕ Break Over!',
        'Ready to get back to studying?',
        { tag: 'pomodoro-break' }
      );
    }
  }, [settings.enabled, settings.pomodoroAlerts, permission, sendLocalNotification]);

  const notifyQuizAvailable = useCallback((topic: string) => {
    if (!settings.enabled || !settings.quizReminders || permission !== 'granted') return;

    sendLocalNotification(
      '📝 Quiz Ready!',
      `Your quiz on "${topic}" is ready. Test your knowledge!`,
      { tag: 'quiz-ready' }
    );
  }, [settings.enabled, settings.quizReminders, permission, sendLocalNotification]);

  const updateSettings = useCallback((updates: Partial<NotificationSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  return {
    settings,
    updateSettings,
    isSupported,
    permission,
    isRegistered,
    requestPermission,
    sendLocalNotification,
    scheduleReminder,
    notifyStreakWarning,
    notifyPomodoroComplete,
    notifyQuizAvailable,
  };
};
