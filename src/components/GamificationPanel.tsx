import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { 
  Trophy, Star, Flame, Target, Award, Crown, 
  Zap, TrendingUp, Calendar, Check, Lock, X
} from "lucide-react";

interface GamificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  requirement_type: string;
  requirement_value: number;
}

interface UserAchievement {
  id: string;
  achievement_id: string;
  earned_at: string;
}

interface LeaderboardEntry {
  id: string;
  session_id: string;
  username: string;
  total_points: number;
  study_streak: number;
  level: number;
  avatar_url: string | null;
}

interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  type: string;
  target_value: number;
  points_reward: number;
  date: string;
}

interface ChallengeProgress {
  challenge_id: string;
  current_value: number;
  completed: boolean;
}

export const GamificationPanel = ({ isOpen, onClose, sessionId }: GamificationPanelProps) => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [dailyChallenges, setDailyChallenges] = useState<DailyChallenge[]>([]);
  const [challengeProgress, setChallengeProgress] = useState<Map<string, ChallengeProgress>>(new Map());
  const [userStats, setUserStats] = useState({
    totalPoints: 0,
    level: 1,
    studyStreak: 0,
    rank: 0,
  });
  const [activeTab, setActiveTab] = useState("achievements");

  useEffect(() => {
    if (isOpen) {
      loadAllData();
    }
  }, [isOpen, sessionId]);

  const loadAllData = async () => {
    await Promise.all([
      loadAchievements(),
      loadUserAchievements(),
      loadLeaderboard(),
      loadDailyChallenges(),
      loadUserStats(),
    ]);
  };

  const loadAchievements = async () => {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .order('points', { ascending: true });

    if (!error && data) {
      setAchievements(data);
    }
  };

  const loadUserAchievements = async () => {
    const { data, error } = await supabase
      .from('user_achievements')
      .select('*')
      .eq('session_id', sessionId);

    if (!error && data) {
      setUserAchievements(data);
    }
  };

  const loadLeaderboard = async () => {
    const { data, error } = await supabase
      .from('leaderboard_entries')
      .select('*')
      .order('total_points', { ascending: false })
      .limit(20);

    if (!error && data) {
      setLeaderboard(data);
    }
  };

  const loadDailyChallenges = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data: challenges, error } = await supabase
      .from('daily_challenges')
      .select('*')
      .eq('date', today);

    if (!error && challenges) {
      setDailyChallenges(challenges);
      
      // Load progress for these challenges
      const { data: progress } = await supabase
        .from('user_challenge_progress')
        .select('*')
        .eq('session_id', sessionId)
        .in('challenge_id', challenges.map(c => c.id));

      if (progress) {
        const progressMap = new Map<string, ChallengeProgress>();
        progress.forEach(p => {
          progressMap.set(p.challenge_id, {
            challenge_id: p.challenge_id,
            current_value: p.current_value,
            completed: p.completed,
          });
        });
        setChallengeProgress(progressMap);
      }
    }
  };

  const loadUserStats = async () => {
    const { data, error } = await supabase
      .from('leaderboard_entries')
      .select('*')
      .eq('session_id', sessionId)
      .maybeSingle();

    if (!error && data) {
      setUserStats({
        totalPoints: data.total_points,
        level: data.level,
        studyStreak: data.study_streak,
        rank: 0,
      });

      // Calculate rank
      const { count } = await supabase
        .from('leaderboard_entries')
        .select('*', { count: 'exact', head: true })
        .gt('total_points', data.total_points);

      setUserStats(prev => ({
        ...prev,
        rank: (count || 0) + 1,
      }));
    }
  };

  const isAchievementEarned = (achievementId: string) => {
    return userAchievements.some(ua => ua.achievement_id === achievementId);
  };

  const getLevelProgress = () => {
    const pointsForCurrentLevel = (userStats.level - 1) * 100;
    const pointsForNextLevel = userStats.level * 100;
    const progress = ((userStats.totalPoints - pointsForCurrentLevel) / (pointsForNextLevel - pointsForCurrentLevel)) * 100;
    return Math.min(100, Math.max(0, progress));
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl max-h-[85vh] flex flex-col"
        >
          <Card className="flex-1 flex flex-col overflow-hidden border-primary/20">
            <CardHeader className="pb-4 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Gamification Hub</CardTitle>
                    <p className="text-sm text-muted-foreground">Track achievements, compete & earn rewards</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* User Stats Bar */}
              <div className="grid grid-cols-4 gap-4 mt-4 p-4 bg-secondary/50 rounded-lg">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold text-yellow-500">
                    <Crown className="w-5 h-5" />
                    {userStats.level}
                  </div>
                  <p className="text-xs text-muted-foreground">Level</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold text-primary">
                    <Star className="w-5 h-5" />
                    {userStats.totalPoints}
                  </div>
                  <p className="text-xs text-muted-foreground">Points</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold text-orange-500">
                    <Flame className="w-5 h-5" />
                    {userStats.studyStreak}
                  </div>
                  <p className="text-xs text-muted-foreground">Streak</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-2xl font-bold text-emerald-500">
                    <TrendingUp className="w-5 h-5" />
                    #{userStats.rank || '—'}
                  </div>
                  <p className="text-xs text-muted-foreground">Rank</p>
                </div>
              </div>

              {/* Level Progress */}
              <div className="mt-3">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Level {userStats.level}</span>
                  <span>Level {userStats.level + 1}</span>
                </div>
                <Progress value={getLevelProgress()} className="h-2" />
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-hidden p-0">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
                <TabsList className="mx-4 grid grid-cols-3">
                  <TabsTrigger value="achievements">
                    <Award className="w-4 h-4 mr-2" />
                    Achievements
                  </TabsTrigger>
                  <TabsTrigger value="challenges">
                    <Target className="w-4 h-4 mr-2" />
                    Daily Challenges
                  </TabsTrigger>
                  <TabsTrigger value="leaderboard">
                    <Trophy className="w-4 h-4 mr-2" />
                    Leaderboard
                  </TabsTrigger>
                </TabsList>

                <div className="flex-1 overflow-hidden">
                  <TabsContent value="achievements" className="h-full mt-0 p-4">
                    <ScrollArea className="h-[calc(100vh-450px)]">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {achievements.map((achievement) => {
                          const earned = isAchievementEarned(achievement.id);
                          return (
                            <motion.div
                              key={achievement.id}
                              whileHover={{ scale: 1.02 }}
                              className={`p-4 rounded-lg border-2 transition-all ${
                                earned 
                                  ? 'bg-primary/10 border-primary/50' 
                                  : 'bg-secondary/30 border-border/50 opacity-60'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`text-3xl ${earned ? '' : 'grayscale'}`}>
                                  {achievement.icon}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium text-sm">{achievement.name}</h4>
                                    {earned ? (
                                      <Check className="w-4 h-4 text-emerald-500" />
                                    ) : (
                                      <Lock className="w-3 h-3 text-muted-foreground" />
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {achievement.description}
                                  </p>
                                  <Badge variant="outline" className="mt-2 text-xs">
                                    +{achievement.points} pts
                                  </Badge>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="challenges" className="h-full mt-0 p-4">
                    <ScrollArea className="h-[calc(100vh-450px)]">
                      <div className="space-y-4">
                        {dailyChallenges.length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground">
                            <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No challenges today. Check back tomorrow!</p>
                          </div>
                        ) : (
                          dailyChallenges.map((challenge) => {
                            const progress = challengeProgress.get(challenge.id);
                            const progressValue = progress?.current_value || 0;
                            const progressPercent = Math.min(100, (progressValue / challenge.target_value) * 100);
                            const isCompleted = progress?.completed || false;

                            return (
                              <motion.div
                                key={challenge.id}
                                className={`p-4 rounded-lg border-2 ${
                                  isCompleted 
                                    ? 'bg-emerald-500/10 border-emerald-500/50' 
                                    : 'bg-secondary/30 border-border/50'
                                }`}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <Target className={`w-5 h-5 ${isCompleted ? 'text-emerald-500' : 'text-primary'}`} />
                                      <h4 className="font-medium">{challenge.title}</h4>
                                      {isCompleted && <Check className="w-4 h-4 text-emerald-500" />}
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {challenge.description}
                                    </p>
                                    <div className="mt-3">
                                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                        <span>{progressValue}/{challenge.target_value}</span>
                                        <span>{Math.round(progressPercent)}%</span>
                                      </div>
                                      <Progress value={progressPercent} className="h-2" />
                                    </div>
                                  </div>
                                  <Badge className="ml-4 bg-yellow-500/20 text-yellow-500">
                                    +{challenge.points_reward} pts
                                  </Badge>
                                </div>
                              </motion.div>
                            );
                          })
                        )}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="leaderboard" className="h-full mt-0 p-4">
                    <ScrollArea className="h-[calc(100vh-450px)]">
                      <div className="space-y-2">
                        {leaderboard.map((entry, index) => (
                          <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`p-4 rounded-lg flex items-center gap-4 ${
                              entry.session_id === sessionId 
                                ? 'bg-primary/10 border-2 border-primary/50' 
                                : 'bg-secondary/30'
                            }`}
                          >
                            {/* Rank */}
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                              index === 0 ? 'bg-yellow-500 text-yellow-950' :
                              index === 1 ? 'bg-slate-300 text-slate-700' :
                              index === 2 ? 'bg-amber-600 text-amber-950' :
                              'bg-secondary text-muted-foreground'
                            }`}>
                              {index + 1}
                            </div>

                            {/* Avatar */}
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center text-primary-foreground font-medium">
                              {entry.username.charAt(0).toUpperCase()}
                            </div>

                            {/* Info */}
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{entry.username}</span>
                                <Badge variant="outline" className="text-xs">
                                  Lv.{entry.level}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Flame className="w-3 h-3 text-orange-500" />
                                  {entry.study_streak} streak
                                </span>
                              </div>
                            </div>

                            {/* Points */}
                            <div className="text-right">
                              <div className="font-bold text-primary flex items-center gap-1">
                                <Star className="w-4 h-4" />
                                {entry.total_points}
                              </div>
                              <p className="text-xs text-muted-foreground">points</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                </div>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
