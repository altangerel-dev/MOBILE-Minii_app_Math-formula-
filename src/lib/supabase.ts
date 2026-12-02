import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      formulas: Table<
        {
          id: number;
          grade_from: number;
          grade_to: number;
          subject_code: string;
          subject: string;
          topic: string;
          title: string;
          expression: string;
          created_at: string;
        },
        {
          id: number;
          grade_from: number;
          grade_to: number;
          subject_code: string;
          subject: string;
          topic: string;
          title: string;
          expression: string;
          created_at?: string;
        }
      >;
      profiles: Table<
        {
          id: string;
          display_name: string;
          points: number;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          display_name?: string;
          points?: number;
          created_at?: string;
          updated_at?: string;
        }
      >;
      favorite_formulas: Table<
        { user_id: string; formula_id: number; created_at: string },
        { user_id: string; formula_id: number; created_at?: string }
      >;
      quiz_attempts: Table<
        {
          id: string;
          user_id: string;
          correct_count: number;
          question_count: number;
          points_earned: number;
          grade: number | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          correct_count: number;
          question_count: number;
          points_earned?: number;
          grade?: number | null;
          created_at?: string;
        }
      >;
      feedback: Table<
        {
          id: string;
          user_id: string | null;
          category: string;
          message: string;
          created_at: string;
        },
        {
          id?: string;
          user_id?: string | null;
          category: string;
          message: string;
          created_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient<Database> | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    return null;
  }

  client ??= createClient<Database>(url, publishableKey);
  return client;
}
