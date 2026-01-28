import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, RotateCw, Trash2, Edit, Check, Brain, TrendingUp, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { calculateSM2, SIMPLE_RATINGS } from "@/hooks/useSpacedRepetition";

interface FlashcardSystemProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
}

interface Flashcard {
  id: string;
  front: string;
  back: string;
  deck_name: string | null;
  difficulty: number;
  next_review: string | null;
  review_count: number;
  ease_factor?: number;
  interval?: number;
}

export const FlashcardSystem = ({ isOpen, onClose, sessionId }: FlashcardSystemProps) => {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [deckName, setDeckName] = useState("General");
  const [studyMode, setStudyMode] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const loadFlashcards = async () => {
    const { data, error } = await supabase
      .from('flashcards')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (data) {
      setFlashcards(data);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadFlashcards();
    }
  }, [isOpen, sessionId]);

  const createFlashcard = async () => {
    if (!newFront.trim() || !newBack.trim()) {
      toast.error("Please fill in both sides of the card");
      return;
    }

    const { data, error } = await supabase
      .from('flashcards')
      .insert({
        session_id: sessionId,
        front: newFront,
        back: newBack,
        deck_name: deckName,
        difficulty: 1,
        review_count: 0,
      })
      .select()
      .single();

    if (data) {
      setFlashcards(prev => [data, ...prev]);
      setNewFront("");
      setNewBack("");
      setIsCreating(false);
      toast.success("Flashcard created!");
    }
  };

  const deleteFlashcard = async (id: string) => {
    await supabase.from('flashcards').delete().eq('id', id);
    setFlashcards(prev => prev.filter(c => c.id !== id));
    toast.success("Flashcard deleted");
  };

  const updateDifficulty = async (id: string, quality: number) => {
    const card = flashcards.find(c => c.id === id);
    if (!card) return;

    // Use SM-2 algorithm for spaced repetition
    const easeFactor = card.ease_factor || 2.5;
    const interval = card.interval || 0;
    const repetitions = card.review_count || 0;

    const sm2Result = calculateSM2(quality, easeFactor, interval, repetitions);

    const nextReview = sm2Result.nextReview;

    await supabase
      .from('flashcards')
      .update({
        difficulty: Math.round(sm2Result.easeFactor * 10), // Store ease factor as difficulty
        review_count: sm2Result.repetitions,
        next_review: nextReview.toISOString(),
      })
      .eq('id', id);

    // Show feedback based on quality
    const rating = SIMPLE_RATINGS.find(r => r.quality === quality);
    toast.success(`${rating?.emoji} Next review in ${getIntervalText(sm2Result.interval)}`);

    loadFlashcards();
    
    if (currentCardIndex < flashcards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
    } else {
      setStudyMode(false);
      toast.success("Study session complete! 🎉");
    }
    setShowAnswer(false);
  };

  const getIntervalText = (days: number): string => {
    if (days === 0) return 'now';
    if (days === 1) return '1 day';
    if (days < 7) return `${days} days`;
    if (days < 30) return `${Math.round(days / 7)} week(s)`;
    if (days < 365) return `${Math.round(days / 30)} month(s)`;
    return `${Math.round(days / 365)} year(s)`;
  };

  const currentCard = flashcards[currentCardIndex];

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
              <div>
                <h2 className="text-2xl font-semibold">Flashcards</h2>
                <p className="text-sm text-muted-foreground">{flashcards.length} cards</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            {studyMode && currentCard ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8">
                <div className="text-sm text-muted-foreground">
                  Card {currentCardIndex + 1} of {flashcards.length}
                </div>

                <motion.div
                  key={currentCardIndex}
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: showAnswer ? 180 : 0 }}
                  transition={{ duration: 0.6 }}
                  onClick={() => setShowAnswer(!showAnswer)}
                  className="relative w-full max-w-md h-80 cursor-pointer perspective-1000"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    className="absolute inset-0 bg-gradient-to-br from-primary/10 to-lia-glow-secondary/10 border-2 border-primary/30 rounded-2xl p-8 flex items-center justify-center text-center backface-hidden"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <p className="text-2xl font-medium">{currentCard.front}</p>
                  </div>
                  <div
                    className="absolute inset-0 bg-gradient-to-br from-lia-listening/10 to-lia-thinking/10 border-2 border-lia-listening/30 rounded-2xl p-8 flex items-center justify-center text-center"
                    style={{ 
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)"
                    }}
                  >
                    <p className="text-xl">{currentCard.back}</p>
                  </div>
                </motion.div>

                {showAnswer && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center gap-3"
                  >
                    <p className="text-sm text-muted-foreground">How well did you know this?</p>
                    <div className="flex gap-2">
                      {SIMPLE_RATINGS.map((rating) => (
                        <Button
                          key={rating.quality}
                          onClick={() => updateDifficulty(currentCard.id, rating.quality)}
                          variant="outline"
                          className={`flex flex-col items-center gap-1 px-4 py-3 h-auto ${
                            rating.quality === 1 ? 'border-destructive/30 text-destructive hover:bg-destructive/10' :
                            rating.quality === 3 ? 'border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/10' :
                            'border-lia-listening/30 text-lia-listening hover:bg-lia-listening/10'
                          }`}
                        >
                          <span className="text-lg">{rating.emoji}</span>
                          <span className="text-xs">{rating.label}</span>
                        </Button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground max-w-xs text-center">
                      Using SM-2 spaced repetition algorithm for optimal review timing
                    </p>
                  </motion.div>
                )}

                <Button
                  onClick={() => {
                    setStudyMode(false);
                    setCurrentCardIndex(0);
                    setShowAnswer(false);
                  }}
                  variant="ghost"
                >
                  Exit Study Mode
                </Button>
              </div>
            ) : (
              <>
                <div className="p-6 border-b border-border">
                  {!isCreating ? (
                    <div className="flex gap-2">
                      <Button onClick={() => setIsCreating(true)} className="flex-1">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Card
                      </Button>
                      {flashcards.length > 0 && (
                        <Button
                          onClick={() => setStudyMode(true)}
                          variant="outline"
                          className="flex-1"
                        >
                          <RotateCw className="w-4 h-4 mr-2" />
                          Study
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Input
                        value={deckName}
                        onChange={(e) => setDeckName(e.target.value)}
                        placeholder="Deck name"
                      />
                      <Textarea
                        value={newFront}
                        onChange={(e) => setNewFront(e.target.value)}
                        placeholder="Front (Question)"
                        rows={3}
                      />
                      <Textarea
                        value={newBack}
                        onChange={(e) => setNewBack(e.target.value)}
                        placeholder="Back (Answer)"
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <Button onClick={createFlashcard} className="flex-1">
                          <Check className="w-4 h-4 mr-2" />
                          Create
                        </Button>
                        <Button
                          onClick={() => setIsCreating(false)}
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <ScrollArea className="flex-1 p-6">
                  <div className="space-y-4">
                    {flashcards.map((card, index) => (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-4 rounded-lg bg-secondary/50 border border-border hover:border-primary/30 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="font-medium mb-2">{card.front}</p>
                            <p className="text-sm text-muted-foreground">{card.back}</p>
                            <div className="flex items-center gap-2 mt-2">
                              {card.deck_name && (
                                <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                                  {card.deck_name}
                                </span>
                              )}
                              <span className="text-xs text-muted-foreground">
                                Reviewed {card.review_count || 0} times
                              </span>
                            </div>
                          </div>
                          <Button
                            onClick={() => deleteFlashcard(card.id)}
                            variant="ghost"
                            size="sm"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};