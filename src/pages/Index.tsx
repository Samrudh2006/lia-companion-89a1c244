import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LiaAvatar, LiaState } from "@/components/LiaAvatar";
import { ModeIndicator, AssistantMode } from "@/components/ModeIndicator";
import { StatusIndicator } from "@/components/StatusIndicator";
import { ChatInput } from "@/components/ChatInput";
import { ChatMessage } from "@/components/ChatMessage";
import { WaveformVisualizer } from "@/components/WaveformVisualizer";
import { MemoryPanel } from "@/components/MemoryPanel";
import { DocumentPanel } from "@/components/DocumentPanel";
import { useLiaChat } from "@/hooks/useLiaChat";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import { Sparkles, Brain, FileText, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const {
    messages,
    memories,
    documents,
    mode,
    state,
    isLoading,
    setMode,
    setState,
    sendMessage,
    saveDocument,
    clearMemory,
    stopSpeaking,
  } = useLiaChat();

  const [isMemoryPanelOpen, setIsMemoryPanelOpen] = useState(false);
  const [isDocumentPanelOpen, setIsDocumentPanelOpen] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isMuted, setIsMuted] = useState(false);

  const handleVoiceTranscript = useCallback((text: string) => {
    setInterimTranscript("");
    setState("idle");
    
    // Check for wake word
    const lowerText = text.toLowerCase();
    if (lowerText.includes("hey lia") || lowerText.includes("lia")) {
      toast.success("Yes, I'm here. What can I help you with?");
    }
    
    sendMessage(text);
  }, [sendMessage, setState]);

  const handleInterimTranscript = useCallback((text: string) => {
    setInterimTranscript(text);
  }, []);

  const { isListening, isSupported, toggleListening, stopListening } = useVoiceRecognition({
    onTranscript: handleVoiceTranscript,
    onInterimTranscript: handleInterimTranscript,
    continuous: false,
    language: "en-US",
  });

  // Sync listening state with LIA state
  useEffect(() => {
    if (isListening) {
      setState("listening");
    } else if (state === "listening") {
      setState("idle");
    }
  }, [isListening, state, setState]);

  const handleVoiceToggle = useCallback(() => {
    if (!isSupported) {
      toast.error("Voice recognition is not supported in your browser.");
      return;
    }
    toggleListening();
  }, [isSupported, toggleListening]);

  const handleMuteToggle = useCallback(() => {
    setIsMuted(prev => {
      if (!prev) {
        stopSpeaking();
      }
      return !prev;
    });
  }, [stopSpeaking]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gradient">LIA</h1>
            <p className="text-xs text-muted-foreground">Personal AI Assistant</p>
          </div>
        </div>
        
        <div className="hidden md:block">
          <ModeIndicator mode={mode} onModeChange={setMode} />
        </div>

        <div className="flex items-center gap-2">
          {/* Mute button */}
          <button
            onClick={handleMuteToggle}
            className={`p-2 rounded-full transition-colors ${
              isMuted ? "bg-destructive/20 text-destructive" : "hover:bg-secondary text-muted-foreground"
            }`}
            title={isMuted ? "Unmute voice" : "Mute voice"}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          {/* Memory panel button */}
          <button
            onClick={() => setIsMemoryPanelOpen(prev => !prev)}
            className={`p-2 rounded-full transition-colors ${
              isMemoryPanelOpen ? "bg-primary/20 text-primary" : "hover:bg-secondary text-muted-foreground"
            }`}
            title="View memories"
          >
            <Brain className="w-5 h-5" />
            {memories.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                {memories.length}
              </span>
            )}
          </button>

          {/* Document panel button */}
          <button
            onClick={() => setIsDocumentPanelOpen(prev => !prev)}
            className={`p-2 rounded-full transition-colors ${
              isDocumentPanelOpen ? "bg-primary/20 text-primary" : "hover:bg-secondary text-muted-foreground"
            }`}
            title="View documents"
          >
            <FileText className="w-5 h-5" />
            {documents.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                {documents.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile mode indicator */}
      <div className="md:hidden px-4 py-2 border-b border-border/30">
        <ModeIndicator mode={mode} onModeChange={setMode} />
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Avatar section */}
        <div className="lg:w-1/2 flex flex-col items-center justify-center py-8 lg:py-0 border-b lg:border-b-0 lg:border-r border-border/30 min-h-[300px] lg:min-h-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-6"
          >
            <LiaAvatar state={state} />
            
            <div className="flex flex-col items-center gap-4">
              <StatusIndicator state={state} />
              
              {/* Interim transcript display */}
              <AnimatePresence>
                {interimTranscript && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-sm text-muted-foreground italic max-w-xs text-center"
                  >
                    "{interimTranscript}..."
                  </motion.div>
                )}
              </AnimatePresence>
              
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
        <div className="lg:w-1/2 flex flex-col flex-1 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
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
            
            {/* Loading indicator */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-muted-foreground"
              >
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      className="w-2 h-2 rounded-full bg-primary"
                    />
                  ))}
                </div>
                <span className="text-sm">LIA is thinking...</span>
              </motion.div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border/30">
            <ChatInput
              onSend={sendMessage}
              isListening={isListening}
              onVoiceToggle={handleVoiceToggle}
              placeholder={isSupported ? 'Type a message or say "Hey LIA"...' : "Type a message..."}
            />
          </div>
        </div>
      </main>

      {/* Side panels */}
      <MemoryPanel
        memories={memories}
        onClearMemory={clearMemory}
        isOpen={isMemoryPanelOpen}
        onClose={() => setIsMemoryPanelOpen(false)}
      />

      <DocumentPanel
        documents={documents}
        onUploadDocument={saveDocument}
        isOpen={isDocumentPanelOpen}
        onClose={() => setIsDocumentPanelOpen(false)}
      />

      {/* Subtle background gradient */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-lia-glow-secondary/5 rounded-full blur-3xl" />
      </div>
    </div>
  );
};

export default Index;
