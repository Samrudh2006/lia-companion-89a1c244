 import { useState, useEffect, useCallback } from 'react';
 import { supabase } from '@/integrations/supabase/client';
 
 export interface Settings {
   voiceEnabled: boolean;
   autoListen: boolean;
   volume: number;
   speechRate: number;
   notifications: boolean;
   darkMode: boolean;
   language: string;
   glowEffects: boolean;
   soundEffects: boolean;
   privacyMode: boolean;
   voiceId?: string;
 }
 
 const DEFAULT_SETTINGS: Settings = {
   voiceEnabled: true,
   autoListen: false,
   volume: 0.8,
   speechRate: 1,
   notifications: true,
   darkMode: true,
   language: "en-US",
   glowEffects: true,
   soundEffects: true,
   privacyMode: false,
   voiceId: "JBFqnCBsd6RMkjVDRZzb",
 };
 
 export const useSettings = (sessionId: string) => {
   const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
   const [isLoading, setIsLoading] = useState(true);
 
   // Load settings from database
   useEffect(() => {
     const loadSettings = async () => {
       try {
         const { data, error } = await supabase
           .from('user_settings')
           .select('*')
           .eq('session_id', sessionId)
           .single();
 
         if (error && error.code !== 'PGRST116') {
           console.error('Error loading settings:', error);
         }
 
         if (data) {
           setSettings({
             voiceEnabled: data.voice_enabled ?? DEFAULT_SETTINGS.voiceEnabled,
             autoListen: data.auto_listen ?? DEFAULT_SETTINGS.autoListen,
             volume: data.volume ?? DEFAULT_SETTINGS.volume,
             speechRate: data.speech_rate ?? DEFAULT_SETTINGS.speechRate,
             notifications: data.notifications ?? DEFAULT_SETTINGS.notifications,
             darkMode: data.dark_mode ?? DEFAULT_SETTINGS.darkMode,
             language: data.language ?? DEFAULT_SETTINGS.language,
             glowEffects: data.glow_effects ?? DEFAULT_SETTINGS.glowEffects,
             soundEffects: data.sound_effects ?? DEFAULT_SETTINGS.soundEffects,
             privacyMode: data.privacy_mode ?? DEFAULT_SETTINGS.privacyMode,
             voiceId: data.voice_id ?? DEFAULT_SETTINGS.voiceId,
           });
         }
       } catch (error) {
         console.error('Error loading settings:', error);
       } finally {
         setIsLoading(false);
       }
     };
 
     if (sessionId) {
       loadSettings();
     }
   }, [sessionId]);
 
   // Apply dark mode
   useEffect(() => {
     if (settings.darkMode) {
       document.documentElement.classList.add('dark');
     } else {
       document.documentElement.classList.remove('dark');
     }
   }, [settings.darkMode]);
 
   // Apply glow effects
   useEffect(() => {
     if (settings.glowEffects) {
       document.documentElement.classList.remove('no-glow');
     } else {
       document.documentElement.classList.add('no-glow');
     }
   }, [settings.glowEffects]);
 
   // Save settings to database
   const updateSettings = useCallback(async (key: keyof Settings, value: any) => {
     setSettings(prev => ({ ...prev, [key]: value }));
 
     // Map Settings keys to database column names
     const dbKeyMap: Record<keyof Settings, string> = {
       voiceEnabled: 'voice_enabled',
       autoListen: 'auto_listen',
       volume: 'volume',
       speechRate: 'speech_rate',
       notifications: 'notifications',
       darkMode: 'dark_mode',
       language: 'language',
       glowEffects: 'glow_effects',
       soundEffects: 'sound_effects',
       privacyMode: 'privacy_mode',
       voiceId: 'voice_id',
     };
 
     const dbKey = dbKeyMap[key];
 
     try {
       const { error } = await supabase
         .from('user_settings')
         .upsert({
           session_id: sessionId,
           [dbKey]: value,
           updated_at: new Date().toISOString(),
         }, {
           onConflict: 'session_id',
         });
 
       if (error) {
         console.error('Error saving settings:', error);
       }
     } catch (error) {
       console.error('Error saving settings:', error);
     }
   }, [sessionId]);
 
   return {
     settings,
     isLoading,
     updateSettings,
   };
 };