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
          front: string
          id: string
          next_review: string | null
          review_count: number | null
          session_id: string
        }
        Insert: {
          back: string
          created_at?: string
          deck_name?: string | null
          difficulty?: number | null
          front: string
          id?: string
          next_review?: string | null
          review_count?: number | null
          session_id: string
        }
        Update: {
          back?: string
          created_at?: string
          deck_name?: string | null
          difficulty?: number | null
          front?: string
          id?: string
          next_review?: string | null
          review_count?: number | null
          session_id?: string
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
          remembered: boolean | null // Added remembered field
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
          remembered?: boolean | null // Added remembered field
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
          remembered?: boolean | null // Added remembered field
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