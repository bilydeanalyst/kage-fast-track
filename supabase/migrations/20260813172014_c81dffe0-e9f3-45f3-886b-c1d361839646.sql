
CREATE POLICY "kage_uploads_insert_own" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'kage-uploads' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "kage_uploads_select_auth" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'kage-uploads');
CREATE POLICY "kage_uploads_update_own" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'kage-uploads' AND (storage.foldername(name))[1] = auth.uid()::text);
