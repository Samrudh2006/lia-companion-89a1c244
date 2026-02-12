import { useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
}

interface Memory {
  id: string;
  memory_type: string;
  key: string;
  value: string;
  importance: number;
  remembered: boolean; // Added remembered field
}

interface Document {
  id: string;
  name: string;
  content: string;
}

export type AssistantMode = 'default' | 'ceo' | 'builder' | 'content' | 'operations';
export type LiaState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface ActiveStudySession {
  subject: string;
  duration: string;
  goal: string;
}

export const useLiaChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [mode, setMode] = useState<AssistantMode>('default');
  const [state, setState] = useState<LiaState>('idle');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [activeStudySession, setActiveStudySession] = useState<ActiveStudySession | null>(null); // New state
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load memories and documents on mount
  useEffect(() => {
    loadMemories();
    loadDocuments();
    
    // Add initial greeting
    const greeting: Message = {
      id: 'initial',
      text: "Samrudh AI Command Center online. I'm LIA v2 — your personal AI team. I operate as CEO, Builder, Content, and Operations modes. Give me a task and I'll analyze, classify, and execute. Let's build.",
      isUser: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([greeting]);
  }, []);

  const loadMemories = async () => {
    try {
      const { data, error } = await supabase
        .from('memories')
        .select('*')
        .eq('session_id', sessionId)
        .order('importance', { ascending: false });

      if (error) throw error;
      // Map database data to Memory interface with default remembered value
      const mappedData: Memory[] = (data || []).map(m => ({
        ...m,
        remembered: true, // Default to true since DB doesn't have this column
      }));
      setMemories(mappedData);
    } catch (error) {
      console.error('Error loading memories:', error);
    }
  };

  const loadDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('session_id', sessionId);

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const saveMemory = async (memory: Omit<Memory, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('memories')
        .upsert({
          session_id: sessionId,
          memory_type: memory.memory_type,
          key: memory.key,
          value: memory.value,
          importance: memory.importance,
        }, { 
          onConflict: 'session_id,key',
          ignoreDuplicates: false 
        })
        .select()
        .single();

      if (error) throw error;
      
      // Map to Memory interface with remembered field
      const memoryData: Memory = {
        ...data,
        remembered: memory.remembered ?? true,
      };
      
      setMemories(prev => {
        const existing = prev.findIndex(m => m.key === memory.key);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = memoryData;
          return updated;
        }
        return [...prev, memoryData];
      });

      return memoryData;
    } catch (error) {
      console.error('Error saving memory:', error);
      return null;
    }
  };

  const toggleMemory = async (id: string, remembered: boolean) => {
    // Toggle memory state locally only (DB doesn't have this column)
    setMemories(prev => prev.map(m => 
      m.id === id ? { ...m, remembered } : m
    ));
    return { id, remembered };
  };

  const saveDocument = async (name: string, content: string, fileType?: string) => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .insert({
          session_id: sessionId,
          name,
          content,
          file_type: fileType,
        })
        .select()
        .single();

      if (error) throw error;
      setDocuments(prev => [...prev, data]);
      return data;
    } catch (error) {
      console.error('Error saving document:', error);
      return null;
    }
  };

  const playAudioWithFallback = async (text: string) => {
    // Use Web Speech API for reliable TTS with natural voice selection
    if ('speechSynthesis' in window) {
      return new Promise<void>((resolve, reject) => {
        // Cancel any ongoing speech first
        speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Configure voice settings for natural speech
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        // Get available voices
        const voices = speechSynthesis.getVoices();
        
        // Detect language (simple check for Telugu/Hindi characters)
        const hasTeluguChars = /[\u0C00-\u0C7F]/.test(text);
        const hasHindiChars = /[\u0900-\u097F]/.test(text);
        
        let preferredVoice = null;
        
        if (hasTeluguChars) {
          // Try to find Telugu voice
          preferredVoice = voices.find(v => v.lang.startsWith('te'));
        } else if (hasHindiChars) {
          // Try to find Hindi voice
          preferredVoice = voices.find(v => v.lang.startsWith('hi'));
        }
        
        // Fallback to English female voices
        if (!preferredVoice) {
          preferredVoice = voices.find(v => 
            v.name.toLowerCase().includes('female') || 
            v.name.toLowerCase().includes('samantha') ||
            v.name.toLowerCase().includes('zira') ||
            v.name.toLowerCase().includes('victoria') ||
            v.name.toLowerCase().includes('karen') ||
            v.name.toLowerCase().includes('google') && v.lang.startsWith('en')
          ) || voices.find(v => v.lang.startsWith('en'));
        }
        
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
        
        utterance.onend = () => resolve();
        utterance.onerror = (error) => reject(error);
        
        speechSynthesis.speak(utterance);
      });
    }
    throw new Error('Speech synthesis not supported');
  };

  const playAudio = async (text: string) => {
    try {
      setState('speaking');
      
      // Try ElevenLabs first for premium voice
      try {
        const response = await supabase.functions.invoke('elevenlabs-tts', {
          body: { text },
        });

        if (!response.error && response.data?.audioContent) {
          const audioUrl = `data:audio/mpeg;base64,${response.data.audioContent}`;
          const audio = new Audio(audioUrl);
          audioRef.current = audio;

          audio.onended = () => {
            setState('idle');
            audioRef.current = null;
          };

          audio.onerror = async () => {
            console.warn('ElevenLabs audio failed, using fallback');
            await playAudioWithFallback(text);
            setState('idle');
          };

          await audio.play();
          return;
        }
      } catch (e) {
        console.warn('ElevenLabs TTS failed, using Web Speech API fallback');
      }

      // Fallback to Web Speech API
      await playAudioWithFallback(text);
      setState('idle');
    } catch (error) {
      console.error('Error playing audio:', error);
      setState('idle');
    }
  };

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
    setState('idle');
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    // Check for mode commands
    const lowerText = text.toLowerCase();
    if (lowerText.includes('ceo mode') || lowerText.includes('plan this') || lowerText.includes('break this down')) {
      setMode('ceo');
    } else if (lowerText.includes('builder mode') || lowerText.includes('code this') || lowerText.includes('build this')) {
      setMode('builder');
    } else if (lowerText.includes('content mode') || lowerText.includes('write this') || lowerText.includes('draft this')) {
      setMode('content');
    } else if (lowerText.includes('ops mode') || lowerText.includes('operations mode') || lowerText.includes('track this')) {
      setMode('operations');
    } else if (lowerText.includes('auto mode') || lowerText.includes('default mode')) {
      setMode('default');
    }

    // Add user message
    const userMessage: Message = {
      id: `user_${Date.now()}`,
      text,
      isUser: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, userMessage]);

    // Save to chat history
    await supabase.from('chat_history').insert({
      session_id: sessionId,
      role: 'user',
      content: text,
    });

    setIsLoading(true);
    setState('thinking');

    try {
      // Prepare chat history for context
      const chatHistory = messages.slice(-10).map(m => ({
        role: m.isUser ? 'user' : 'assistant',
        content: m.text,
      }));

      // Filter memories to only include 'remembered' ones
      const activeMemories = memories.filter(m => m.remembered);

      const response = await supabase.functions.invoke('lia-chat', {
        body: {
          message: text,
          sessionId,
          mode,
          memories: activeMemories, // Pass filtered memories
          documents,
          chatHistory,
        },
      });

      if (response.error) throw response.error;

      const { response: liaResponse, memoryHints } = response.data;

      // Save memory hints
      if (memoryHints && memoryHints.length > 0) {
        for (const hint of memoryHints) {
          await saveMemory({
            memory_type: hint.type,
            key: hint.key,
            value: hint.value,
            importance: hint.importance,
            remembered: true, // New memories are remembered by default
          });
        }
      }

      // Add assistant message
      const assistantMessage: Message = {
        id: `assistant_${Date.now()}`,
        text: liaResponse,
        isUser: false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Save to chat history
      await supabase.from('chat_history').insert({
        session_id: sessionId,
        role: 'assistant',
        content: liaResponse,
      });

      // Play audio response
      await playAudio(liaResponse);

    } catch (error) {
      console.error('Error sending message:', error);
      setState('idle');
      
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        text: "I'm sorry, I'm having trouble responding right now. Please try again.",
        isUser: false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, memories, documents, mode, sessionId, saveMemory, playAudio]);

  const clearMemory = async (key?: string) => {
    try {
      if (key) {
        await supabase.from('memories').delete().eq('session_id', sessionId).eq('key', key);
        setMemories(prev => prev.filter(m => m.key !== key));
      } else {
        await supabase.from('memories').delete().eq('session_id', sessionId);
        setMemories([]);
      }
    } catch (error) {
      console.error('Error clearing memory:', error);
    }
  };

  return {
    messages,
    memories,
    documents,
    mode,
    state,
    isLoading,
    sessionId,
    activeStudySession, // Expose active study session
    setMode,
    setState,
    sendMessage,
    saveMemory,
    toggleMemory,
    saveDocument,
    clearMemory,
    stopSpeaking,
    loadMemories,
    setActiveStudySession, // Expose setter for active study session
  };
};