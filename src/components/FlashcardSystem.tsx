import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, RotateCw, Trash2, Edit, Check, Cloud, CloudOff, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { reviewCard, ratingToQuality, formatInterval, getProjectedIntervals } from "@/lib/sm2Algorithm";
import { useOfflineStorage } from "@/hooks/useOfflineStorage";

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
  ease_factor?: number | null;
  interval?: number | null;
  repetitions?: number | null;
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
  const [studyQueue, setStudyQueue] = useState<Flashcard[]>([]);

  const { isOnline, isReady, saveFlashcardsOffline, getFlashcardsOffline, updateFlashcardOffline } = useOfflineStorage();

  const loadFlashcards = async () => {
    if (isOnline) {
      const { data, error } = await supabase
        .from('flashcards')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false });

      if (data) {
        setFlashcards(data);
        // Save to offline storage
        if (isReady) {
          await saveFlashcardsOffline(data.map((card: any) => ({
            ...card,
            easeFactor: card.ease_factor ?? 2.5,
            interval: card.interval ?? 0,
            lastReview: null,
          })));
        }
      }
    } else {
      // Load from offline storage
      const offlineCards = await getFlashcardsOffline();
    setFlashcards(offlineCards.map(card => ({
      id: card.id,
      front: card.front,
      back: card.back,
      deck_name: card.deck_name,
      difficulty: card.difficulty,
      next_review: card.next_review,
      review_count: card.review_count,
      ease_factor: card.easeFactor,
      interval: card.interval,
      repetitions: 0,
    })));
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadFlashcards();
    }
  }, [isOpen, sessionId, isOnline, isReady]);

  // Build study queue with cards due for review
  const startStudySession = useCallback(() => {
    const now = new Date().toISOString();
    const dueCards = flashcards.filter(card => 
      !card.next_review || card.next_review <= now
    );
    
    if (dueCards.length === 0) {
      // No due cards, allow studying all cards
      setStudyQueue([...flashcards]);
    } else {
      setStudyQueue(dueCards);
    }
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setStudyMode(true);
  }, [flashcards]);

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

  const handleRating = async (rating: 'again' | 'hard' | 'good' | 'easy') => {
    const card = studyQueue[currentCardIndex];
    if (!card) return;

    const quality = ratingToQuality(rating);
    const result = reviewCard({
      easeFactor: card.ease_factor ?? 2.5,
      interval: card.interval ?? 0,
      repetitions: card.repetitions ?? 0,
    }, quality);

    const updateData = {
      difficulty: Math.round((6 - quality) / 1.2), // Map to 1-5 scale
      review_count: (card.review_count || 0) + 1,
      next_review: result.nextReview.toISOString(),
      ease_factor: result.easeFactor,
      interval: result.interval,
      repetitions: result.repetitions,
    };

    if (isOnline) {
      await supabase
        .from('flashcards')
        .update(updateData)
        .eq('id', card.id);
    } else {
      // Update offline
      await updateFlashcardOffline({
        ...card,
        ...updateData,
        easeFactor: result.easeFactor,
        lastReview: new Date().toISOString(),
      });
    }

    // Update local state
    setFlashcards(prev => prev.map(c => 
      c.id === card.id ? { ...c, ...updateData } : c
    ));

    // Move to next card
    if (currentCardIndex < studyQueue.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setShowAnswer(false);
    } else {
      setStudyMode(false);
      setStudyQueue([]);
      toast.success("Study session complete! 🎉");
    }
  };

  const currentCard = studyQueue[currentCardIndex];
  const projectedIntervals = currentCard ? getProjectedIntervals({
    easeFactor: currentCard.ease_factor ?? 2.5,
    interval: currentCard.interval ?? 0,
    repetitions: currentCard.repetitions ?? 0,
  }) : null;

  // Count due cards
  const dueCount = flashcards.filter(card => 
    !card.next_review || card.next_review <= new Date().toISOString()
  ).length;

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
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-semibold">Flashcards</h2>
                  {isOnline ? (
                    <Cloud className="w-4 h-4 text-green-500" />
                  ) : (
                    <CloudOff className="w-4 h-4 text-yellow-500" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {flashcards.length} cards • {dueCount} due for review
                </p>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            {studyMode && currentCard ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8">
                <div className="text-sm text-muted-foreground">
                  Card {currentCardIndex + 1} of {studyQueue.length}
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
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleRating('again')}
                          variant="outline"
                          className="border-red-500/30 text-red-500 flex flex-col py-3 h-auto"
                        >
                          <span>Again</span>
                          <span className="text-xs opacity-70">{formatInterval(projectedIntervals?.again || 0)}</span>
                        </Button>
                        <Button
                          onClick={() => handleRating('hard')}
                          variant="outline"
                          className="border-orange-500/30 text-orange-500 flex flex-col py-3 h-auto"
                        >
                          <span>Hard</span>
                          <span className="text-xs opacity-70">{formatInterval(projectedIntervals?.hard || 0)}</span>
                        </Button>
                        <Button
                          onClick={() => handleRating('good')}
                          variant="outline"
                          className="border-green-500/30 text-green-500 flex flex-col py-3 h-auto"
                        >
                          <span>Good</span>
                          <span className="text-xs opacity-70">{formatInterval(projectedIntervals?.good || 0)}</span>
                        </Button>
                        <Button
                          onClick={() => handleRating('easy')}
                          variant="outline"
                          className="border-blue-500/30 text-blue-500 flex flex-col py-3 h-auto"
                        >
                          <span>Easy</span>
                          <span className="text-xs opacity-70">{formatInterval(projectedIntervals?.easy || 0)}</span>
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Ease: {((currentCard.ease_factor ?? 2.5) * 100).toFixed(0)}% • 
                        Reviewed: {currentCard.review_count || 0}x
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
                          onClick={startStudySession}
                          variant="outline"
                          className="flex-1"
                        >
                          <RotateCw className="w-4 h-4 mr-2" />
                          Study {dueCount > 0 && `(${dueCount} due)`}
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
                                {formatInterval(card.interval || 0)} • Ease: {((card.ease_factor ?? 2.5) * 100).toFixed(0)}%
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