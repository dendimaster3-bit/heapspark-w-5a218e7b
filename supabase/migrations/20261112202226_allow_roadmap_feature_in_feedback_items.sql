-- Allow 'roadmap_feature' in public.feedback_items type check
ALTER TABLE public.feedback_items
  DROP CONSTRAINT IF EXISTS feedback_items_type_check;

ALTER TABLE public.feedback_items
  ADD CONSTRAINT feedback_items_type_check
  CHECK (type IN ('report_issue', 'request_feature', 'share_feedback', 'roadmap_feature'));

-- Add target_date (e.g. 'Q1 2027', 'April 2027', 'Q3 2026') for roadmap items
ALTER TABLE public.feedback_items
  ADD COLUMN IF NOT EXISTS target_date text;