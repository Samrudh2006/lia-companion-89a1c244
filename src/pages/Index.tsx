import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LiaAvatarRealistic, LiaState, LiaMood } from "@/components/LiaAvatarRealistic";
import { ModeIndicator, AssistantMode } from "@/components/ModeIndicator";
import { StatusIndicator } from "@/components/StatusIndicator";
import { ChatInput } from "@/components/ChatInput";
import { ChatMessage } from "@/components/ChatMessage";
import { WaveformVisualizer } from "@/components/WaveformVisualizer";
import { MemoryPanel } from "@/components/MemoryPanel";
import { DocumentPanel } from "@/components/DocumentPanel";
import { SettingsPanel } from "@/components/SettingsPanel";
import { FloatingWidget } from "@/components/FloatingWidget";
import { AIToolsPanel, AITool } from "@/components/AIToolsPanel";
import { StudyToolsPanel, StudyTool } from "@/components/StudyToolsPanel";
import { PomodoroTimer } from "@/components/PomodoroTimer";
import { FlashcardSystem } from "@/components/FlashcardSystem";
import { StudyPlanner } from "@/components/StudyPlanner";
import { ProgressAnalytics } from "@/components/ProgressAnalytics";
import { NotebookLM } from "@/components/NotebookLM";
import { StudySessionStarter } from "@/components/StudySessionStarter";
import { ExplainConcept } from "@/components/ExplainConcept";
import { StudySessionIndicator } from "@/components/StudySessionIndicator";
import { DailyStudyBrainPanel } from "@/components/DailyStudyBrainPanel";
import { GamificationPanel } from "@/components/GamificationPanel";
import { QuizGenerator } from "@/components/QuizGenerator";
import { CollaborativeStudy } from "@/components/CollaborativeStudy";
import { KeyboardShortcutsHelp } from "@/components/KeyboardShortcutsHelp";
import { OfflineModeIndicator } from "@/components/OfflineModeIndicator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useLiaChat } from "@/hooks/useLiaChat";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import { useKeyboardShortcuts, createAppShortcuts } from "@/hooks/useKeyboardShortcuts";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { 
  Sparkles, Brain, FileText, Volume2, VolumeX, Settings, 
  Minimize2, Zap, BookOpen, Target, Timer, Layers, BarChart3, Calendar, BookMarked, GraduationCap, LayoutDashboard,
  Trophy, Users, HelpCircle, Keyboard
} from "lucide-react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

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
    toggleMemory,
    stopSpeaking,
    sessionId,
    activeStudySession, // New
    setActiveStudySession, // New
  } = useLiaChat();

  const [isMemoryPanelOpen, setIsMemoryPanelOpen] = useState(false);
  const [isDocumentPanelOpen, setIsDocumentPanelOpen] = useState(false);
  const [isSettingsPanelOpen, setIsSettingsPanelOpen] = useState(false);
  const [isAIToolsPanelOpen, setIsAIToolsPanelOpen] = useState(false);
  const [isStudyToolsPanelOpen, setIsStudyToolsPanelOpen] = useState(false);
  const [isPomodoroOpen, setIsPomodoroOpen] = useState(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false);
  const [isStudyPlannerOpen, setIsStudyPlannerOpen] = useState(false);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isStudySessionStarterOpen, setIsStudySessionStarterOpen] = useState(false);
  const [isExplainConceptOpen, setIsExplainConceptOpen] = useState(false);
  const [isDailyStudyBrainOpen, setIsDailyStudyBrainOpen] = useState(false);
  const [isGamificationOpen, setIsGamificationOpen] = useState(false);
  const [isQuizGeneratorOpen, setIsQuizGeneratorOpen] = useState(false);
  const [isCollaborativeOpen, setIsCollaborativeOpen] = useState(false);
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const [isFloatingMode, setIsFloatingMode] = useState(false);
  const [liaMood, setLiaMood] = useState<LiaMood>("neutral");
  const chatInputRef = useRef<HTMLInputElement>(null);
  
  // Settings state
  const [settings, setSettings] = useState({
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
  });

  const handleSettingsChange = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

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
    language: settings.language,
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

  const handleAIToolSelect = useCallback((tool: AITool) => {
    setIsAIToolsPanelOpen(false);
    if (tool.id === "timer") {
      setIsPomodoroOpen(true);
      return;
    }
    sendMessage(`${tool.prompt} `);
  }, [sendMessage]);

  const handleStudyToolSelect = useCallback((tool: StudyTool) => {
    setIsStudyToolsPanelOpen(false);
    if (tool.id === "pomodoro") {
      setIsPomodoroOpen(true);
      return;
    }
    if (tool.id === "flashcards") {
      setIsFlashcardsOpen(true);
      return;
    }
    if (tool.id === "goals") {
      setIsStudyPlannerOpen(true);
      return;
    }
    if (tool.id === "review") {
      setIsNotebookOpen(true);
      return;
    }
    if (tool.id === "start_session") {
      setIsStudySessionStarterOpen(true);
      return;
    }
    if (tool.id === "explain") {
      setIsExplainConceptOpen(true);
      return;
    }
    sendMessage(`${tool.prompt} `);
  }, [sendMessage]);

  // Initialize push notifications
  const { notifyStreakWarning, notifyPomodoroComplete } = usePushNotifications(sessionId);

  // Keyboard shortcuts
  const shortcuts = createAppShortcuts({
    togglePomodoro: () => setIsPomodoroOpen(prev => !prev),
    toggleFlashcards: () => setIsFlashcardsOpen(prev => !prev),
    toggleQuiz: () => setIsQuizGeneratorOpen(prev => !prev),
    toggleVoice: handleVoiceToggle,
    toggleSettings: () => setIsSettingsPanelOpen(prev => !prev),
    toggleDashboard: () => setIsDailyStudyBrainOpen(prev => !prev),
    toggleGamification: () => setIsGamificationOpen(prev => !prev),
    toggleStudyPlanner: () => setIsStudyPlannerOpen(prev => !prev),
    toggleNotebook: () => setIsNotebookOpen(prev => !prev),
    toggleProgress: () => setIsProgressOpen(prev => !prev),
    focusChat: () => chatInputRef.current?.focus(),
    newFlashcard: () => {
      setIsFlashcardsOpen(true);
      // Could trigger new card creation
    },
    startStudySession: () => setIsStudySessionStarterOpen(true),
    toggleMute: handleMuteToggle,
    showShortcuts: () => setIsShortcutsHelpOpen(true),
  });

  useKeyboardShortcuts(shortcuts, { enabled: true });

  // Auto-open tools panel based on mode
  useEffect(() => {
    if (mode === "focus") {
      setIsAIToolsPanelOpen(true);
      setIsStudyToolsPanelOpen(false);
    } else if (mode === "study") {
      setIsStudyToolsPanelOpen(true);
      setIsAIToolsPanelOpen(false);
    } else {
      setIsAIToolsPanelOpen(false);
      setIsStudyToolsPanelOpen(false);
    }
  }, [mode]);

  const lastAssistantMessage = messages.filter(m => !m.isUser).slice(-1)[0]?.text;

  // Floating widget mode
  if (isFloatingMode) {
    return (
      <>
        <FloatingWidget
          isVisible={isFloatingMode}
          state={state}
          isListening={isListening}
          onExpand={() => setIsFloatingMode(false)}
          onClose={() => setIsFloatingMode(false)}
          onVoiceToggle={handleVoiceToggle}
          lastMessage={lastAssistantMessage}
        />
        
        {/* Background gradient for floating mode */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-lia-glow-secondary/5 rounded-full blur-3xl" />
        </div>
      </>
    );
  }

  const disabledInFocusMode = mode === "focus";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 lg:px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-lia-glow-secondary flex items-center justify-center"
          >
            <Sparkles className="w-6 h-6 text-primary-foreground" />
          </motion.div>
          <div>
            <h1 className="text-lg font-semibold text-gradient">LIA</h1>
            <p className="text-xs text-muted-foreground">Personal AI Assistant</p>
          </div>
        </div>
        
        <div className="hidden md:block">
          <ModeIndicator mode={mode} onModeChange={setMode} />
        </div>

        <div className="flex items-center gap-2">
          {activeStudySession && (
            <StudySessionIndicator session={activeStudySession} />
          )}

          {/* Gamification Hub */}
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsGamificationOpen(true)}
                className={`p-2 rounded-full bg-yellow-500/20 text-yellow-500 transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Gamification & Achievements"
                disabled={disabledInFocusMode}
              >
                <Trophy className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          {/* Quiz Generator */}
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsQuizGeneratorOpen(true)}
                className={`p-2 rounded-full bg-pink-500/20 text-pink-400 transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="AI Quiz Generator"
                disabled={disabledInFocusMode}
              >
                <HelpCircle className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          {/* Collaborative Study */}
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsCollaborativeOpen(true)}
                className={`p-2 rounded-full bg-cyan-500/20 text-cyan-400 transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Collaborative Study"
                disabled={disabledInFocusMode}
              >
                <Users className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          {/* Daily Study Brain button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsDailyStudyBrainOpen(true)}
                className={`p-2 rounded-full bg-primary/20 text-primary transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Daily Study Brain"
                disabled={disabledInFocusMode}
              >
                <LayoutDashboard className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          {/* Mode-specific tools button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsStudySessionStarterOpen(true)}
                className={`p-2 rounded-full bg-blue-500/20 text-blue-400 transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Start Study Session"
                disabled={disabledInFocusMode}
              >
                <GraduationCap className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsStudyPlannerOpen(true)}
                className={`p-2 rounded-full bg-blue-500/20 text-blue-400 transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="AI Study Planner"
                disabled={disabledInFocusMode}
              >
                <Calendar className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsNotebookOpen(true)}
                className={`p-2 rounded-full bg-emerald-500/20 text-emerald-400 transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Study Notebook"
                disabled={disabledInFocusMode}
              >
                <BookMarked className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsProgressOpen(true)}
                className={`p-2 rounded-full bg-purple-500/20 text-purple-400 transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Progress Analytics"
                disabled={disabledInFocusMode}
              >
                <BarChart3 className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsPomodoroOpen(true)}
                className={`p-2 rounded-full bg-lia-listening/20 text-lia-listening transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Pomodoro Timer"
                disabled={disabledInFocusMode}
              >
                <Timer className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsFlashcardsOpen(true)}
                className={`p-2 rounded-full bg-lia-listening/20 text-lia-listening transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Flashcards"
                disabled={disabledInFocusMode}
              >
                <Layers className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>
          
          {mode === "focus" && (
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsAIToolsPanelOpen(true)}
                  className="p-2 rounded-full bg-primary/20 text-primary glow-icon transition-colors opacity-50 cursor-not-allowed"
                  title="AI Tools"
                  disabled={true}
                >
                  <Zap className="w-5 h-5" />
                </motion.button>
              </TooltipTrigger>
              <TooltipContent>Disabled in Focus Mode</TooltipContent>
            </Tooltip>
          )}
          
          {mode === "study" && (
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsStudyToolsPanelOpen(true)}
                  className={`p-2 rounded-full bg-lia-listening/20 text-lia-listening transition-colors ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                  title="Study Tools"
                  disabled={disabledInFocusMode}
                >
                  <BookOpen className="w-5 h-5 icon-glow-green" />
                </motion.button>
              </TooltipTrigger>
              {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
            </Tooltip>
          )}

          {/* Float mode button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsFloatingMode(true)}
            className="p-2 rounded-full hover:bg-secondary text-muted-foreground transition-colors"
            title="Floating widget mode"
          >
            <Minimize2 className="w-5 h-5" />
          </motion.button>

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
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setIsMemoryPanelOpen(prev => !prev)}
                className={`relative p-2 rounded-full transition-colors ${
                  isMemoryPanelOpen ? "bg-primary/20 text-primary" : "hover:bg-secondary text-muted-foreground"
                } ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="View memories"
                disabled={disabledInFocusMode}
              >
                <Brain className="w-5 h-5" />
                {memories.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                    {memories.length}
                  </span>
                )}
              </button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          {/* Document panel button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setIsDocumentPanelOpen(prev => !prev)}
                className={`relative p-2 rounded-full transition-colors ${
                  isDocumentPanelOpen ? "bg-primary/20 text-primary" : "hover:bg-secondary text-muted-foreground"
                } ${disabledInFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="View documents"
                disabled={disabledInFocusMode}
              >
                <FileText className="w-5 h-5" />
                {documents.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                    {documents.length}
                  </span>
                )}
              </button>
            </TooltipTrigger>
            {disabledInFocusMode && <TooltipContent>Disabled in Focus Mode</TooltipContent>}
          </Tooltip>

          {/* Offline Mode Indicator */}
          <OfflineModeIndicator />

          {/* Keyboard Shortcuts Help */}
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsShortcutsHelpOpen(true)}
                className="p-2 rounded-full hover:bg-secondary text-muted-foreground transition-colors"
                title="Keyboard Shortcuts (?)"
              >
                <Keyboard className="w-5 h-5" />
              </motion.button>
            </TooltipTrigger>
            <TooltipContent>Keyboard Shortcuts (?)</TooltipContent>
          </Tooltip>

          {/* Settings button */}
          <motion.button
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsSettingsPanelOpen(true)}
            className="p-2 rounded-full hover:bg-secondary text-muted-foreground transition-colors"
            title="Settings (Ctrl+,)"
          >
            <Settings className="w-5 h-5" />
          </motion.button>
        </div>
      </header>

      {/* Mobile mode indicator */}
      <div className="md:hidden px-4 py-2 border-b border-border/30">
        <ModeIndicator mode={mode} onModeChange={setMode} />
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Avatar section */}
        <div className="lg:w-1/2 flex flex-col items-center justify-center py-8 lg:py-0 border-b lg:border-b-0 lg:border-r border-border/30 min-h-[350px] lg:min-h-0 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-6"
          >
            <LiaAvatarRealistic state={state} mood={liaMood} />
            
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

          {/* Mode indicator overlay */}
          <AnimatePresence>
            {mode !== "default" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2"
              >
                <div className={`px-4 py-2 rounded-full flex items-center gap-2 ${
                  mode === "study" 
                    ? "bg-lia-listening/20 text-lia-listening border border-lia-listening/30" 
                    : "bg-lia-thinking/20 text-lia-thinking border border-lia-thinking/30"
                }`}>
                  {mode === "study" ? (
                    <BookOpen className="w-4 h-4" />
                  ) : (
                    <Target className="w-4 h-4" />
                  )}
                  <span className="text-sm font-medium capitalize">{mode} Mode Active</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
              placeholder={isSupported ? (mode === "focus" ? "Stay focused. What's next?" : 'Type a message or say "Hey LIA"...') : "Type a message..."}
            />
          </div>
        </div>
      </main>

      {/* Side panels */}
      <MemoryPanel
        memories={memories}
        onClearMemory={clearMemory}
        onToggleMemory={toggleMemory}
        isOpen={isMemoryPanelOpen}
        onClose={() => setIsMemoryPanelOpen(false)}
      />

      <DocumentPanel
        documents={documents}
        onUploadDocument={saveDocument}
        isOpen={isDocumentPanelOpen}
        onClose={() => setIsDocumentPanelOpen(false)}
      />

      <SettingsPanel
        isOpen={isSettingsPanelOpen}
        onClose={() => setIsSettingsPanelOpen(false)}
        settings={settings}
        onSettingsChange={handleSettingsChange}
      />

      <AIToolsPanel
        isOpen={isAIToolsPanelOpen}
        onClose={() => setIsAIToolsPanelOpen(false)}
        onToolSelect={handleAIToolSelect}
      />

      <StudyToolsPanel
        isOpen={isStudyToolsPanelOpen}
        onClose={() => setIsStudyToolsPanelOpen(false)}
        onToolSelect={handleStudyToolSelect}
      />

      <PomodoroTimer
        isOpen={isPomodoroOpen}
        onClose={() => setIsPomodoroOpen(false)}
        sessionId={sessionId}
        sendMessage={sendMessage} // Pass sendMessage for end-of-session ritual
      />

      <FlashcardSystem
        isOpen={isFlashcardsOpen}
        onClose={() => setIsFlashcardsOpen(false)}
        sessionId={sessionId}
      />

      <StudyPlanner
        isOpen={isStudyPlannerOpen}
        onClose={() => setIsStudyPlannerOpen(false)}
        sessionId={sessionId}
      />

      <ProgressAnalytics
        isOpen={isProgressOpen}
        onClose={() => setIsProgressOpen(false)}
        sessionId={sessionId}
      />

      <NotebookLM
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        sessionId={sessionId}
      />

      <StudySessionStarter
        isOpen={isStudySessionStarterOpen}
        onClose={() => setIsStudySessionStarterOpen(false)}
        sessionId={sessionId}
        onStartPomodoro={() => {
          setIsStudySessionStarterOpen(false);
          setIsPomodoroOpen(true);
        }}
        onStartFlashcards={() => {
          setIsStudySessionStarterOpen(false);
          setIsFlashcardsOpen(true);
        }}
        onStartQuiz={() => {
          setIsStudySessionStarterOpen(false);
          setIsNotebookOpen(true);
        }}
        sendMessage={sendMessage}
        setActiveStudySession={setActiveStudySession} // Pass to update active session
      />

      <ExplainConcept
        isOpen={isExplainConceptOpen}
        onClose={() => setIsExplainConceptOpen(false)}
        sendMessage={sendMessage}
      />

      <DailyStudyBrainPanel
        isOpen={isDailyStudyBrainOpen}
        onClose={() => setIsDailyStudyBrainOpen(false)}
        sessionId={sessionId}
        onStartPomodoro={() => {
          setIsDailyStudyBrainOpen(false);
          setIsPomodoroOpen(true);
        }}
        onStartFlashcards={() => {
          setIsDailyStudyBrainOpen(false);
          setIsFlashcardsOpen(true);
        }}
        sendMessage={sendMessage}
      />

      {/* Gamification Panel */}
      <GamificationPanel
        isOpen={isGamificationOpen}
        onClose={() => setIsGamificationOpen(false)}
        sessionId={sessionId}
      />

      {/* Quiz Generator */}
      <QuizGenerator
        isOpen={isQuizGeneratorOpen}
        onClose={() => setIsQuizGeneratorOpen(false)}
        sessionId={sessionId}
      />

      {/* Collaborative Study */}
      <CollaborativeStudy
        isOpen={isCollaborativeOpen}
        onClose={() => setIsCollaborativeOpen(false)}
        sessionId={sessionId}
      />

      {/* Keyboard Shortcuts Help */}
      <KeyboardShortcutsHelp
        isOpen={isShortcutsHelpOpen}
        onClose={() => setIsShortcutsHelpOpen(false)}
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