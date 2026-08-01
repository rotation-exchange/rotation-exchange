ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS thread_id uuid,
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'invite';

UPDATE public.invitations SET thread_id = id WHERE thread_id IS NULL;

ALTER TABLE public.invitations ALTER COLUMN thread_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS invitations_thread_id_idx ON public.invitations (thread_id);
CREATE INDEX IF NOT EXISTS invitations_recipient_id_idx ON public.invitations (recipient_id);