-- Update video_submissions table to use new field names
-- Rename student_id to user_id
ALTER TABLE video_submissions RENAME COLUMN student_id TO user_id;

-- Rename what_understood to understanding_text
ALTER TABLE video_submissions RENAME COLUMN what_understood TO understanding_text;

-- Rename how_would_apply to application_text
ALTER TABLE video_submissions RENAME COLUMN how_would_apply TO application_text;

-- Update the unique constraint to use user_id
ALTER TABLE video_submissions DROP CONSTRAINT IF EXISTS video_submissions_video_id_student_id_key;
ALTER TABLE video_submissions ADD CONSTRAINT video_submissions_video_id_user_id_key UNIQUE(video_id, user_id);

-- Update index name for user_id
DROP INDEX IF EXISTS idx_video_submissions_student_id;
CREATE INDEX IF NOT EXISTS idx_video_submissions_user_id ON video_submissions(user_id);










