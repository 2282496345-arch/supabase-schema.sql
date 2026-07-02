create extension if not exists pgcrypto;

create table if not exists public.prompts (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  model text default 'ChatGPT',
  folder text default '默认文件夹',
  category text default '未分类',
  tags text[] default '{}',
  content text not null,
  note text,
  image_url text,
  favorite boolean default false,
  popularity integer default 0,
  version integer default 1,
  history jsonb default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists prompts_user_idx on public.prompts(user_id);
create index if not exists prompts_tags_idx on public.prompts using gin(tags);

alter table public.prompts enable row level security;

drop policy if exists "prompts own all" on public.prompts;
create policy "prompts own all"
on public.prompts
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
