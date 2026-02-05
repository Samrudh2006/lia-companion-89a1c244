export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          name: string
          points: number | null
          requirement_type: string
          requirement_value: number
        }
        Insert: {
          created_at?: string
          description: string
          icon: string
          id?: string
          name: string
          points?: number | null
          requirement_type: string
          requirement_value: number
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name?: string
          points?: number | null
          requirement_type?: string
          requirement_value?: number
        }
        Relationships: []
      }
      chat_history: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          session_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string
        }
        Relationships: []
      }
      daily_challenges: {
        Row: {
          created_at: string
          date: string
          description: string
          id: string
          points_reward: number | null
          target_value: number
          title: string
          type: string
        }
        Insert: {
          created_at?: string
          date?: string
          description: string
          id?: string
          points_reward?: number | null
          target_value: number
          title: string
          type: string
        }
        Update: {
          created_at?: string
          date?: string
          description?: string
          id?: string
          points_reward?: number | null
          target_value?: number
          title?: string
          type?: string
        }
        Relationships: []
      }
      deck_collaborators: {
        Row: {
          can_edit: boolean | null
          deck_id: string | null
          id: string
          joined_at: string
          session_id: string
        }
        Insert: {
          can_edit?: boolean | null
          deck_id?: string | null
          id?: string
          joined_at?: string
          session_id: string
        }
        Update: {
          can_edit?: boolean | null
          deck_id?: string | null
          id?: string
          joined_at?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deck_collaborators_deck_id_fkey"
            columns: ["deck_id"]
            isOneToOne: false
            referencedRelation: "shared_decks"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          content: string
          created_at: string
          file_type: string | null
          id: string
          name: string
          session_id: string
        }
        Insert: {
          content: string
          created_at?: string
          file_type?: string | null
          id?: string
          name: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          file_type?: string | null
          id?: string
          name?: string
          session_id?: string
        }
        Relationships: []
      }
      flashcards: {
        Row: {
          back: string
          created_at: string
          deck_name: string | null
          difficulty: number | null
          ease_factor: number | null
          front: string
          id: string
          interval: number | null
          next_review: string | null
          repetitions: number | null
          review_count: number | null
          session_id: string
        }
        Insert: {
          back: string
          created_at?: string
          deck_name?: string | null
          difficulty?: number | null
          ease_factor?: number | null
          front: string
          id?: string
          interval?: number | null
          next_review?: string | null
          repetitions?: number | null
          review_count?: number | null
          session_id: string
        }
        Update: {
          back?: string
          created_at?: string
          deck_name?: string | null
          difficulty?: number | null
          ease_factor?: number | null
          front?: string
          id?: string
          interval?: number | null
          next_review?: string | null
          repetitions?: number | null
          review_count?: number | null
          session_id?: string
        }
        Relationships: []
      }
      leaderboard_entries: {
        Row: {
          avatar_url: string | null
          created_at: string
          flashcards_mastered: number | null
          id: string
          level: number | null
          quizzes_completed: number | null
          quizzes_perfect: number | null
          session_id: string
          study_streak: number | null
          total_points: number | null
          total_study_time_minutes: number | null
          updated_at: string
          username: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          flashcards_mastered?: number | null
          id?: string
          level?: number | null
          quizzes_completed?: number | null
          quizzes_perfect?: number | null
          session_id: string
          study_streak?: number | null
          total_points?: number | null
          total_study_time_minutes?: number | null
          updated_at?: string
          username?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          flashcards_mastered?: number | null
          id?: string
          level?: number | null
          quizzes_completed?: number | null
          quizzes_perfect?: number | null
          session_id?: string
          study_streak?: number | null
          total_points?: number | null
          total_study_time_minutes?: number | null
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      memories: {
        Row: {
          created_at: string
          id: string
          importance: number | null
          key: string
          memory_type: string
          session_id: string
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          importance?: number | null
          key: string
          memory_type: string
          session_id: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          importance?: number | null
          key?: string
          memory_type?: string
          session_id?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      pomodoro_sessions: {
        Row: {
          break_minutes: number | null
          completed: boolean | null
          completed_at: string | null
          duration_minutes: number | null
          id: string
          session_id: string
          started_at: string
          task_name: string | null
        }
        Insert: {
          break_minutes?: number | null
          completed?: boolean | null
          completed_at?: string | null
          duration_minutes?: number | null
          id?: string
          session_id: string
          started_at?: string
          task_name?: string | null
        }
        Update: {
          break_minutes?: number | null
          completed?: boolean | null
          completed_at?: string | null
          duration_minutes?: number | null
          id?: string
          session_id?: string
          started_at?: string
          task_name?: string | null
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          answers: Json
          completed_at: string
          id: string
          quiz_id: string | null
          score: number
          session_id: string
          time_taken_seconds: number | null
          total_questions: number
        }
        Insert: {
          answers?: Json
          completed_at?: string
          id?: string
          quiz_id?: string | null
          score?: number
          session_id: string
          time_taken_seconds?: number | null
          total_questions: number
        }
        Update: {
          answers?: Json
          completed_at?: string
          id?: string
          quiz_id?: string | null
          score?: number
          session_id?: string
          time_taken_seconds?: number | null
          total_questions?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          description: string | null
          id: string
          questions: Json
          session_id: string
          source_id: string | null
          source_type: string
          time_limit_minutes: number | null
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          questions?: Json
          session_id: string
          source_id?: string | null
          source_type: string
          time_limit_minutes?: number | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          questions?: Json
          session_id?: string
          source_id?: string | null
          source_type?: string
          time_limit_minutes?: number | null
          title?: string
        }
        Relationships: []
      }
      shared_decks: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_public: boolean | null
          name: string
          session_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean | null
          name: string
          session_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean | null
          name?: string
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      study_streaks: {
        Row: {
          created_at: string
          current_streak: number | null
          id: string
          last_study_date: string | null
          longest_streak: number | null
          session_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_streak?: number | null
          id?: string
          last_study_date?: string | null
          longest_streak?: number | null
          session_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_streak?: number | null
          id?: string
          last_study_date?: string | null
          longest_streak?: number | null
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string | null
          earned_at: string
          id: string
          session_id: string
        }
        Insert: {
          achievement_id?: string | null
          earned_at?: string
          id?: string
          session_id: string
        }
        Update: {
          achievement_id?: string | null
          earned_at?: string
          id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_challenge_progress: {
        Row: {
          challenge_id: string | null
          completed: boolean | null
          completed_at: string | null
          created_at: string
          current_value: number | null
          id: string
          session_id: string
        }
        Insert: {
          challenge_id?: string | null
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          current_value?: number | null
          id?: string
          session_id: string
        }
        Update: {
          challenge_id?: string | null
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          current_value?: number | null
          id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_challenge_progress_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "daily_challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_settings: {
        Row: {
          auto_listen: boolean | null
          created_at: string
          dark_mode: boolean | null
          glow_effects: boolean | null
          id: string
          language: string | null
          notifications: boolean | null
          privacy_mode: boolean | null
          session_id: string
          sound_effects: boolean | null
          speech_rate: number | null
          updated_at: string
          voice_enabled: boolean | null
          voice_id: string | null
          volume: number | null
        }
        Insert: {
          auto_listen?: boolean | null
          created_at?: string
          dark_mode?: boolean | null
          glow_effects?: boolean | null
          id?: string
          language?: string | null
          notifications?: boolean | null
          privacy_mode?: boolean | null
          session_id: string
          sound_effects?: boolean | null
          speech_rate?: number | null
          updated_at?: string
          voice_enabled?: boolean | null
          voice_id?: string | null
          volume?: number | null
        }
        Update: {
          auto_listen?: boolean | null
          created_at?: string
          dark_mode?: boolean | null
          glow_effects?: boolean | null
          id?: string
          language?: string | null
          notifications?: boolean | null
          privacy_mode?: boolean | null
          session_id?: string
          sound_effects?: boolean | null
          speech_rate?: number | null
          updated_at?: string
          voice_enabled?: boolean | null
          voice_id?: string | null
          volume?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
