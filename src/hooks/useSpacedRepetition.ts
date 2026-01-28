import { useState, useCallback } from 'react';

/**
 * SM-2 Spaced Repetition Algorithm Implementation
 * Based on the SuperMemo 2 algorithm by Piotr Wozniak
 * 
 * Quality ratings:
 * 0 - Complete blackout, wrong response
 * 1 - Incorrect response, but upon seeing correct answer, remembered
 * 2 - Incorrect response, but correct answer seemed easy to recall
 * 3 - Correct response with serious difficulty
 * 4 - Correct response after hesitation
 * 5 - Perfect response with no hesitation
 */

interface SM2Card {
  id: string;
  front: string;
  back: string;
  easeFactor: number;      // E-Factor (starts at 2.5)
  interval: number;        // Days until next review
  repetitions: number;     // Number of successful reviews
  nextReview: Date;        // Next review date
  lastReview: Date | null; // Last review date
}

interface SM2Result {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReview: Date;
}

// Calculate new values after a review
export const calculateSM2 = (
  quality: number, // 0-5 rating
  previousEaseFactor: number,
  previousInterval: number,
  previousRepetitions: number
): SM2Result => {
  // Ensure quality is between 0 and 5
  const q = Math.max(0, Math.min(5, quality));
  
  let easeFactor = previousEaseFactor;
  let interval = previousInterval;
  let repetitions = previousRepetitions;

  // If quality < 3, reset repetitions (card was forgotten)
  if (q < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    // Successful recall
    repetitions += 1;

    if (repetitions === 1) {
      interval = 1;
    } else if (repetitions === 2) {
      interval = 6;
    } else {
      interval = Math.round(previousInterval * previousEaseFactor);
    }
  }

  // Calculate new ease factor
  // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const efDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  easeFactor = Math.max(1.3, previousEaseFactor + efDelta);

  // Calculate next review date
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);

  return {
    easeFactor,
    interval,
    repetitions,
    nextReview,
  };
};

// Quality rating descriptions for UI
export const QUALITY_RATINGS = [
  { value: 0, label: 'Blackout', description: 'Complete failure to recall', color: 'bg-red-600' },
  { value: 1, label: 'Incorrect', description: 'Wrong, but remembered when shown', color: 'bg-red-500' },
  { value: 2, label: 'Hard', description: 'Wrong, but seemed easy after', color: 'bg-orange-500' },
  { value: 3, label: 'Good', description: 'Correct with difficulty', color: 'bg-yellow-500' },
  { value: 4, label: 'Easy', description: 'Correct after hesitation', color: 'bg-green-500' },
  { value: 5, label: 'Perfect', description: 'Perfect response', color: 'bg-emerald-500' },
];

// Simplified 3-button rating (maps to SM-2 quality)
export const SIMPLE_RATINGS = [
  { label: 'Hard', emoji: '😓', quality: 1, description: 'I struggled or got it wrong' },
  { label: 'Good', emoji: '🙂', quality: 3, description: 'I got it with some effort' },
  { label: 'Easy', emoji: '😎', quality: 5, description: 'I knew it instantly' },
];

export const useSpacedRepetition = () => {
  const [cards, setCards] = useState<SM2Card[]>([]);

  const initializeCard = useCallback((id: string, front: string, back: string): SM2Card => {
    return {
      id,
      front,
      back,
      easeFactor: 2.5, // Default starting ease factor
      interval: 0,
      repetitions: 0,
      nextReview: new Date(),
      lastReview: null,
    };
  }, []);

  const reviewCard = useCallback((cardId: string, quality: number): SM2Card | null => {
    let updatedCard: SM2Card | null = null;

    setCards(prev => prev.map(card => {
      if (card.id !== cardId) return card;

      const result = calculateSM2(
        quality,
        card.easeFactor,
        card.interval,
        card.repetitions
      );

      updatedCard = {
        ...card,
        easeFactor: result.easeFactor,
        interval: result.interval,
        repetitions: result.repetitions,
        nextReview: result.nextReview,
        lastReview: new Date(),
      };

      return updatedCard;
    }));

    return updatedCard;
  }, []);

  const getDueCards = useCallback((): SM2Card[] => {
    const now = new Date();
    return cards
      .filter(card => card.nextReview <= now)
      .sort((a, b) => {
        // Prioritize cards with lower ease factor (harder cards)
        if (a.easeFactor !== b.easeFactor) {
          return a.easeFactor - b.easeFactor;
        }
        // Then by next review date
        return a.nextReview.getTime() - b.nextReview.getTime();
      });
  }, [cards]);

  const getCardsForToday = useCallback((): SM2Card[] => {
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    return cards
      .filter(card => card.nextReview <= today)
      .sort((a, b) => a.nextReview.getTime() - b.nextReview.getTime());
  }, [cards]);

  const getStudyStats = useCallback(() => {
    const now = new Date();
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dueNow = cards.filter(c => c.nextReview <= now).length;
    const dueToday = cards.filter(c => c.nextReview <= today).length;
    const dueTomorrow = cards.filter(c => c.nextReview > today && c.nextReview <= tomorrow).length;
    
    const averageEase = cards.length > 0
      ? cards.reduce((sum, c) => sum + c.easeFactor, 0) / cards.length
      : 2.5;

    const masteredCards = cards.filter(c => c.repetitions >= 5 && c.easeFactor >= 2.5).length;
    const learningCards = cards.filter(c => c.repetitions > 0 && c.repetitions < 5).length;
    const newCards = cards.filter(c => c.repetitions === 0).length;

    return {
      total: cards.length,
      dueNow,
      dueToday,
      dueTomorrow,
      averageEase: Math.round(averageEase * 100) / 100,
      masteredCards,
      learningCards,
      newCards,
      masteryPercentage: cards.length > 0 
        ? Math.round((masteredCards / cards.length) * 100)
        : 0,
    };
  }, [cards]);

  const addCard = useCallback((front: string, back: string): SM2Card => {
    const id = `card-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newCard = initializeCard(id, front, back);
    setCards(prev => [...prev, newCard]);
    return newCard;
  }, [initializeCard]);

  const importCards = useCallback((newCards: SM2Card[]) => {
    setCards(newCards);
  }, []);

  const exportCards = useCallback((): SM2Card[] => {
    return cards;
  }, [cards]);

  const getIntervalDescription = useCallback((days: number): string => {
    if (days === 0) return 'Now';
    if (days === 1) return '1 day';
    if (days < 7) return `${days} days`;
    if (days < 30) return `${Math.round(days / 7)} week${Math.round(days / 7) > 1 ? 's' : ''}`;
    if (days < 365) return `${Math.round(days / 30)} month${Math.round(days / 30) > 1 ? 's' : ''}`;
    return `${Math.round(days / 365)} year${Math.round(days / 365) > 1 ? 's' : ''}`;
  }, []);

  return {
    cards,
    setCards,
    initializeCard,
    reviewCard,
    getDueCards,
    getCardsForToday,
    getStudyStats,
    addCard,
    importCards,
    exportCards,
    getIntervalDescription,
    calculateSM2,
    QUALITY_RATINGS,
    SIMPLE_RATINGS,
  };
};
