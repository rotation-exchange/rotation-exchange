ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS availabilities text[] NOT NULL DEFAULT '{}'::text[];
UPDATE public.profiles SET availabilities = ARRAY[availability] WHERE cardinality(availabilities) = 0;

CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL,
  sender_name text NOT NULL DEFAULT '',
  sender_slug text NOT NULL DEFAULT '',
  recipient_id uuid NOT NULL,
  recipient_slug text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.invitations TO authenticated;
GRANT ALL ON public.invitations TO service_role;

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their invitations" ON public.invitations
  FOR SELECT TO authenticated USING (auth.uid() = recipient_id OR auth.uid() = sender_id);
CREATE POLICY "Users can send invitations" ON public.invitations
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Recipients can update their invitations" ON public.invitations
  FOR UPDATE TO authenticated USING (auth.uid() = recipient_id) WITH CHECK (auth.uid() = recipient_id);
CREATE POLICY "Users can delete their invitations" ON public.invitations
  FOR DELETE TO authenticated USING (auth.uid() = recipient_id OR auth.uid() = sender_id);

CREATE TRIGGER update_invitations_updated_at BEFORE UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX invitations_recipient_idx ON public.invitations (recipient_id, created_at DESC);