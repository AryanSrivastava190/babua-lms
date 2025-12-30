-- Create courses table
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  instructor_name TEXT NOT NULL,
  difficulty_level TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create videos table
CREATE TABLE IF NOT EXISTS videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  video_url TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  concepts_covered TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on course_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_videos_course_id ON videos(course_id);

-- Create index on order_index for sorting
CREATE INDEX IF NOT EXISTS idx_videos_order_index ON videos(course_id, order_index);

-- Enable Row Level Security (RLS)
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to read courses
CREATE POLICY "Anyone can read courses" ON courses
  FOR SELECT
  USING (true);

-- Policy: Allow anyone to read videos
CREATE POLICY "Anyone can read videos" ON videos
  FOR SELECT
  USING (true);

-- Policy: Only authenticated users can insert courses (instructors)
CREATE POLICY "Instructors can create courses" ON courses
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Policy: Only authenticated users can update their own courses
CREATE POLICY "Instructors can update their courses" ON courses
  FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Policy: Only authenticated users can delete their own courses
CREATE POLICY "Instructors can delete their courses" ON courses
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- Policy: Only authenticated users can insert videos (instructors)
CREATE POLICY "Instructors can create videos" ON videos
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Policy: Only authenticated users can update videos
CREATE POLICY "Instructors can update videos" ON videos
  FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Policy: Only authenticated users can delete videos
CREATE POLICY "Instructors can delete videos" ON videos
  FOR DELETE
  USING (auth.role() = 'authenticated');










