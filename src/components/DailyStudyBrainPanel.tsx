import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, LayoutDashboard, Clock, Brain, Target, Sparkles, 
  Play, Layers, FileQuestion, RefreshCw, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface DailyStudyBrainPanelProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  onStartPomodoro: () => void;
  onStartFlashcards: () => void;
  sendMessage: (message: string) => void;
}

interface PomodoroSession {
  id: string;
  task_name: string;
  duration_minutes: number;
  started_at: string;
  completed: boolean;
}

interface Flashcard {
  id: string;
  front: string;
  back: string;
  difficulty: number;
  review_count: number;
}

export const DailyStudyBrainPanel = ({ 
  isOpen, 
  onClose, 
  sessionId, 
  onStartPomodoro, 
  onStartFlashcards,
  sendMessage
}: DailyStudyBrainPanelProps) => {
  const [todaySessions, setTodaySessions] = useState<PomodoroSession[]>([]);
  const [weakTopics, setWeakTopics] = useState<string[]>([]);
  const [suggestedNextSession, setSuggestedNextSession] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const loadDailyData = async () => {
    setLoading(true);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    try {
      // Fetch today's Pomodoro sessions
      const { data: pomodoroData, error: pomodoroError } = await supabase
        .from('pomodoro_sessions')
        .select('*')
        .eq('session_id', sessionId)
        .gte('started_at', today.toISOString())
        .lt('started_at', tomorrow.toISOString())
        .order('started_at', { ascending: false });

      if (pomodoroError) throw pomodoroError;
      setTodaySessions(pomodoroData || []);

      // Fetch flashcards to determine weak topics
      const { data: flashcardData, error: flashcardError } = await supabase
        .from('flashcards')
        .select('*')
        .eq('session_id', sessionId)
        .order('difficulty', { ascending: true }); // Lower difficulty = weaker

      if (flashcardError) throw flashcardError;

      const weakCards = (flashcardData || []).filter(card => (card.difficulty || 0) <= 2);
      const uniqueWeakTopics = Array.from(new Set(weakCards.map(card => card.deck_name || "General")));
      setWeakTopics(uniqueWeakTopics.slice(0, 3)); // Show top 3 weak topics

      // Generate a simple suggestion
      if (uniqueWeakTopics.length > 0) {
        setSuggestedNextSession(`Review ${uniqueWeakTopics[0]} using flashcards or a quick quiz.`);
      } else if (pomodoroData && pomodoroData.length > 0) {
        setSuggestedNextSession("Keep up the great work! Maybe start a new Pomodoro session?");
      } else {
        setSuggestedNextSession("Start your first study session today!");
      }

    } catch (error) {
      console.error("Error loading daily study data:", error);
      toast.error("Failed to load daily study data.");
      setTodaySessions([]);
      setWeakTopics([]);
      setSuggestedNextSession("Couldn't load suggestions. Try again later!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadDailyData();
    }
  }, [isOpen, sessionId]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl max-h-[90vh] bg-card border border-border rounded-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <LayoutDashboard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Daily Study Brain</h2>
                  <p className="text-sm text-muted-foreground">Your personalized study overview</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <ScrollArea className="flex-1 p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full py-12 text-muted-foreground">
                  <Loader2 className="w-8 h-8 animate-spin mb-4" />
                  <p>Loading your study insights...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Today's Sessions */}
                  <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                    <h3 className="font-medium mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      Today's Sessions ({todaySessions.length})
                    </h3>
                    {todaySessions.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No sessions recorded today.</p>
                    ) : (
                      <ul className="space-y-2">
                        {todaySessions.map(session => (
                          <li key={session.id} className="flex items-center justify-between text-sm">
                            <span>{session.task_name}</span>
                            <span className="text-muted-foreground">{session.duration_minutes} min</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Weak Topics */}
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                    <h3 className="font-medium mb-3 flex items-center gap-2">
                      <Brain className="w-4 h-4 text-red-400" />
                      Weak Topics
                    </h3>
                    {weakTopics.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No weak topics identified yet. Keep studying!</p>
                    ) : (
                      <ul className="space-y-2">
                        {weakTopics.map((topic, index) => (
                          <li key={index} className="text-sm flex items-center gap-2">
                            <Target className="w-3 h-3 text-red-400" /> {topic}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Suggested Next Session */}
                  <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                    <h3 className="font-medium mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      Suggested Next Session
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">{suggestedNextSession}</p>
                    <div className="flex gap-2">
                      <Button onClick={onStartPomodoro} className="flex-1 gap-2">
                        <Play className="w-4 h-4" /> Start Pomodoro
                      </Button>
                      <Button onClick={onStartFlashcards} variant="outline" className="flex-1 gap-2">
                        <Layers className="w-4 h-4" /> Flashcards
                      </Button>
                    </div>
                  </div>

                  <Button onClick={loadDailyData} variant="ghost" className="w-full gap-2">
                    <RefreshCw className="w-4 h-4" /> Refresh Insights
                  </Button>
                </div>
              )}
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};