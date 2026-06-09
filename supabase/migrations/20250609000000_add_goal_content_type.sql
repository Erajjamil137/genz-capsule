-- Allow "goal" memory type (from product spec)
ALTER TABLE public.memories DROP CONSTRAINT IF EXISTS memories_content_type_check;
ALTER TABLE public.memories ADD CONSTRAINT memories_content_type_check
  CHECK (content_type IN (
    'image', 'text', 'goal', 'spotify', 'youtube', 'movie', 'tweet', 'meme', 'screenshot'
  ));
