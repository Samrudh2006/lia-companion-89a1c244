 import { useState, useEffect, useCallback } from 'react';
 import { toast } from 'sonner';
 
 export interface NotificationSchedule {
   type: 'study_reminder' | 'streak_warning' | 'break_reminder' | 'review_due';
   title: string;
   body: string;
   scheduledAt: Date;
 }
 
 export const usePushNotifications = () => {
   const [permission, setPermission] = useState<NotificationPermission>('default');
   const [isSupported, setIsSupported] = useState(false);
 
   useEffect(() => {
     setIsSupported('Notification' in window);
     if ('Notification' in window) {
       setPermission(Notification.permission);
     }
   }, []);
 
   const requestPermission = useCallback(async () => {
     if (!isSupported) {
       toast.error('Push notifications are not supported in this browser');
       return false;
     }
 
     try {
       const result = await Notification.requestPermission();
       setPermission(result);
       
       if (result === 'granted') {
         toast.success('Notifications enabled!');
         // Show a test notification
         new Notification('LIA Study Assistant', {
           body: 'You will now receive study reminders!',
           icon: '/favicon.ico',
           badge: '/favicon.ico',
         });
         return true;
       } else if (result === 'denied') {
         toast.error('Notifications were denied. Please enable them in browser settings.');
         return false;
       }
       return false;
     } catch (error) {
       console.error('Error requesting notification permission:', error);
       toast.error('Failed to request notification permission');
       return false;
     }
   }, [isSupported]);
 
   const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
     if (!isSupported || permission !== 'granted') {
       return null;
     }
 
     try {
       return new Notification(title, {
         icon: '/favicon.ico',
         badge: '/favicon.ico',
         ...options,
       });
     } catch (error) {
       console.error('Error sending notification:', error);
       return null;
     }
   }, [isSupported, permission]);
 
   const scheduleStudyReminder = useCallback((minutesFromNow: number = 60) => {
     if (permission !== 'granted') return;
 
     setTimeout(() => {
       sendNotification('Time to Study! 📚', {
         body: 'Your study session is ready. Let\'s continue learning!',
         tag: 'study-reminder',
         requireInteraction: true,
       });
     }, minutesFromNow * 60 * 1000);
   }, [permission, sendNotification]);
 
   const sendStreakWarning = useCallback(() => {
     sendNotification('Protect Your Streak! 🔥', {
       body: 'You haven\'t studied today. Complete a session to keep your streak!',
       tag: 'streak-warning',
       requireInteraction: true,
     });
   }, [sendNotification]);
 
   const sendBreakReminder = useCallback(() => {
     sendNotification('Take a Break! ☕', {
       body: 'You\'ve been studying for a while. Take a 5-minute break!',
       tag: 'break-reminder',
     });
   }, [sendNotification]);
 
   const sendReviewDueNotification = useCallback((cardCount: number) => {
     sendNotification('Flashcards Due! 🎴', {
       body: `You have ${cardCount} flashcards ready for review.`,
       tag: 'review-due',
       requireInteraction: true,
     });
   }, [sendNotification]);
 
   return {
     permission,
     isSupported,
     requestPermission,
     sendNotification,
     scheduleStudyReminder,
     sendStreakWarning,
     sendBreakReminder,
     sendReviewDueNotification,
   };
 };