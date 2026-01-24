import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LiaAvatar, LiaState } from "@/components/LiaAvatar";
import { ModeIndicator, AssistantMode } from "@/components/ModeIndicator";
import { StatusIndicator } from "@/components/StatusIndicator";
import { ChatInput } from "@/components/ChatInput";
import { ChatMessage } from "@/components/ChatMessage";
import { WaveformVisualizer } from "@/components/WaveformVisualizer";
import { Sparkles } from "lucide-react";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
}

const Index = () => {
  const [state, setState] = useState<LiaState>("idle");
  const [mode, setMode] = useState<AssistantMode>("default");
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm LIA, your personal AI assistant. Say \"Hey LIA\" or click the microphone to start talking with me.",
      isUser: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  // Simulate state changes for demo
  const simulateResponse = useCallback(async (userMessage: string) => {
    // Check for mode commands
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes("study mode") || lowerMessage.includes("help me study") || lowerMessage.includes("teach me")) {
      setMode("study");
    } else if (lowerMessage.includes("focus mode")) {
      setMode("focus");
    }

    // Thinking state
    setState("thinking");
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Speaking state
    setState("speaking");
    
    // Generate response based on mode and message
    let response = "";
    
    if (lowerMessage.includes("hey lia") || lowerMessage.includes("lia")) {
      response = "Yes, I'm here. What can I help you with?";
    } else if (mode === "study") {
      response = "I'm in study mode. Let me explain that step by step for you. What topic would you like to explore?";
    } else if (mode === "focus") {
      response = "Got it. Let's stay focused.";
    } else {
      response = "I understand. Let me help you with that. Is there anything specific you'd like me to clarify?";
    }
    
    const newMessage: Message = {
      id: Date.now().toString(),
      text: response,
      isUser: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    
    setMessages(prev => [...prev, newMessage]);
    
    // Return to idle after speaking
    await new Promise(resolve => setTimeout(resolve, 2000));
    setState("idle");
  }, [mode]);

  const handleSendMessage = useCallback((text: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    
    setMessages(prev => [...prev, userMessage]);
    simulateResponse(text);
  }, [simulateResponse]);

  const handleVoiceToggle = useCallback(() => {
    setIsListening(prev => {
      const newState = !prev;
      if (newState) {
        setState("listening");
        // Simulate voice input after 3 seconds
        setTimeout(() => {
          setIsListening(false);
          handleSendMessage("Hey LIA, how are you today?");
        }, 3000);
      } else {
        setState("idle");
      }
      return newState;
    });
  }, [handleSendMessage]);

  // Update listening state
  useEffect(() => {
    if (isListening) {
      setState("listening");
    }
  }, [isListening]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gradient">LIA</h1>
            <p className="text-xs text-muted-foreground">Personal AI Assistant</p>
          </div>
        </div>
        
        <ModeIndicator mode={mode} onModeChange={setMode} />
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col lg:flex-row">
        {/* Avatar section */}
        <div className="lg:w-1/2 flex flex-col items-center justify-center py-8 lg:py-0 border-b lg:border-b-0 lg:border-r border-border/30">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-8"
          >
            <LiaAvatar state={state} />
            
            <div className="flex flex-col items-center gap-4">
              <StatusIndicator state={state} />
              
              <AnimatePresence>
                {state === "speaking" && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <WaveformVisualizer isActive={state === "speaking"} barCount={7} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Chat section */}
        <div className="lg:w-1/2 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence mode="popLayout">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message.text}
                  isUser={message.isUser}
                  timestamp={message.timestamp}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border/30">
            <ChatInput
              onSend={handleSendMessage}
              isListening={isListening}
              onVoiceToggle={handleVoiceToggle}
            />
          </div>
        </div>
      </main>

      {/* Subtle background gradient */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-lia-glow-secondary/5 rounded-full blur-3xl" />
      </div>
    </div>
  );
};

export default Index;
