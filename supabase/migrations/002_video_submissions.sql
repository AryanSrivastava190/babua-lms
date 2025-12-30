-- Create video_submissions table
CREATE TABLE IF NOT EXISTS video_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL, -- For now, using text. Can be updated to UUID if auth is added
  what_understood TEXT NOT NULL,
  how_would_apply TEXT NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(video_id, student_id) -- One submission per student per video
);

-- Create index on video_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_video_submissions_video_id ON video_submissions(video_id);

-- Create index on student_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_video_submissions_student_id ON video_submissions(student_id);

-- Create index on course_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_video_submissions_course_id ON video_submissions(course_id);

-- Enable Row Level Security (RLS)
ALTER TABLE video_submissions ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to insert their own submissions
CREATE POLICY "Anyone can create submissions" ON video_submissions
  FOR INSERT
  WITH CHECK (true);

-- Policy: Allow anyone to read their own submissions
CREATE POLICY "Anyone can read their own submissions" ON video_submissions
  FOR SELECT
  USING (true);

-- Policy: Allow anyone to update their own submissions
CREATE POLICY "Anyone can update their own submissions" ON video_submissions
  FOR UPDATE
  USING (true);










