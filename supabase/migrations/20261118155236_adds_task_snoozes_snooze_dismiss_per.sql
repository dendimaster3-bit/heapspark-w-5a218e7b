-- Per-user snooze / dismiss for non-urgent dashboard tasks
CREATE TABLE IF NOT EXISTS public.task_snoozes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id text NOT NULL,
  snoozed_until timestamptz,
  dismissed boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, task_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.task_snoozes TO authenticated;
GRANT ALL ON public.task_snoozes TO service_role;
ALTER TABLE public.task_snoozes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own task snoozes"
  ON public.task_snoozes FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Per-user completed-task counter for achievement badges
CREATE TABLE IF NOT EXISTS public.task_stats (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  last_total integer NOT NULL DEFAULT 0,
  completed_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.task_stats TO authenticated;
GRANT ALL ON public.task_stats TO service_role;
ALTER TABLE public.task_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own task stats"
  ON public.task_stats FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);