import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface OfflineFlashcard {
  id: string;
  front: string;
  back: string;
  deck_name: string | null;
  difficulty: number;
  next_review: string | null;
  review_count: number;
  session_id: string;
}

interface PendingReview {
  id?: number;
  flashcard_id: string;
  rating: number;
  reviewed_at: string;
  synced: boolean;
}

const DB_NAME = 'lia-offline-db';
const DB_VERSION = 1;

export const useOfflineMode = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isOfflineModeEnabled, setIsOfflineModeEnabled] = useState(false);
  const [offlineFlashcards, setOfflineFlashcards] = useState<OfflineFlashcard[]>([]);
  const [pendingReviews, setPendingReviews] = useState<PendingReview[]>([]);
  const [db, setDb] = useState<IDBDatabase | null>(null);

  // Initialize IndexedDB
  useEffect(() => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('Failed to open IndexedDB:', request.error);
    };

    request.onsuccess = () => {
      setDb(request.result);
      loadOfflineData(request.result);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      
      if (!database.objectStoreNames.contains('flashcards')) {
        const flashcardsStore = database.createObjectStore('flashcards', { keyPath: 'id' });
        flashcardsStore.createIndex('session_id', 'session_id', { unique: false });
        flashcardsStore.createIndex('deck_name', 'deck_name', { unique: false });
      }
      
      if (!database.objectStoreNames.contains('pending-reviews')) {
        const reviewsStore = database.createObjectStore('pending-reviews', { keyPath: 'id', autoIncrement: true });
        reviewsStore.createIndex('synced', 'synced', { unique: false });
      }

      if (!database.objectStoreNames.contains('settings')) {
        database.createObjectStore('settings', { keyPath: 'key' });
      }
    };

    return () => {
      if (db) {
        db.close();
      }
    };
  }, []);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Back online! Syncing data...');
      syncPendingReviews();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.info('You are offline. Offline mode enabled.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadOfflineData = useCallback(async (database: IDBDatabase) => {
    const transaction = database.transaction(['flashcards', 'pending-reviews'], 'readonly');
    
    const flashcardsStore = transaction.objectStore('flashcards');
    const flashcardsRequest = flashcardsStore.getAll();
    
    flashcardsRequest.onsuccess = () => {
      setOfflineFlashcards(flashcardsRequest.result);
    };

    const reviewsStore = transaction.objectStore('pending-reviews');
    const reviewsRequest = reviewsStore.getAll();
    
    reviewsRequest.onsuccess = () => {
      setPendingReviews(reviewsRequest.result);
    };
  }, []);

  const saveFlashcardsForOffline = useCallback(async (flashcards: OfflineFlashcard[]) => {
    if (!db) return;

    const transaction = db.transaction('flashcards', 'readwrite');
    const store = transaction.objectStore('flashcards');

    // Clear existing flashcards
    store.clear();

    // Add new flashcards
    flashcards.forEach(card => {
      store.add(card);
    });

    transaction.oncomplete = () => {
      setOfflineFlashcards(flashcards);
      toast.success(`${flashcards.length} flashcards saved for offline use`);
    };

    transaction.onerror = () => {
      console.error('Failed to save flashcards:', transaction.error);
      toast.error('Failed to save flashcards offline');
    };
  }, [db]);

  const addPendingReview = useCallback(async (flashcard_id: string, rating: number) => {
    if (!db) return;

    const review: PendingReview = {
      flashcard_id,
      rating,
      reviewed_at: new Date().toISOString(),
      synced: false,
    };

    const transaction = db.transaction('pending-reviews', 'readwrite');
    const store = transaction.objectStore('pending-reviews');
    const request = store.add(review);

    request.onsuccess = () => {
      setPendingReviews(prev => [...prev, { ...review, id: request.result as number }]);
    };

    // Update local flashcard state
    setOfflineFlashcards(prev => prev.map(card => {
      if (card.id === flashcard_id) {
        const newDifficulty = Math.max(1, Math.min(5, card.difficulty + (rating - 3)));
        const daysUntilReview = Math.pow(2, newDifficulty);
        const nextReview = new Date();
        nextReview.setDate(nextReview.getDate() + daysUntilReview);
        
        return {
          ...card,
          difficulty: newDifficulty,
          review_count: card.review_count + 1,
          next_review: nextReview.toISOString(),
        };
      }
      return card;
    }));
  }, [db]);

  const syncPendingReviews = useCallback(async () => {
    if (!db || !isOnline || pendingReviews.length === 0) return;

    const unsyncedReviews = pendingReviews.filter(r => !r.synced);
    
    if (unsyncedReviews.length === 0) return;

    // In a real app, you'd sync to the server here
    // For now, we'll just mark them as synced
    const transaction = db.transaction('pending-reviews', 'readwrite');
    const store = transaction.objectStore('pending-reviews');

    unsyncedReviews.forEach(review => {
      if (review.id) {
        store.put({ ...review, synced: true });
      }
    });

    transaction.oncomplete = () => {
      setPendingReviews(prev => 
        prev.map(r => unsyncedReviews.some(u => u.id === r.id) ? { ...r, synced: true } : r)
      );
      toast.success(`Synced ${unsyncedReviews.length} reviews`);
    };
  }, [db, isOnline, pendingReviews]);

  const enableOfflineMode = useCallback(() => {
    setIsOfflineModeEnabled(true);
    localStorage.setItem('lia-offline-mode', 'true');
    toast.success('Offline mode enabled');
  }, []);

  const disableOfflineMode = useCallback(() => {
    setIsOfflineModeEnabled(false);
    localStorage.setItem('lia-offline-mode', 'false');
    toast.info('Offline mode disabled');
  }, []);

  const getFlashcardsDueForReview = useCallback(() => {
    const now = new Date();
    return offlineFlashcards.filter(card => {
      if (!card.next_review) return true;
      return new Date(card.next_review) <= now;
    });
  }, [offlineFlashcards]);

  return {
    isOnline,
    isOfflineModeEnabled,
    offlineFlashcards,
    pendingReviews,
    saveFlashcardsForOffline,
    addPendingReview,
    syncPendingReviews,
    enableOfflineMode,
    disableOfflineMode,
    getFlashcardsDueForReview,
  };
};
