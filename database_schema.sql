-- user type "Expert" can read all rows in the `profiles` table
CREATE OR REPLACE FUNCTION is_expert()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS
$$
  SELECT user_type = 'Expert'
  FROM profiles
  WHERE id = auth.uid();
$$;
CREATE POLICY "Experts can select all profiles"
ON profiles FOR SELECT
TO authenticated
USING ( is_expert() );




-- inserts a row into `public.profiles` table when new account created
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, user_type)
  values (new.id, new.email, new.raw_user_meta_data ->> 'user_type');
  return new;
end;
$$;
-- trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();



-- Create the calendar_logs table
create table public.calendar_logs (
  log_id serial primary key,
  user_id uuid not null references auth.users on delete cascade,
  log_date date not null,
  title text not null,
  description text
);
-- enable Row Level Security (RLS)
ALTER TABLE public.calendar_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policy to allow users to only see their own logs
CREATE POLICY "Users can view their own calendar logs" ON calendar_logs
    FOR SELECT USING (auth.uid() = user_id);

-- Create RLS policy to allow users to insert their own logs
CREATE POLICY "Users can insert their own calendar logs" ON calendar_logs
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create RLS policy to allow users to update their own logs
CREATE POLICY "Users can update their own calendar logs" ON calendar_logs
    FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policy to allow users to delete their own logs
CREATE POLICY "Users can delete their own calendar logs" ON calendar_logs
    FOR DELETE USING (auth.uid() = user_id);


-- =====================================================
-- Checklist configuration storage per user
-- =====================================================

-- Stores the user's checklist configuration as JSON {path_str: true/false}
CREATE TABLE IF NOT EXISTS checklist_configs (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT checklist_configs_user_unique UNIQUE (user_id)
);

-- Enable RLS
ALTER TABLE checklist_configs ENABLE ROW LEVEL SECURITY;

-- Policies: users can CRUD only their row
CREATE POLICY "Users can view their own checklist config" ON checklist_configs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own checklist config" ON checklist_configs
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own checklist config" ON checklist_configs
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own checklist config" ON checklist_configs
    FOR DELETE USING (auth.uid() = user_id);

-- Create policy for Experts to select all rows in `checklist_configs` table
CREATE POLICY "Allow experts to select all rows"
ON checklist_configs
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM public.profiles u
    WHERE u.id = auth.uid()
      AND u.user_type = 'Expert'
  )
)
