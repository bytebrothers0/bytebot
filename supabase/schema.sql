-- ============================================================================
# ByteBot by ByteBrothers — Supabase Schema
# Run this in your Supabase project's SQL Editor (enable pgvector first).
-- ============================================================================

-- 1. Enable pgvector extension
create extension if not exists vector;

-- ============================================================================
-- chatbots
-- ============================================================================
create table chatbots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null default 'My ByteBot',
  source_url text,
  welcome_message text not null default 'Hi! I''m ByteBot. Ask me anything about this website!',
  primary_color text not null default '#09090B',
  theme text not null check (theme in ('light', 'dark')) default 'light',
  position text not null check (position in ('bottom-right', 'bottom-left')) default 'bottom-right',
  created_at timestamp with time zone default now()
);

-- ============================================================================
-- document_chunks
-- ============================================================================
create table document_chunks (
  id uuid primary key default gen_random_uuid(),
  chatbot_id uuid references chatbots on delete cascade not null,
  page_url text not null,
  content text not null,
  embedding vector(1536), -- matches OpenAI text-embedding-3-small dimensions
  created_at timestamp with time zone default now()
);

create index document_chunks_chatbot_id_idx on document_chunks (chatbot_id);

-- ============================================================================
-- chat_logs
-- ============================================================================
create table chat_logs (
  id uuid primary key default gen_random_uuid(),
  chatbot_id uuid references chatbots on delete cascade not null,
  user_message text not null,
  bot_response text not null,
  created_at timestamp with time zone default now()
);

create index chat_logs_chatbot_id_idx on chat_logs (chatbot_id);

-- ============================================================================
-- RPC: match_document_chunks (cosine similarity search)
-- ============================================================================
create or replace function match_document_chunks(
  p_chatbot_id uuid,
  p_embedding vector(1536),
  p_match_threshold float default 0.3,
  p_match_count int default 5
)
returns table (
  id uuid,
  chatbot_id uuid,
  page_url text,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    dc.id,
    dc.chatbot_id,
    dc.page_url,
    dc.content,
    1 - (dc.embedding <=> p_embedding) as similarity
  from document_chunks dc
  where dc.chatbot_id = p_chatbot_id
    and dc.embedding is not null
    and 1 - (dc.embedding <=> p_embedding) > p_match_threshold
  order by dc.embedding <=> p_embedding
  limit p_match_count;
end;
$$;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table chatbots enable row level security;
alter table document_chunks enable row level security;
alter table chat_logs enable row level security;

-- Users can manage their own chatbots
create policy "Users can view their own chatbots"
  on chatbots for select
  using (auth.uid() = user_id);

create policy "Users can insert their own chatbots"
  on chatbots for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own chatbots"
  on chatbots for update
  using (auth.uid() = user_id);

create policy "Users can delete their own chatbots"
  on chatbots for delete
  using (auth.uid() = user_id);

-- Users can manage chunks for their own chatbots
create policy "Users can view chunks for their chatbots"
  on document_chunks for select
  using (exists (
    select 1 from chatbots where chatbots.id = document_chunks.chatbot_id and chatbots.user_id = auth.uid()
  ));

create policy "Users can insert chunks for their chatbots"
  on document_chunks for insert
  with check (exists (
    select 1 from chatbots where chatbots.id = document_chunks.chatbot_id and chatbots.user_id = auth.uid()
  ));

create policy "Users can delete chunks for their chatbots"
  on document_chunks for delete
  using (exists (
    select 1 from chatbots where chatbots.id = document_chunks.chatbot_id and chatbots.user_id = auth.uid()
  ));

-- Users can view logs for their own chatbots
create policy "Users can view logs for their chatbots"
  on chat_logs for select
  using (exists (
    select 1 from chatbots where chatbots.id = chat_logs.chatbot_id and chatbots.user_id = auth.uid()
  ));

-- Public (anon) access: widget-config and chat are public CORS endpoints.
-- document_chunks is read by the service role only (via the backend), so no
-- public read policy is needed. chat_logs inserts happen via the service role.

-- ============================================================================
-- Helpful indexes
-- ============================================================================
create index document_chunks_embedding_idx on document_chunks using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);
