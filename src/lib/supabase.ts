import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && key);
export const supabase = isSupabaseConfigured ? createClient(url!, key!) : null;

export type Subject = { id: string; name: string; slug: string; color: string; icon_url?: string | null };
export type Exam = {
  id: string; title: string; description: string; grade: string;
  duration_minutes: number; total_points: number; subject_id: string; is_published?: boolean;
  subjects?: { name: string } | null;
};
export type Question = {
  id: string; exam_id: string; body: string;
  options: { id: string; text: string }[]; points: number; position: number;
};