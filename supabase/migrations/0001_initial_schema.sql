-- Phase 2: Initial Schema for SciTutor Web (PostgreSQL / Supabase)

-- 1. User profiles linked to auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'tutor')),
  grade_level TEXT CHECK (grade_level IN ('ม.4', 'ม.5', 'ม.6', 'dek69', 'dek70')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Main subjects (physics / chemistry)
CREATE TABLE IF NOT EXISTS public.subjects (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT
);

-- 3. Tracks (5 tracks per subject)
CREATE TABLE IF NOT EXISTS public.tracks (
  id SERIAL PRIMARY KEY,
  subject_id INT NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  order_index INT NOT NULL DEFAULT 0,
  UNIQUE(subject_id, slug)
);

-- 4. Lessons
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id INT NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  grade_level TEXT NOT NULL,
  order_index INT NOT NULL DEFAULT 0,
  mdx_slug TEXT NOT NULL,
  sheet_pdf_path TEXT,
  simulation_key TEXT,
  is_free_preview BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(track_id, slug)
);

-- 5. Tags & Lesson Tags
CREATE TABLE IF NOT EXISTS public.tags (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('grade', 'exam', 'media'))
);

CREATE TABLE IF NOT EXISTS public.lesson_tags (
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE,
  tag_id INT REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (lesson_id, tag_id)
);

-- 6. Quiz & Exam Questions (MDX + KaTeX)
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  question_mdx TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_option TEXT NOT NULL,
  solution_mdx TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('basic', 'intermediate', 'a-level')),
  source_exam TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Student Enrollments
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_id INT NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, subject_id)
);

-- 8. Student Quiz Attempts
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  answers_snapshot JSONB,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_lessons_track_id ON public.lessons(track_id);
CREATE INDEX IF NOT EXISTS idx_lessons_grade_level ON public.lessons(grade_level);
CREATE INDEX IF NOT EXISTS idx_questions_lesson_id ON public.questions(lesson_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_lesson ON public.quiz_attempts(user_id, lesson_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_subject ON public.enrollments(user_id, subject_id);

-- Auto-create public.profiles when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_grade TEXT;
BEGIN
  v_full_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    'นักเรียนใหม่'
  );
  v_grade := NEW.raw_user_meta_data->>'grade_level';
  IF v_grade NOT IN ('ม.4', 'ม.5', 'ม.6', 'dek69', 'dek70') THEN
    v_grade := NULL;
  END IF;

  INSERT INTO public.profiles (id, full_name, role, grade_level)
  VALUES (NEW.id, v_full_name, 'student', v_grade)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
