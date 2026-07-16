-- 1. Atualizar a tabela existente para aceitar Protocolo Final e Formulário de Etapas
ALTER TABLE public.course_steps DROP CONSTRAINT IF EXISTS course_steps_step_type_check;
ALTER TABLE public.course_steps ADD CONSTRAINT course_steps_step_type_check CHECK (step_type IN ('video', 'execution', 'project_setup', 'pdf', 'final_protocol', 'steps_form'));

-- 2. Atualizar as execuções para não exigirem mais project_id (já que o projeto não é mais obrigatório)
ALTER TABLE public.course_step_executions ALTER COLUMN project_id DROP NOT NULL;

-- 3. Atualizar a unique constraint para não dar conflito com project_id nulo
-- Antiga: UNIQUE(step_id, project_id, user_id)
-- Nova: Precisamos remover a antiga e criar uma nova garantindo que um usuario so tenha 1 execucao por step
ALTER TABLE public.course_step_executions DROP CONSTRAINT IF EXISTS course_step_executions_step_id_project_id_user_id_key;
ALTER TABLE public.course_step_executions DROP CONSTRAINT IF EXISTS course_step_executions_step_id_user_id_key;
ALTER TABLE public.course_step_executions ADD CONSTRAINT course_step_executions_step_id_user_id_key UNIQUE(step_id, user_id);

-- O resto das policies já existem, então estamos seguros.
