export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      startups: {
        Row: {
          id: string;
          user_id: string | null;
          title: string;
          idea_input: string;
          stage: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          title: string;
          idea_input: string;
          stage?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["startups"]["Insert"]>;
      };
      startup_sections: {
        Row: {
          id: string;
          startup_id: string;
          section_key: string;
          content: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          startup_id: string;
          section_key: string;
          content: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["startup_sections"]["Insert"]>;
      };
      scores: {
        Row: {
          id: string;
          startup_id: string;
          total_score: number;
          breakdown: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          startup_id: string;
          total_score?: number;
          breakdown?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["scores"]["Insert"]>;
      };
      score_history: {
        Row: {
          id: string;
          startup_id: string;
          source: string;
          total_score: number;
          breakdown: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          startup_id: string;
          source: string;
          total_score: number;
          breakdown: Json;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["score_history"]["Insert"]>;
      };
      tasks: {
        Row: {
          id: string;
          startup_id: string;
          title: string;
          week_number: number;
          expected_outcome: string;
          validation_signal: string;
          status: "todo" | "in_progress" | "done";
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          startup_id: string;
          title: string;
          week_number: number;
          expected_outcome: string;
          validation_signal: string;
          status?: "todo" | "in_progress" | "done";
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tasks"]["Insert"]>;
      };
      reflections: {
        Row: {
          id: string;
          task_id: string;
          startup_id: string;
          reflection_text: string;
          validation_impact: "Positive" | "Neutral" | "Negative";
          score_adjustment_recommendation: number;
          reasoning: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          startup_id: string;
          reflection_text: string;
          validation_impact: "Positive" | "Neutral" | "Negative";
          score_adjustment_recommendation: number;
          reasoning: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reflections"]["Insert"]>;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
