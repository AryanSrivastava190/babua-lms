-- Add AI evaluation fields to video_submissions table
ALTER TABLE video_submissions 
ADD COLUMN IF NOT EXISTS understanding_score INTEGER,
ADD COLUMN IF NOT EXISTS missing_concepts TEXT[],
ADD COLUMN IF NOT EXISTS shallow_learning_detected BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS follow_up_question TEXT,
ADD COLUMN IF NOT EXISTS evaluation_created_at TIMESTAMP WITH TIME ZONE;

-- Create index on understanding_score for analytics
CREATE INDEX IF NOT EXISTS idx_video_submissions_understanding_score ON video_submissions(understanding_score);

-- Create index on shallow_learning_detected for filtering
CREATE INDEX IF NOT EXISTS idx_video_submissions_shallow_learning ON video_submissions(shallow_learning_detected);










