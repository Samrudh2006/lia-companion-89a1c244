import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { 
  Brain, Play, Trophy, X, Clock, Check, 
  AlertCircle, Sparkles, RotateCcw, ChevronRight
} from "lucide-react";

interface QuizGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
}

interface Question {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  time_limit_minutes: number;
}

type QuizStep = 'setup' | 'playing' | 'results';

export const QuizGenerator = ({ isOpen, onClose, sessionId }: QuizGeneratorProps) => {
  const [step, setStep] = useState<QuizStep>('setup');
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizStartTime, setQuizStartTime] = useState<Date | null>(null);

  // Timer effect
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (step === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleFinishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, timeLeft]);

  const generateQuiz = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic for the quiz");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await supabase.functions.invoke('notebook-ai', {
        body: {
          action: 'generate_quiz',
          topic,
          numQuestions,
        },
      });

      if (response.error) throw response.error;

      const quizData = response.data;
      
      // Save quiz to database
      const { data: savedQuiz, error } = await supabase
        .from('quizzes')
        .insert({
          session_id: sessionId,
          title: `Quiz: ${topic}`,
          description: `AI-generated quiz about ${topic}`,
          source_type: 'ai_generated',
          questions: quizData.questions,
          time_limit_minutes: Math.ceil(numQuestions * 1.5),
        })
        .select()
        .single();

      if (error) throw error;

      setCurrentQuiz({
        id: savedQuiz.id,
        title: savedQuiz.title,
        description: savedQuiz.description || '',
        questions: quizData.questions,
        time_limit_minutes: savedQuiz.time_limit_minutes || 10,
      });
      setSelectedAnswers(new Array(quizData.questions.length).fill(null));
      setTimeLeft(savedQuiz.time_limit_minutes * 60);
      setQuizStartTime(new Date());
      setStep('playing');
      toast.success("Quiz generated! Good luck!");
    } catch (error) {
      console.error('Error generating quiz:', error);
      toast.error("Failed to generate quiz. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    if (showExplanation) return;
    
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    setShowExplanation(false);
    if (currentQuestionIndex < (currentQuiz?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleFinishQuiz();
    }
  };

  const handleCheckAnswer = () => {
    setShowExplanation(true);
  };

  const handleFinishQuiz = async () => {
    if (!currentQuiz || !quizStartTime) return;

    const score = selectedAnswers.reduce((acc, answer, index) => {
      if (answer === currentQuiz.questions[index]?.correct_answer) {
        return acc + 1;
      }
      return acc;
    }, 0);

    const timeTaken = Math.floor((new Date().getTime() - quizStartTime.getTime()) / 1000);

    // Save attempt
    try {
      await supabase.from('quiz_attempts').insert({
        quiz_id: currentQuiz.id,
        session_id: sessionId,
        score,
        total_questions: currentQuiz.questions.length,
        answers: selectedAnswers,
        time_taken_seconds: timeTaken,
      });

      // Update leaderboard points
      const pointsEarned = score * 10 + (score === currentQuiz.questions.length ? 50 : 0);
      await supabase.from('leaderboard_entries').upsert({
        session_id: sessionId,
        total_points: pointsEarned,
        quizzes_completed: 1,
        quizzes_perfect: score === currentQuiz.questions.length ? 1 : 0,
      }, {
        onConflict: 'session_id',
      });
    } catch (error) {
      console.error('Error saving quiz attempt:', error);
    }

    setStep('results');
  };

  const resetQuiz = () => {
    setStep('setup');
    setCurrentQuiz(null);
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setShowExplanation(false);
    setTimeLeft(0);
    setTopic("");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScore = () => {
    if (!currentQuiz) return 0;
    return selectedAnswers.reduce((acc, answer, index) => {
      if (answer === currentQuiz.questions[index]?.correct_answer) {
        return acc + 1;
      }
      return acc;
    }, 0);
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
          className="w-full max-w-2xl"
        >
          <Card className="border-primary/20">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">AI Quiz Generator</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {step === 'setup' && 'Generate a quiz on any topic'}
                      {step === 'playing' && `Question ${currentQuestionIndex + 1}/${currentQuiz?.questions.length}`}
                      {step === 'results' && 'Quiz Complete!'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {step === 'playing' && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(timeLeft)}
                    </Badge>
                  )}
                  <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {/* Setup Step */}
              {step === 'setup' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <Label htmlFor="topic">Quiz Topic</Label>
                    <Input
                      id="topic"
                      placeholder="e.g., World War II, Photosynthesis, JavaScript Arrays..."
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="text-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Number of Questions: {numQuestions}</Label>
                    <input
                      type="range"
                      min="3"
                      max="15"
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>3 (Quick)</span>
                      <span>15 (Comprehensive)</span>
                    </div>
                  </div>

                  <Button 
                    onClick={generateQuiz} 
                    disabled={isGenerating || !topic.trim()}
                    className="w-full"
                    size="lg"
                  >
                    {isGenerating ? (
                      <>
                        <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                        Generating Quiz...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Generate & Start Quiz
                      </>
                    )}
                  </Button>
                </motion.div>
              )}

              {/* Playing Step */}
              {step === 'playing' && currentQuiz && (
                <motion.div
                  key={currentQuestionIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {/* Progress bar */}
                  <Progress 
                    value={((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100} 
                    className="h-2"
                  />

                  {/* Question */}
                  <div className="p-4 bg-secondary/50 rounded-lg">
                    <h3 className="text-lg font-medium">
                      {currentQuiz.questions[currentQuestionIndex]?.question}
                    </h3>
                  </div>

                  {/* Options */}
                  <RadioGroup
                    value={selectedAnswers[currentQuestionIndex]?.toString()}
                    onValueChange={(value) => handleAnswerSelect(parseInt(value))}
                    className="space-y-3"
                  >
                    {currentQuiz.questions[currentQuestionIndex]?.options.map((option, index) => {
                      const isSelected = selectedAnswers[currentQuestionIndex] === index;
                      const isCorrect = index === currentQuiz.questions[currentQuestionIndex].correct_answer;
                      const showResult = showExplanation;

                      return (
                        <motion.div
                          key={index}
                          whileHover={{ scale: showExplanation ? 1 : 1.01 }}
                          className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                            showResult
                              ? isCorrect
                                ? 'border-emerald-500 bg-emerald-500/10'
                                : isSelected
                                  ? 'border-destructive bg-destructive/10'
                                  : 'border-border'
                              : isSelected
                                ? 'border-primary bg-primary/10'
                                : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => !showExplanation && handleAnswerSelect(index)}
                        >
                          <RadioGroupItem 
                            value={index.toString()} 
                            id={`option-${index}`}
                            disabled={showExplanation}
                          />
                          <Label 
                            htmlFor={`option-${index}`} 
                            className="flex-1 cursor-pointer font-normal"
                          >
                            {option}
                          </Label>
                          {showResult && isCorrect && (
                            <Check className="w-5 h-5 text-emerald-500" />
                          )}
                          {showResult && isSelected && !isCorrect && (
                            <AlertCircle className="w-5 h-5 text-destructive" />
                          )}
                        </motion.div>
                      );
                    })}
                  </RadioGroup>

                  {/* Explanation */}
                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg"
                    >
                      <h4 className="font-medium text-blue-400 mb-1">Explanation</h4>
                      <p className="text-sm text-muted-foreground">
                        {currentQuiz.questions[currentQuestionIndex]?.explanation}
                      </p>
                    </motion.div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3">
                    {!showExplanation ? (
                      <Button 
                        onClick={handleCheckAnswer}
                        disabled={selectedAnswers[currentQuestionIndex] === null}
                        className="flex-1"
                      >
                        Check Answer
                      </Button>
                    ) : (
                      <Button onClick={handleNextQuestion} className="flex-1">
                        {currentQuestionIndex < currentQuiz.questions.length - 1 ? (
                          <>
                            Next Question
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </>
                        ) : (
                          <>
                            Finish Quiz
                            <Trophy className="w-4 h-4 ml-1" />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Results Step */}
              {step === 'results' && currentQuiz && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center space-y-6"
                >
                  <div className="py-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", delay: 0.2 }}
                      className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
                        getScore() === currentQuiz.questions.length
                          ? 'bg-gradient-to-br from-yellow-500 to-orange-500'
                          : getScore() >= currentQuiz.questions.length / 2
                            ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
                            : 'bg-gradient-to-br from-blue-500 to-purple-500'
                      }`}
                    >
                      <Trophy className="w-12 h-12 text-white" />
                    </motion.div>

                    <h2 className="text-3xl font-bold mt-4">
                      {getScore()}/{currentQuiz.questions.length}
                    </h2>
                    <p className="text-muted-foreground">
                      {getScore() === currentQuiz.questions.length
                        ? "Perfect Score! 🎉"
                        : getScore() >= currentQuiz.questions.length / 2
                          ? "Great job! Keep it up!"
                          : "Good effort! Practice makes perfect!"}
                    </p>

                    <div className="flex justify-center gap-4 mt-4">
                      <Badge className="bg-primary/20 text-primary">
                        +{getScore() * 10} points
                      </Badge>
                      {getScore() === currentQuiz.questions.length && (
                        <Badge className="bg-yellow-500/20 text-yellow-500">
                          +50 bonus points
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Review Answers */}
                  <ScrollArea className="h-48">
                    <div className="space-y-2 text-left">
                      {currentQuiz.questions.map((q, index) => {
                        const isCorrect = selectedAnswers[index] === q.correct_answer;
                        return (
                          <div 
                            key={index}
                            className={`p-3 rounded-lg flex items-center gap-3 ${
                              isCorrect ? 'bg-emerald-500/10' : 'bg-destructive/10'
                            }`}
                          >
                            {isCorrect ? (
                              <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                            )}
                            <span className="text-sm truncate">{q.question}</span>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={resetQuiz} className="flex-1">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      New Quiz
                    </Button>
                    <Button onClick={onClose} className="flex-1">
                      Done
                    </Button>
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
