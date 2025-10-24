-- JornadaApp Database Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  foto_url TEXT,
  nivel TEXT NOT NULL DEFAULT 'aluno', -- aluno, lider_caravana, cva_lite, cva_pro, mentor
  caravana_id UUID,
  pontuacao_total INTEGER NOT NULL DEFAULT 0,
  supabase_user_id UUID UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Caravanas table
CREATE TABLE IF NOT EXISTS caravanas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  pontuacao_total INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Groups table
CREATE TABLE IF NOT EXISTS groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL, -- geral, edificacao, duvidas, caravana, privado
  foto_url TEXT,
  caravana_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Group Members table
CREATE TABLE IF NOT EXISTS group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, group_id)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  file_url TEXT,
  file_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content Tracks table
CREATE TABLE IF NOT EXISTS content_tracks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  descricao TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Track Videos table
CREATE TABLE IF NOT EXISTS track_videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  track_id UUID NOT NULL REFERENCES content_tracks(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  ordem INTEGER NOT NULL,
  duracao INTEGER, -- em segundos
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Video Recommendations table
CREATE TABLE IF NOT EXISTS video_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_video_id UUID NOT NULL REFERENCES track_videos(id) ON DELETE CASCADE,
  enviado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'pendente' -- pendente, visto, concluido
);

-- Video Submissions table
CREATE TABLE IF NOT EXISTS video_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  youtube_url TEXT NOT NULL,
  titulo TEXT,
  status TEXT NOT NULL DEFAULT 'aguardando_feedback', -- aguardando_feedback, revisado
  enviado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Video Feedback table
CREATE TABLE IF NOT EXISTS video_feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submission_id UUID NOT NULL REFERENCES video_submissions(id) ON DELETE CASCADE,
  mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  timestamp_segundos INTEGER NOT NULL,
  comentario TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily Checklist table
CREATE TABLE IF NOT EXISTS daily_checklist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  data TIMESTAMP WITH TIME ZONE NOT NULL,
  treino_acordes INTEGER NOT NULL DEFAULT 0,
  treino_ritmo INTEGER NOT NULL DEFAULT 0,
  repertorio INTEGER NOT NULL DEFAULT 0,
  aula_gravada INTEGER NOT NULL DEFAULT 0,
  tocar_igreja INTEGER NOT NULL DEFAULT 0,
  pontos_ganhos INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, data)
);

-- Video Progress table
CREATE TABLE IF NOT EXISTS video_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_video_id UUID NOT NULL REFERENCES track_videos(id) ON DELETE CASCADE,
  concluido INTEGER NOT NULL DEFAULT 0,
  concluido_em TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, track_video_id)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_messages_group_id ON messages(group_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_users_supabase_user_id ON users(supabase_user_id);
CREATE INDEX IF NOT EXISTS idx_users_caravana_id ON users(caravana_id);
CREATE INDEX IF NOT EXISTS idx_video_progress_user_id ON video_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_checklist_user_date ON daily_checklist(user_id, data);

-- Foreign key constraint for caravana_id
ALTER TABLE users ADD CONSTRAINT fk_users_caravana 
  FOREIGN KEY (caravana_id) REFERENCES caravanas(id) ON DELETE SET NULL;

-- Function to add points to user
CREATE OR REPLACE FUNCTION add_user_points(user_id UUID, points INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE users 
  SET pontuacao_total = pontuacao_total + points 
  WHERE id = user_id;
  
  -- Also update caravana points if user belongs to one
  UPDATE caravanas
  SET pontuacao_total = pontuacao_total + points
  WHERE id = (SELECT caravana_id FROM users WHERE id = user_id);
END;
$$ LANGUAGE plpgsql;

-- Function to subtract points from user
CREATE OR REPLACE FUNCTION subtract_user_points(user_id UUID, points INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE users 
  SET pontuacao_total = GREATEST(0, pontuacao_total - points)
  WHERE id = user_id;
  
  -- Also update caravana points if user belongs to one
  UPDATE caravanas
  SET pontuacao_total = GREATEST(0, pontuacao_total - points)
  WHERE id = (SELECT caravana_id FROM users WHERE id = user_id);
END;
$$ LANGUAGE plpgsql;

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE track_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_checklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE caravanas ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can read all users but only update themselves
CREATE POLICY "Users can view all users" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = supabase_user_id);
CREATE POLICY "Anyone can insert users" ON users FOR INSERT WITH CHECK (true);

-- Groups: users can see groups they're members of
CREATE POLICY "Users can view their groups" ON groups FOR SELECT 
  USING (id IN (SELECT group_id FROM group_members WHERE user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid())));

-- Group members
CREATE POLICY "Users can view group members" ON group_members FOR SELECT USING (true);

-- Users can only join public groups (geral, edificacao, duvidas) themselves
CREATE POLICY "Users can join public groups" ON group_members FOR INSERT 
  WITH CHECK (
    user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid())
    AND group_id IN (SELECT id FROM groups WHERE tipo IN ('geral', 'edificacao', 'duvidas'))
  );

-- Messages: users can read messages in groups they're members of
CREATE POLICY "Users can view messages in their groups" ON messages FOR SELECT 
  USING (group_id IN (SELECT group_id FROM group_members WHERE user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid())));

CREATE POLICY "Users can create messages in their groups" ON messages FOR INSERT 
  WITH CHECK (group_id IN (SELECT group_id FROM group_members WHERE user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid())));

-- Content tracks: everyone can read
CREATE POLICY "Users can view content tracks" ON content_tracks FOR SELECT USING (true);

-- Track videos: everyone can read
CREATE POLICY "Users can view track videos" ON track_videos FOR SELECT USING (true);

-- Video recommendations: users can see their own
CREATE POLICY "Users can view own recommendations" ON video_recommendations FOR SELECT 
  USING (user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid()));

-- Video submissions: users can manage their own
CREATE POLICY "Users can view own submissions" ON video_submissions FOR SELECT 
  USING (user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid()));

CREATE POLICY "Users can create submissions" ON video_submissions FOR INSERT 
  WITH CHECK (user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid()));

-- Video feedback: users can see feedback on their submissions
CREATE POLICY "Users can view feedback on own submissions" ON video_feedback FOR SELECT 
  USING (submission_id IN (SELECT id FROM video_submissions WHERE user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid())));

-- Daily checklist: users can manage their own
CREATE POLICY "Users can view own checklist" ON daily_checklist FOR SELECT 
  USING (user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid()));

CREATE POLICY "Users can manage own checklist" ON daily_checklist FOR ALL 
  USING (user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid()));

-- Video progress: users can manage their own
CREATE POLICY "Users can view own progress" ON video_progress FOR SELECT 
  USING (user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid()));

CREATE POLICY "Users can manage own progress" ON video_progress FOR ALL 
  USING (user_id IN (SELECT id FROM users WHERE supabase_user_id = auth.uid()));

-- Caravanas: everyone can read
CREATE POLICY "Users can view caravanas" ON caravanas FOR SELECT USING (true);

-- Enable Realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE messages;

-- Create default groups (run after creating users)
-- These should be run manually or via API after initial setup
-- INSERT INTO groups (nome, tipo) VALUES ('Bate-Papo Geral', 'geral');
-- INSERT INTO groups (nome, tipo) VALUES ('Edificação', 'edificacao');
-- INSERT INTO groups (nome, tipo) VALUES ('Dúvidas', 'duvidas');

-- Storage buckets (configure in Supabase Dashboard)
-- Bucket name: attachments (for chat files, PDFs, images)
-- Make it public or configure appropriate RLS policies
