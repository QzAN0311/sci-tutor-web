-- Phase 2: Row Level Security (RLS) Policies & Private PDF Storage

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Helper functions
CREATE OR REPLACE FUNCTION public.is_tutor()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'tutor'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_active_enrollment(target_subject_id INT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_tutor()
    OR EXISTS (
      SELECT 1
      FROM public.enrollments
      WHERE user_id = auth.uid()
        AND subject_id = target_subject_id
        AND (expires_at IS NULL OR expires_at > NOW())
    );
$$;

-- 1. Catalog tables (publicly readable metadata, tutor-managed writes)
DROP POLICY IF EXISTS "subjects_select_all" ON public.subjects;
CREATE POLICY "subjects_select_all"
  ON public.subjects FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "subjects_tutor_all" ON public.subjects;
CREATE POLICY "subjects_tutor_all"
  ON public.subjects FOR ALL
  TO authenticated
  USING (public.is_tutor())
  WITH CHECK (public.is_tutor());

DROP POLICY IF EXISTS "tracks_select_all" ON public.tracks;
CREATE POLICY "tracks_select_all"
  ON public.tracks FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "tracks_tutor_all" ON public.tracks;
CREATE POLICY "tracks_tutor_all"
  ON public.tracks FOR ALL
  TO authenticated
  USING (public.is_tutor())
  WITH CHECK (public.is_tutor());

DROP POLICY IF EXISTS "lessons_select_all" ON public.lessons;
CREATE POLICY "lessons_select_all"
  ON public.lessons FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "lessons_tutor_all" ON public.lessons;
CREATE POLICY "lessons_tutor_all"
  ON public.lessons FOR ALL
  TO authenticated
  USING (public.is_tutor())
  WITH CHECK (public.is_tutor());

DROP POLICY IF EXISTS "tags_select_all" ON public.tags;
CREATE POLICY "tags_select_all"
  ON public.tags FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "tags_tutor_all" ON public.tags;
CREATE POLICY "tags_tutor_all"
  ON public.tags FOR ALL
  TO authenticated
  USING (public.is_tutor())
  WITH CHECK (public.is_tutor());

DROP POLICY IF EXISTS "lesson_tags_select_all" ON public.lesson_tags;
CREATE POLICY "lesson_tags_select_all"
  ON public.lesson_tags FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "lesson_tags_tutor_all" ON public.lesson_tags;
CREATE POLICY "lesson_tags_tutor_all"
  ON public.lesson_tags FOR ALL
  TO authenticated
  USING (public.is_tutor())
  WITH CHECK (public.is_tutor());

-- 2. Questions (authenticated users with free preview OR active subject enrollment)
DROP POLICY IF EXISTS "questions_select_enrolled" ON public.questions;
CREATE POLICY "questions_select_enrolled"
  ON public.questions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lessons l
      JOIN public.tracks t ON t.id = l.track_id
      WHERE l.id = questions.lesson_id
        AND (
          l.is_free_preview = true
          OR public.has_active_enrollment(t.subject_id)
        )
    )
  );

DROP POLICY IF EXISTS "questions_tutor_all" ON public.questions;
CREATE POLICY "questions_tutor_all"
  ON public.questions FOR ALL
  TO authenticated
  USING (public.is_tutor())
  WITH CHECK (public.is_tutor());

-- 3. Profiles (users read/update own profile; tutors can read all)
DROP POLICY IF EXISTS "profiles_select_own_or_tutor" ON public.profiles;
CREATE POLICY "profiles_select_own_or_tutor"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_tutor());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 4. Enrollments (students view own enrollments; tutors manage all)
DROP POLICY IF EXISTS "enrollments_select_own" ON public.enrollments;
CREATE POLICY "enrollments_select_own"
  ON public.enrollments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_tutor());

DROP POLICY IF EXISTS "enrollments_tutor_all" ON public.enrollments;
CREATE POLICY "enrollments_tutor_all"
  ON public.enrollments FOR ALL
  TO authenticated
  USING (public.is_tutor())
  WITH CHECK (public.is_tutor());

-- 5. Quiz attempts (students view/insert own attempts; tutors view all)
DROP POLICY IF EXISTS "quiz_attempts_select_own_or_tutor" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_select_own_or_tutor"
  ON public.quiz_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_tutor());

DROP POLICY IF EXISTS "quiz_attempts_insert_own" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_insert_own"
  ON public.quiz_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 6. Private Storage Bucket for PDF lecture sheets ('sheets')
INSERT INTO storage.buckets (id, name, public)
VALUES ('sheets', 'sheets', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "sheets_select_enrolled" ON storage.objects;
CREATE POLICY "sheets_select_enrolled"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'sheets'
    AND (
      public.is_tutor()
      OR EXISTS (
        SELECT 1
        FROM public.subjects s
        WHERE s.slug = (storage.foldername(name))[1]
          AND public.has_active_enrollment(s.id)
      )
    )
  );

DROP POLICY IF EXISTS "sheets_tutor_manage" ON storage.objects;
CREATE POLICY "sheets_tutor_manage"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'sheets' AND public.is_tutor())
  WITH CHECK (bucket_id = 'sheets' AND public.is_tutor());
