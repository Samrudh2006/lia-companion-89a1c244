 import { useState, useEffect, useCallback } from 'react';
 import { toast } from 'sonner';
 
 interface FlashcardOffline {
   id: string;
   front: string;
   back: string;
   deck_name: string | null;
   difficulty: number;
   next_review: string | null;
   review_count: number;
   easeFactor: number;
   interval: number;
   lastReview: string | null;
 }
 
 const DB_NAME = 'LIA_StudyDB';
 const DB_VERSION = 1;
 const FLASHCARD_STORE = 'flashcards';
 const SYNC_QUEUE_STORE = 'syncQueue';
 
 export const useOfflineStorage = () => {
   const [db, setDb] = useState<IDBDatabase | null>(null);
   const [isOnline, setIsOnline] = useState(navigator.onLine);
   const [isReady, setIsReady] = useState(false);
 
   // Initialize IndexedDB
   useEffect(() => {
     const initDB = async () => {
       try {
         const request = indexedDB.open(DB_NAME, DB_VERSION);
 
         request.onerror = () => {
           console.error('Failed to open IndexedDB');
         };
 
         request.onsuccess = () => {
           setDb(request.result);
           setIsReady(true);
         };
 
         request.onupgradeneeded = (event) => {
           const database = (event.target as IDBOpenDBRequest).result;
 
           // Flashcards store
           if (!database.objectStoreNames.contains(FLASHCARD_STORE)) {
             const flashcardStore = database.createObjectStore(FLASHCARD_STORE, { keyPath: 'id' });
             flashcardStore.createIndex('deck_name', 'deck_name', { unique: false });
             flashcardStore.createIndex('next_review', 'next_review', { unique: false });
           }
 
           // Sync queue for offline changes
           if (!database.objectStoreNames.contains(SYNC_QUEUE_STORE)) {
             database.createObjectStore(SYNC_QUEUE_STORE, { keyPath: 'id', autoIncrement: true });
           }
         };
       } catch (error) {
         console.error('Error initializing IndexedDB:', error);
       }
     };
 
     initDB();
   }, []);
 
   // Track online/offline status
   useEffect(() => {
     const handleOnline = () => {
       setIsOnline(true);
       toast.success('Back online! Syncing changes...');
     };
 
     const handleOffline = () => {
       setIsOnline(false);
       toast.info('You\'re offline. Changes will sync when connected.');
     };
 
     window.addEventListener('online', handleOnline);
     window.addEventListener('offline', handleOffline);
 
     return () => {
       window.removeEventListener('online', handleOnline);
       window.removeEventListener('offline', handleOffline);
     };
   }, []);
 
   // Save flashcards to IndexedDB
   const saveFlashcardsOffline = useCallback(async (flashcards: FlashcardOffline[]) => {
     if (!db) return;
 
     const transaction = db.transaction(FLASHCARD_STORE, 'readwrite');
     const store = transaction.objectStore(FLASHCARD_STORE);
 
     for (const card of flashcards) {
       store.put(card);
     }
 
     return new Promise<void>((resolve, reject) => {
       transaction.oncomplete = () => resolve();
       transaction.onerror = () => reject(transaction.error);
     });
   }, [db]);
 
   // Get all offline flashcards
   const getFlashcardsOffline = useCallback(async (): Promise<FlashcardOffline[]> => {
     if (!db) return [];
 
     const transaction = db.transaction(FLASHCARD_STORE, 'readonly');
     const store = transaction.objectStore(FLASHCARD_STORE);
     const request = store.getAll();
 
     return new Promise((resolve, reject) => {
       request.onsuccess = () => resolve(request.result);
       request.onerror = () => reject(request.error);
     });
   }, [db]);
 
   // Get cards due for review
   const getDueCardsOffline = useCallback(async (): Promise<FlashcardOffline[]> => {
     const allCards = await getFlashcardsOffline();
     const now = new Date().toISOString();
     
     return allCards.filter(card => 
       !card.next_review || card.next_review <= now
     );
   }, [getFlashcardsOffline]);
 
   // Update a flashcard offline
   const updateFlashcardOffline = useCallback(async (card: FlashcardOffline) => {
     if (!db) return;
 
     const transaction = db.transaction([FLASHCARD_STORE, SYNC_QUEUE_STORE], 'readwrite');
     const flashcardStore = transaction.objectStore(FLASHCARD_STORE);
     const syncStore = transaction.objectStore(SYNC_QUEUE_STORE);
 
     // Update the card locally
     flashcardStore.put(card);
 
     // If offline, queue for sync
     if (!isOnline) {
       syncStore.add({
         type: 'update',
         table: 'flashcards',
         data: card,
         timestamp: new Date().toISOString(),
       });
     }
 
     return new Promise<void>((resolve, reject) => {
       transaction.oncomplete = () => resolve();
       transaction.onerror = () => reject(transaction.error);
     });
   }, [db, isOnline]);
 
   // Get pending sync items
   const getPendingSyncs = useCallback(async () => {
     if (!db) return [];
 
     const transaction = db.transaction(SYNC_QUEUE_STORE, 'readonly');
     const store = transaction.objectStore(SYNC_QUEUE_STORE);
     const request = store.getAll();
 
     return new Promise<any[]>((resolve, reject) => {
       request.onsuccess = () => resolve(request.result);
       request.onerror = () => reject(request.error);
     });
   }, [db]);
 
   // Clear sync queue after successful sync
   const clearSyncQueue = useCallback(async () => {
     if (!db) return;
 
     const transaction = db.transaction(SYNC_QUEUE_STORE, 'readwrite');
     const store = transaction.objectStore(SYNC_QUEUE_STORE);
     store.clear();
 
     return new Promise<void>((resolve, reject) => {
       transaction.oncomplete = () => resolve();
       transaction.onerror = () => reject(transaction.error);
     });
   }, [db]);
 
   return {
     isOnline,
     isReady,
     saveFlashcardsOffline,
     getFlashcardsOffline,
     getDueCardsOffline,
     updateFlashcardOffline,
     getPendingSyncs,
     clearSyncQueue,
   };
 };