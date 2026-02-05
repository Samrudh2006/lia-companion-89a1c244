-- Add SM-2 algorithm columns to flashcards table
ALTER TABLE public.flashcards 
ADD COLUMN IF NOT EXISTS ease_factor NUMERIC DEFAULT 2.5,
ADD COLUMN IF NOT EXISTS interval INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS repetitions INTEGER DEFAULT 0;