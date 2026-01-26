import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookOpen, Clock, Target, Play, Layers, FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ActiveStudySession } from "@/hooks/useLiaChat";

interface StudySessionStarterProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  onStartPomodoro: () => void;
  onStartFlashcards: () => void;
  onStartQuiz: () => void;
  sendMessage: (message: string) => void;
  setActiveStudySession: (session: ActiveStudySession | null) => void; // New prop
}

export const StudySessionStarter = ({ 
  isOpen, 
  onClose, 
  sessionId, 
  onStartPomodoro, 
  onStartFlashcards, 
  onStartQuiz,
  sendMessage,
  setActiveStudySession
}: StudySessionStarterProps) => {
  const [subject, setSubject] = useState("");
  const [duration, setDuration] = useState("25"); // Default to 25 min Pomodoro
  const [goal, setGoal] = useState("");

  const handleStartSession = () => {
    if (!subject.trim() || !goal.trim()) {
      toast.error("Please fill in the subject and your goal for this session.");
      return;
    }

    toast.success("Study session started!", {
      description: `Focusing on ${subject} for ${duration} minutes to ${goal}.`,
    });

    // Inform LIA about the session
    sendMessage(`I'm starting a study session on ${subject} for ${duration} minutes with the goal to ${goal}.`);

    // Set active study session
    setActiveStudySession({ subject, duration, goal });

    // Automatically start Pomodoro
    onStartPomodoro();
    onClose();
  };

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

            <div className="flex flex-col items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-center">Start a Study Session</h2>
              <p className="text-sm text-muted-foreground text-center">
                Let's set up your focused learning time.
              </p>

              <div className="w-full space-y-4">
                <div>
                  <label htmlFor="subject" className="text-sm font-medium mb-1 block">Subject</label>
                  <Input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Calculus, History, Coding"
                  />
                </div>

                <div>
                  <label htmlFor="duration" className="text-sm font-medium mb-1 block">Duration</label>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="25">25 minutes (Pomodoro)</SelectItem>
                      <SelectItem value="50">50 minutes</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                  {duration === "custom" && (
                    <Input
                      type="number"
                      placeholder="Enter minutes"
                      className="mt-2"
                      onChange={(e) => setDuration(e.target.value)}
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="goal" className="text-sm font-medium mb-1 block">Goal for this session</label>
                  <Textarea
                    id="goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g., Understand integration by parts, Memorize key historical dates"
                    rows={3}
                  />
                </div>

                <Button onClick={handleStartSession} className="w-full gap-2">
                  <Play className="w-5 h-5" />
                  Start Session
                </Button>

                <div className="flex flex-col gap-2 mt-4">
                  <p className="text-xs text-muted-foreground text-center">Or jump directly to a tool:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" onClick={onStartFlashcards} className="gap-2">
                      <Layers className="w-4 h-4" /> Flashcards
                    </Button>
                    <Button variant="outline" onClick={onStartQuiz} className="gap-2">
                      <FileQuestion className="w-4 h-4" /> Quiz Me
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};