import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, X, Coffee, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface PomodoroTimerProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  taskName?: string;
  sendMessage: (message: string) => void; // New prop
}

export const PomodoroTimer = ({ isOpen, onClose, sessionId, taskName = "Focus Session", sendMessage }: PomodoroTimerProps) => {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const startTimeRef = useRef<Date | null>(null);
  const pomodoroIdRef = useRef<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const handleTimerComplete = async () => {
    setIsActive(false);
    
    if (!isBreak) {
      // Pomodoro completed
      setSessionsCompleted(prev => prev + 1);
      toast.success("🎉 Focus session complete!", {
        description: "Great job! Time for a break.",
      });
      
      // Send message to LIA for end-of-session ritual
      sendMessage("Good work. Want a quick recap or a quiz?");

      // Save to database
      if (pomodoroIdRef.current) {
        await supabase
          .from('pomodoro_sessions')
          .update({ 
            completed: true,
            completed_at: new Date().toISOString()
          })
          .eq('id', pomodoroIdRef.current);
      }
      
      // Start break
      setIsBreak(true);
      setTimeLeft(sessionsCompleted % 4 === 3 ? 15 * 60 : 5 * 60); // Long break every 4 sessions
    } else {
      // Break completed
      toast.success("Break over! Ready for another session?");
      setIsBreak(false);
      setTimeLeft(25 * 60);
    }
  };

  const handleStart = async () => {
    if (!isActive) {
      startTimeRef.current = new Date();
      
      // Save session start to database
      if (!isBreak) {
        const { data, error } = await supabase
          .from('pomodoro_sessions')
          .insert({
            session_id: sessionId,
            task_name: taskName,
            duration_minutes: 25,
            break_minutes: sessionsCompleted % 4 === 3 ? 15 : 5,
          })
          .select()
          .single();
        
        if (data) {
          pomodoroIdRef.current = data.id;
        }
      }
    }
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(isBreak ? 5 * 60 : 25 * 60);
    startTimeRef.current = null;
    pomodoroIdRef.current = null;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isBreak 
    ? ((sessionsCompleted % 4 === 3 ? 15 * 60 : 5 * 60) - timeLeft) / (sessionsCompleted % 4 === 3 ? 15 * 60 : 5 * 60)
    : ((25 * 60) - timeLeft) / (25 * 60);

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
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card border border-border rounded-2xl p-8 z-50"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-secondary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center gap-8">
              {/* Timer Display */}
              <div className="relative">
                <svg className="w-64 h-64 -rotate-90">
                  <circle
                    cx="128"
                    cy="128"
                    r="120"
                    fill="none"
                    stroke="hsl(var(--border))"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="128"
                    cy="128"
                    r="120"
                    fill="none"
                    stroke={isBreak ? "hsl(var(--lia-listening))" : "hsl(var(--primary))"}
                    strokeWidth="8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: progress }}
                    strokeDasharray="753.98"
                    strokeDashoffset={753.98 * (1 - progress)}
                    className="transition-all duration-300"
                  />
                </svg>
                
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.div
                    animate={{ scale: isActive ? [1, 1.05, 1] : 1 }}
                    transition={{ duration: 1, repeat: isActive ? Infinity : 0 }}
                  >
                    {isBreak ? (
                      <Coffee className="w-12 h-12 text-lia-listening mb-2" />
                    ) : (
                      <Zap className="w-12 h-12 text-primary mb-2" />
                    )}
                  </motion.div>
                  <span className="text-5xl font-bold">{formatTime(timeLeft)}</span>
                  <span className="text-sm text-muted-foreground mt-2">
                    {isBreak ? "Break Time" : taskName}
                  </span>
                </div>
              </div>

              {/* Session Counter */}
              <div className="flex items-center gap-2">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full ${
                      i < sessionsCompleted ? "bg-primary" : "bg-border"
                    }`}
                  />
                ))}
                <span className="text-sm text-muted-foreground ml-2">
                  {sessionsCompleted} sessions
                </span>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4">
                <Button
                  onClick={handleStart}
                  size="lg"
                  className="w-24"
                >
                  {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </Button>
                <Button
                  onClick={handleReset}
                  variant="outline"
                  size="lg"
                >
                  <RotateCcw className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};