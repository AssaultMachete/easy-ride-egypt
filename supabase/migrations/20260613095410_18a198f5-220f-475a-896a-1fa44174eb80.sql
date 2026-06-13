ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users receive own realtime messages" ON realtime.messages;

CREATE POLICY "Users receive own realtime messages"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  auth.uid()::text = split_part(realtime.topic(), '-', 2)
);