-- 0. Add image_url to courses table
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS image_url text;

-- 1. Create course_steps table
CREATE TABLE public.course_steps (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  module_id uuid REFERENCES public.modules(id) ON DELETE CASCADE,
  title text NOT NULL,
  step_type text NOT NULL CHECK (step_type IN ('video', 'execution', 'project_setup', 'pdf')),
  content_url text,
  summary text,
  form_schema jsonb,
  sort_order integer NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.course_steps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view course steps for published courses"
  ON public.course_steps FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.courses
      WHERE courses.id = course_steps.course_id
      AND courses.published = true
    )
  );

-- 2. Create course_step_executions table to store student's answers
CREATE TABLE public.course_step_executions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  step_id uuid REFERENCES public.course_steps(id) ON DELETE CASCADE NOT NULL,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  data jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(step_id, project_id, user_id)
);

ALTER TABLE public.course_step_executions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own step executions"
  ON public.course_step_executions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own step executions"
  ON public.course_step_executions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own step executions"
  ON public.course_step_executions FOR UPDATE
  USING (auth.uid() = user_id);

-- Optional: Insert a sample structure for "Toolize"
-- Note: Replace the course_id with your actual Toolize course ID from your DB.
/*
INSERT INTO public.course_steps (course_id, title, step_type, sort_order)
VALUES 
  ('YOUR-COURSE-ID', 'Setup do Projeto', 'project_setup', 1),
  ('YOUR-COURSE-ID', 'O que é o Toolize', 'video', 2),
  ('YOUR-COURSE-ID', 'Mão na massa: Setup', 'execution', 3);
*/

-- 3. Criar Bucket de Armazenamento para Cursos (se não existir)
INSERT INTO storage.buckets (id, name, public)
VALUES ('cursos', 'cursos', true)
ON CONFLICT (id) DO NOTHING;

-- Criar políticas de acesso (Storage)
-- (Usamos o DROP POLICY IF EXISTS para evitar erros se você rodar o script várias vezes)

DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access"
  ON storage.objects FOR SELECT
  USING ( bucket_id = 'cursos' );

DROP POLICY IF EXISTS "Auth Upload" ON storage.objects;
CREATE POLICY "Auth Upload"
  ON storage.objects FOR INSERT
  WITH CHECK ( bucket_id = 'cursos' AND auth.role() = 'authenticated' );

DROP POLICY IF EXISTS "Auth Update" ON storage.objects;
CREATE POLICY "Auth Update"
  ON storage.objects FOR UPDATE
  USING ( bucket_id = 'cursos' AND auth.role() = 'authenticated' );

DROP POLICY IF EXISTS "Auth Delete" ON storage.objects;
CREATE POLICY "Auth Delete"
  ON storage.objects FOR DELETE
  USING ( bucket_id = 'cursos' AND auth.role() = 'authenticated' );
