DROP POLICY IF EXISTS "Profile photos are viewable" ON storage.objects;

CREATE POLICY "Users can view their own profile photos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'profile-photos' AND (storage.foldername(name))[1] = auth.uid()::text);