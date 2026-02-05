 /**
  * SM-2 Spaced Repetition Algorithm
  * Based on the SuperMemo 2 algorithm by Piotr Wozniak
  * 
  * Quality ratings:
  * 0 - Complete blackout
  * 1 - Incorrect response; upon seeing correct answer, remembered
  * 2 - Incorrect response; correct answer seemed easy to recall
  * 3 - Correct response with difficulty
  * 4 - Correct response with hesitation
  * 5 - Perfect response
  */
 
 export interface SM2Card {
   easeFactor: number; // E-Factor (2.5 default, min 1.3)
   interval: number; // Days until next review
   repetitions: number; // Number of successful reviews in a row
   nextReview: Date;
   lastReview: Date | null;
 }
 
 export interface SM2Result {
   easeFactor: number;
   interval: number;
   repetitions: number;
   nextReview: Date;
 }
 
 const MIN_EASE_FACTOR = 1.3;
 const DEFAULT_EASE_FACTOR = 2.5;
 
 /**
  * Calculate the new ease factor based on quality of response
  */
 function calculateNewEaseFactor(oldEaseFactor: number, quality: number): number {
   const newEaseFactor = oldEaseFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
   return Math.max(MIN_EASE_FACTOR, newEaseFactor);
 }
 
 /**
  * Calculate the next review interval
  */
 function calculateInterval(
   repetitions: number,
   easeFactor: number,
   previousInterval: number
 ): number {
   if (repetitions === 1) {
     return 1; // 1 day
   } else if (repetitions === 2) {
     return 6; // 6 days
   } else {
     return Math.round(previousInterval * easeFactor);
   }
 }
 
 /**
  * Process a card review with SM-2 algorithm
  */
 export function reviewCard(
   card: Partial<SM2Card>,
   quality: number // 0-5
 ): SM2Result {
   // Clamp quality between 0 and 5
   quality = Math.max(0, Math.min(5, quality));
 
   let easeFactor = card.easeFactor ?? DEFAULT_EASE_FACTOR;
   let interval = card.interval ?? 0;
   let repetitions = card.repetitions ?? 0;
 
   // Calculate new ease factor
   easeFactor = calculateNewEaseFactor(easeFactor, quality);
 
   // Determine if response was correct (quality >= 3)
   if (quality >= 3) {
     // Correct response
     repetitions += 1;
     interval = calculateInterval(repetitions, easeFactor, interval);
   } else {
     // Incorrect response - reset
     repetitions = 0;
     interval = 1; // Review again tomorrow
   }
 
   // Calculate next review date
   const nextReview = new Date();
   nextReview.setDate(nextReview.getDate() + interval);
 
   return {
     easeFactor,
     interval,
     repetitions,
     nextReview,
   };
 }
 
 /**
  * Convert button rating to SM-2 quality
  * Hard = 2, Good = 3, Easy = 5
  */
 export function ratingToQuality(rating: 'again' | 'hard' | 'good' | 'easy'): number {
   switch (rating) {
     case 'again':
       return 0;
     case 'hard':
       return 2;
     case 'good':
       return 4;
     case 'easy':
       return 5;
     default:
       return 3;
   }
 }
 
 /**
  * Format interval for display
  */
 export function formatInterval(days: number): string {
   if (days === 0) {
     return 'Now';
   } else if (days === 1) {
     return '1 day';
   } else if (days < 7) {
     return `${days} days`;
   } else if (days < 30) {
     const weeks = Math.round(days / 7);
     return weeks === 1 ? '1 week' : `${weeks} weeks`;
   } else if (days < 365) {
     const months = Math.round(days / 30);
     return months === 1 ? '1 month' : `${months} months`;
   } else {
     const years = Math.round(days / 365);
     return years === 1 ? '1 year' : `${years} years`;
   }
 }
 
 /**
  * Get projected next intervals for each rating option
  */
 export function getProjectedIntervals(card: Partial<SM2Card>): {
   again: number;
   hard: number;
   good: number;
   easy: number;
 } {
   return {
     again: reviewCard(card, ratingToQuality('again')).interval,
     hard: reviewCard(card, ratingToQuality('hard')).interval,
     good: reviewCard(card, ratingToQuality('good')).interval,
     easy: reviewCard(card, ratingToQuality('easy')).interval,
   };
 }
 
 /**
  * Calculate study statistics
  */
 export function calculateStats(cards: SM2Card[]): {
   totalCards: number;
   dueNow: number;
   dueToday: number;
   learningCards: number;
   matureCards: number;
   averageEase: number;
 } {
   const now = new Date();
   const endOfDay = new Date(now);
   endOfDay.setHours(23, 59, 59, 999);
 
   const dueNow = cards.filter(c => new Date(c.nextReview) <= now).length;
   const dueToday = cards.filter(c => new Date(c.nextReview) <= endOfDay).length;
   const learningCards = cards.filter(c => c.interval < 21).length;
   const matureCards = cards.filter(c => c.interval >= 21).length;
   const averageEase = cards.length > 0
     ? cards.reduce((sum, c) => sum + c.easeFactor, 0) / cards.length
     : DEFAULT_EASE_FACTOR;
 
   return {
     totalCards: cards.length,
     dueNow,
     dueToday,
     learningCards,
     matureCards,
     averageEase: Math.round(averageEase * 100) / 100,
   };
 }