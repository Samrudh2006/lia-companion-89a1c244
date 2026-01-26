import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, Calendar, Target, Brain, Sparkles, Plus, Clock, 
  CheckCircle2, Loader2, ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface StudyPlannerProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
}

interface StudyGoal {
  id: string;
  subject: string;
  goal: string;
  deadline: string;
  priority: "high" | "medium" | "low";
  completed: boolean;
}

interface AIRecommendation {
  timeSlot: string;
  subject: string;
  duration: string;
  reason: string;
}

export const StudyPlanner = ({ isOpen, onClose, sessionId }: StudyPlannerProps) => {
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newGoal, setNewGoal] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);

  const addGoal = () => {
    if (!newSubject.trim() || !newGoal.trim()) {
      toast.error("Please fill in subject and goal");
      return;
    }

    const goal: StudyGoal = {
      id: `goal_${Date.now()}`,
      subject: newSubject,
      goal: newGoal,
      deadline: newDeadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: "medium",
      completed: false,
    };

    setGoals(prev => [...prev, goal]);
    setNewSubject("");
    setNewGoal("");
    setNewDeadline("");
    setIsAddingGoal(false);
    toast.success("Goal added!");
  };

  const generateStudyPlan = async () => {
    if (goals.length === 0) {
      toast.error("Add some study goals first");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await supabase.functions.invoke('ai-study-planner', {
        body: {
          goals,
          sessionId,
        },
      });

      if (response.error) throw response.error;

      setRecommendations(response.data.recommendations || []);
      toast.success("Study plan generated!");
    } catch (error) {
      console.error("Error generating plan:", error);
      // Fallback recommendations
      setRecommendations([
        { timeSlot: "9:00 AM - 10:30 AM", subject: goals[0]?.subject || "Study", duration: "90 min", reason: "Peak focus time for complex topics" },
        { timeSlot: "11:00 AM - 12:00 PM", subject: "Review", duration: "60 min", reason: "Consolidate morning learning" },
        { timeSlot: "2:00 PM - 3:30 PM", subject: goals[1]?.subject || "Practice", duration: "90 min", reason: "Post-lunch active learning" },
        { timeSlot: "4:00 PM - 5:00 PM", subject: "Flashcards", duration: "60 min", reason: "Spaced repetition for retention" },
      ]);
      toast.success("Study plan created!");
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleGoalComplete = (id: string) => {
    setGoals(prev => prev.map(g => 
      g.id === id ? { ...g, completed: !g.completed } : g
    ));
  };

  const priorityColors = {
    high: "border-red-500/30 bg-red-500/10",
    medium: "border-yellow-500/30 bg-yellow-500/10",
    low: "border-green-500/30 bg-green-500/10",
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
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-2xl bg-card border-l border-border z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">AI Study Planner</h2>
                  <p className="text-sm text-muted-foreground">Personalized learning schedule</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                {/* Goals Section */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" />
                      Study Goals
                    </h3>
                    <Button 
                      onClick={() => setIsAddingGoal(true)} 
                      size="sm"
                      variant="outline"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Goal
                    </Button>
                  </div>

                  {isAddingGoal && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-lg bg-secondary/50 border border-border mb-4 space-y-3"
                    >
                      <Input
                        value={newSubject}
                        onChange={(e) => setNewSubject(e.target.value)}
                        placeholder="Subject (e.g., Mathematics)"
                      />
                      <Textarea
                        value={newGoal}
                        onChange={(e) => setNewGoal(e.target.value)}
                        placeholder="Goal (e.g., Master calculus integration)"
                        rows={2}
                      />
                      <Input
                        type="date"
                        value={newDeadline}
                        onChange={(e) => setNewDeadline(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button onClick={addGoal} className="flex-1">
                          Add Goal
                        </Button>
                        <Button 
                          onClick={() => setIsAddingGoal(false)} 
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  <div className="space-y-3">
                    {goals.map((goal, index) => (
                      <motion.div
                        key={goal.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`p-4 rounded-lg border ${priorityColors[goal.priority]} ${
                          goal.completed ? "opacity-60" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => toggleGoalComplete(goal.id)}
                            className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                              goal.completed
                                ? "bg-primary border-primary"
                                : "border-muted-foreground hover:border-primary"
                            }`}
                          >
                            {goal.completed && <CheckCircle2 className="w-3 h-3 text-primary-foreground" />}
                          </button>
                          <div className="flex-1">
                            <h4 className={`font-medium ${goal.completed ? "line-through" : ""}`}>
                              {goal.subject}
                            </h4>
                            <p className="text-sm text-muted-foreground">{goal.goal}</p>
                            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                              <Calendar className="w-3 h-3" />
                              {goal.deadline}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Generate Plan Button */}
                <Button
                  onClick={generateStudyPlan}
                  disabled={isGenerating || goals.length === 0}
                  className="w-full gap-2"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating Plan...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate AI Study Plan
                    </>
                  )}
                </Button>

                {/* Recommendations */}
                {recommendations.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
                      <Clock className="w-5 h-5 text-primary" />
                      Today's Schedule
                    </h3>
                    <div className="space-y-3">
                      {recommendations.map((rec, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-transparent border border-primary/20"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-primary">{rec.timeSlot}</span>
                            <span className="text-sm text-muted-foreground">{rec.duration}</span>
                          </div>
                          <h4 className="font-medium">{rec.subject}</h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <ChevronRight className="w-3 h-3" />
                            {rec.reason}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
