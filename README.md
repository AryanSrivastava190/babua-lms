# CTOLMS

Learning Management System with instructor-led courses and video functionality.

## Features

- Instructor-led courses with instructor names
- Ordered video playlists
- Embedded video player (YouTube and direct video URLs)
- Dark theme consistency
- No video downloads (streaming only)
- Supabase integration for data persistence
- **Video completion tracking**: Students must submit reflections after each video
- **Navigation blocking**: Students cannot proceed to next video until submission is complete
- **Submission requirements** (mandatory):
  - What they understood (minimum 80 characters)
  - How they would apply it (minimum 80 characters)
  - Navigation is blocked until valid submission is completed
- **AI Understanding Evaluator**:
  - Automatically evaluates submissions after save
  - Returns understanding score (0-100), missing concepts, shallow learning detection, and follow-up questions
  - Uses OpenAI GPT-4 (falls back to mock responses if API key unavailable)
  - Strict, practical, no-nonsense feedback style
- **Framer Motion animations** for smooth transitions

## Prerequisites

- Node.js 18+ installed
- A Supabase account (sign up at [supabase.com](https://supabase.com))

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI API Key (optional - will use mock responses if not provided)
OPENAI_API_KEY=your_openai_api_key
```

**Supabase Setup:**
1. Create a new project at [supabase.com](https://app.supabase.com)
2. Go to your project settings → API
3. Copy your project URL and anon/public key

**OpenAI Setup (Optional):**
- Get an API key from [OpenAI](https://platform.openai.com/api-keys)
- If not provided, the system will use realistic mock evaluations clearly marked as such

### 3. Set Up Database Schema

Run the SQL migration files in your Supabase SQL Editor:

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run migrations in order:
   - Copy and paste the contents of `supabase/migrations/001_initial_schema.sql` and run it
   - Copy and paste the contents of `supabase/migrations/002_video_submissions.sql` and run it
   - Copy and paste the contents of `supabase/migrations/003_update_submission_fields.sql` and run it
   - Copy and paste the contents of `supabase/migrations/004_ai_evaluation.sql` and run it

This will create:
- `courses` table with fields: id, title, description, instructor_name, difficulty_level
- `videos` table with fields: id, course_id, title, video_url, order_index, concepts_covered
- `video_submissions` table for storing student reflections
- Row Level Security (RLS) policies for data access

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

### Courses Table
- `id` (UUID, Primary Key)
- `title` (TEXT, Required)
- `description` (TEXT)
- `instructor_name` (TEXT, Required)
- `difficulty_level` (TEXT, Required)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Videos Table
- `id` (UUID, Primary Key)
- `course_id` (UUID, Foreign Key → courses.id)
- `title` (TEXT, Required)
- `video_url` (TEXT, Required)
- `order_index` (INTEGER, Required)
- `concepts_covered` (TEXT[], Array of strings)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Video Submissions Table
- `id` (UUID, Primary Key)
- `video_id` (UUID, Foreign Key → videos.id)
- `user_id` (TEXT, Required)
- `understanding_text` (TEXT, Required, Minimum 80 characters - enforced in application)
- `application_text` (TEXT, Required, Minimum 80 characters - enforced in application)
- `created_at` (TIMESTAMP)
- `understanding_score` (INTEGER, 0-100) - AI evaluation score
- `missing_concepts` (TEXT[]) - Concepts not addressed in submission
- `shallow_learning_detected` (BOOLEAN) - Indicates surface-level understanding
- `follow_up_question` (TEXT) - Probing question from AI evaluator
- `evaluation_created_at` (TIMESTAMP) - When evaluation was generated
- Unique constraint on (video_id, user_id)

**Note**: The minimum length requirement (80 characters) is enforced in the application layer with real-time validation feedback. Students cannot proceed to the next video until they submit valid reflections for the current video.

**AI Evaluation**: After submission, an AI evaluator analyzes the response and provides:
- Understanding score (0-100)
- Missing concepts that weren't addressed
- Shallow learning detection
- Follow-up questions to probe deeper understanding

The evaluator uses a strict, practical, no-nonsense tone and does NOT provide solutions or explanations - only assessment and probing questions.

## Routes

- `/` - Home page
- `/course` - Course listing page
- `/course/[id]` - Individual course page with video player
- `/course/[courseId]/video/[videoId]` - Focused video learning experience with submission requirement

## Security

- Row Level Security (RLS) is enabled on all tables
- Public read access for courses and videos
- Only authenticated users (instructors) can create, update, or delete content
- Video downloads are disabled via `controlsList="nodownload"` and context menu prevention

