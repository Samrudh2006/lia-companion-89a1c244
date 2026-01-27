-- Collaborative Study Mode Tables

-- Shared flashcard decks
CREATE TABLE public.shared_decks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Deck sharing/access
CREATE TABLE public.deck_collaborators (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  deck_id UUID REFERENCES public.shared_decks(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  can_edit BOOLEAN DEFAULT false,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Leaderboards
CREATE TABLE public.leaderboard_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  username TEXT NOT NULL DEFAULT 'Anonymous',
  avatar_url TEXT,
  total_points INTEGER DEFAULT 0,
  study_streak INTEGER DEFAULT 0,
  flashcards_mastered INTEGER DEFAULT 0,
  quizzes_completed INTEGER DEFAULT 0,
  quizzes_perfect INTEGER DEFAULT 0,
  total_study_time_minutes INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(session_id)
);

-- Gamification: Achievements/Badges
CREATE TABLE public.achievements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  points INTEGER DEFAULT 10,
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User earned achievements
CREATE TABLE public.user_achievements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  achievement_id UUID REFERENCES public.achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(session_id, achievement_id)
);

-- Daily challenges
CREATE TABLE public.daily_challenges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT NOT NULL,
  target_value INTEGER NOT NULL,
  points_reward INTEGER DEFAULT 50,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User challenge progress
CREATE TABLE public.user_challenge_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  challenge_id UUID REFERENCES public.daily_challenges(id) ON DELETE CASCADE,
  current_value INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(session_id, challenge_id)
);

-- Quiz system
CREATE TABLE public.quizzes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  source_type TEXT NOT NULL, -- 'flashcards', 'notes', 'ai_generated'
  source_id UUID,
  questions JSONB NOT NULL DEFAULT '[]',
  time_limit_minutes INTEGER DEFAULT 30,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Quiz attempts/results
CREATE TABLE public.quiz_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL,
  answers JSONB NOT NULL DEFAULT '[]',
  time_taken_seconds INTEGER,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Study streaks tracking
CREATE TABLE public.study_streaks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_study_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(session_id)
);

-- Enable RLS on all tables
ALTER TABLE public.shared_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deck_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_challenge_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_streaks ENABLE ROW LEVEL SECURITY;

-- RLS Policies (allowing all access for now since no auth)
CREATE POLICY "Allow all access to shared_decks" ON public.shared_decks FOR ALL USING (true);
CREATE POLICY "Allow all access to deck_collaborators" ON public.deck_collaborators FOR ALL USING (true);
CREATE POLICY "Allow all access to leaderboard_entries" ON public.leaderboard_entries FOR ALL USING (true);
CREATE POLICY "Allow all access to achievements" ON public.achievements FOR ALL USING (true);
CREATE POLICY "Allow all access to user_achievements" ON public.user_achievements FOR ALL USING (true);
CREATE POLICY "Allow all access to daily_challenges" ON public.daily_challenges FOR ALL USING (true);
CREATE POLICY "Allow all access to user_challenge_progress" ON public.user_challenge_progress FOR ALL USING (true);
CREATE POLICY "Allow all access to quizzes" ON public.quizzes FOR ALL USING (true);
CREATE POLICY "Allow all access to quiz_attempts" ON public.quiz_attempts FOR ALL USING (true);
CREATE POLICY "Allow all access to study_streaks" ON public.study_streaks FOR ALL USING (true);

-- Seed default achievements
INSERT INTO public.achievements (name, description, icon, points, requirement_type, requirement_value) VALUES
  ('First Steps', 'Complete your first study session', '🎯', 10, 'study_sessions', 1),
  ('Card Collector', 'Create 10 flashcards', '📚', 20, 'flashcards_created', 10),
  ('Memory Master', 'Master 25 flashcards', '🧠', 50, 'flashcards_mastered', 25),
  ('Quiz Champion', 'Complete 5 quizzes', '🏆', 30, 'quizzes_completed', 5),
  ('Perfect Score', 'Get 100% on a quiz', '⭐', 100, 'perfect_quizzes', 1),
  ('Study Streak 3', 'Maintain a 3-day study streak', '🔥', 25, 'study_streak', 3),
  ('Study Streak 7', 'Maintain a 7-day study streak', '🔥🔥', 75, 'study_streak', 7),
  ('Study Streak 30', 'Maintain a 30-day study streak', '🔥🔥🔥', 300, 'study_streak', 30),
  ('Pomodoro Pro', 'Complete 10 pomodoro sessions', '🍅', 40, 'pomodoro_completed', 10),
  ('Community Star', 'Share a deck with others', '⭐', 35, 'decks_shared', 1),
  ('Night Owl', 'Study after midnight', '🦉', 15, 'night_study', 1),
  ('Early Bird', 'Study before 6 AM', '🐦', 15, 'early_study', 1),
  ('Marathoner', 'Study for 2 hours in one session', '🏃', 60, 'long_session_minutes', 120),
  ('Century Club', 'Earn 100 total points', '💯', 50, 'total_points', 100),
  ('Rising Star', 'Reach Level 5', '🌟', 100, 'level', 5);

-- Seed sample daily challenge
INSERT INTO public.daily_challenges (title, description, type, target_value, points_reward, date) VALUES
  ('Daily Flashcards', 'Review 10 flashcards today', 'flashcards_reviewed', 10, 25, CURRENT_DATE),
  ('Quiz Time', 'Complete 1 quiz today', 'quizzes_completed', 1, 30, CURRENT_DATE),
  ('Focus Session', 'Complete a 25-minute pomodoro session', 'pomodoro_completed', 1, 20, CURRENT_DATE);