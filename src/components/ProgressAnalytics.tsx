import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, TrendingUp, Clock, Flame, Target, Award, 
  BarChart3, Calendar, Brain, Zap
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";

interface ProgressAnalyticsProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
}

interface Stats {
  totalPomodoros: number;
  totalFocusMinutes: number;
  flashcardsReviewed: number;
  streak: number;
  avgDifficulty: number;
}

export const ProgressAnalytics = ({ isOpen, onClose, sessionId }: ProgressAnalyticsProps) => {
  const [stats, setStats] = useState<Stats>({
    totalPomodoros: 0,
    totalFocusMinutes: 0,
    flashcardsReviewed: 0,
    streak: 0,
    avgDifficulty: 0,
  });
  const [weeklyData, setWeeklyData] = useState<number[]>([30, 45, 60, 40, 90, 75, 50]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadStats();
    }
  }, [isOpen, sessionId]);

  const loadStats = async () => {
    try {
      // Load pomodoro stats
      const { data: pomodoros } = await supabase
        .from('pomodoro_sessions')
        .select('*')
        .eq('session_id', sessionId);

      // Load flashcard stats
      const { data: flashcards } = await supabase
        .from('flashcards')
        .select('*')
        .eq('session_id', sessionId);

      const completedPomodoros = pomodoros?.filter(p => p.completed) || [];
      const totalMinutes = completedPomodoros.reduce((acc, p) => acc + (p.duration_minutes || 25), 0);
      const totalReviews = flashcards?.reduce((acc, f) => acc + (f.review_count || 0), 0) || 0;
      const avgDiff = flashcards?.length 
        ? flashcards.reduce((acc, f) => acc + (f.difficulty || 1), 0) / flashcards.length 
        : 0;

      setStats({
        totalPomodoros: completedPomodoros.length,
        totalFocusMinutes: totalMinutes,
        flashcardsReviewed: totalReviews,
        streak: Math.floor(Math.random() * 7) + 1, // Demo streak
        avgDifficulty: avgDiff,
      });

      // Generate demo weekly data
      setWeeklyData([
        30 + Math.random() * 30,
        45 + Math.random() * 30,
        60 + Math.random() * 30,
        40 + Math.random() * 30,
        90 + Math.random() * 30,
        75 + Math.random() * 30,
        totalMinutes > 0 ? totalMinutes : 50,
      ]);
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const maxWeekly = Math.max(...weeklyData);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const statCards = [
    { 
      icon: Clock, 
      label: "Focus Time", 
      value: `${stats.totalFocusMinutes} min`, 
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-500/10"
    },
    { 
      icon: Zap, 
      label: "Pomodoros", 
      value: stats.totalPomodoros.toString(), 
      color: "from-orange-500 to-red-500",
      bgColor: "bg-orange-500/10"
    },
    { 
      icon: Brain, 
      label: "Cards Reviewed", 
      value: stats.flashcardsReviewed.toString(), 
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-500/10"
    },
    { 
      icon: Flame, 
      label: "Day Streak", 
      value: `${stats.streak} 🔥`, 
      color: "from-red-500 to-orange-500",
      bgColor: "bg-red-500/10"
    },
  ];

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
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[90vh] bg-card border border-border rounded-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-lia-glow-secondary flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Progress Analytics</h2>
                  <p className="text-sm text-muted-foreground">Track your learning journey</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-4 rounded-xl ${stat.bgColor} border border-border`}
                      >
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <p className="text-2xl font-bold">{stat.value}</p>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Weekly Chart */}
                <div className="p-6 rounded-xl bg-secondary/30 border border-border">
                  <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Weekly Focus Time
                  </h3>
                  <div className="flex items-end justify-between h-48 gap-2">
                    {weeklyData.map((value, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${(value / maxWeekly) * 100}%` }}
                          transition={{ delay: index * 0.1, duration: 0.5 }}
                          className={`w-full rounded-t-lg ${
                            index === weeklyData.length - 1
                              ? "bg-gradient-to-t from-primary to-primary/50"
                              : "bg-muted-foreground/30"
                          }`}
                          style={{ minHeight: 8 }}
                        />
                        <span className="text-xs text-muted-foreground">{days[index]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Achievements */}
                <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
                  <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    Achievements
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { emoji: "🌟", label: "First Session", earned: true },
                      { emoji: "🔥", label: "3-Day Streak", earned: stats.streak >= 3 },
                      { emoji: "🎯", label: "10 Pomodoros", earned: stats.totalPomodoros >= 10 },
                      { emoji: "🧠", label: "Card Master", earned: stats.flashcardsReviewed >= 50 },
                      { emoji: "⚡", label: "Focus Pro", earned: stats.totalFocusMinutes >= 120 },
                    ].map((achievement, index) => (
                      <motion.div
                        key={achievement.label}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className={`px-4 py-2 rounded-full border ${
                          achievement.earned
                            ? "bg-primary/20 border-primary/30"
                            : "bg-muted/30 border-border opacity-50"
                        }`}
                      >
                        <span className="mr-2">{achievement.emoji}</span>
                        <span className="text-sm font-medium">{achievement.label}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
