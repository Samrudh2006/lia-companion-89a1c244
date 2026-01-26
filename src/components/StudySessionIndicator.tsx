import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Clock, Target } from "lucide-react";
import { ActiveStudySession } from "@/hooks/useLiaChat";

interface StudySessionIndicatorProps {
  session: ActiveStudySession;
}

export const StudySessionIndicator = ({ session }: StudySessionIndicatorProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="hidden md:flex items-center gap-3 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-blue-300 text-sm font-medium shadow-lg"
    >
      <BookOpen className="w-4 h-4" />
      <span>{session.subject}</span>
      <span className="text-muted-foreground">•</span>
      <Clock className="w-4 h-4" />
      <span>{session.duration} min</span>
      <span className="text-muted-foreground">•</span>
      <Target className="w-4 h-4" />
      <span className="max-w-[150px] truncate">{session.goal}</span>
    </motion.div>
  );
};