-- Create chat_messages table
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  chat_id UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('text', 'image')),
  image_url TEXT
);

-- Create index on chat_id for efficient querying of messages by session
CREATE INDEX IF NOT EXISTS idx_chat_messages_chat_id ON public.chat_messages(chat_id);

-- Create index on created_at for efficient ordering
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON public.chat_messages(created_at);

-- Create composite index for common query pattern (chat_id + created_at)
CREATE INDEX IF NOT EXISTS idx_chat_messages_chat_id_created_at ON public.chat_messages(chat_id, created_at);




