export interface Video {
  id: string
  course_id: string
  title: string
  video_url: string
  order_index: number
  concepts_covered: string[]
}

export interface Course {
  id: string
  title: string
  description: string
  instructor_name: string
  difficulty_level: string
}

export interface CourseWithVideos extends Course {
  videos: Video[]
}

export interface VideoSubmission {
  id: string
  video_id: string
  user_id: string
  understanding_text: string
  application_text: string
  created_at: string
  understanding_score?: number | null
  missing_concepts?: string[] | null
  shallow_learning_detected?: boolean | null
  follow_up_question?: string | null
  evaluation_created_at?: string | null
}

export interface AIEvaluationResult {
  understanding_score: number
  missing_concepts: string[]
  shallow_learning_detected: boolean
  follow_up_question: string
}

export interface VideoSubmissionInput {
  video_id: string
  user_id: string
  understanding_text: string
  application_text: string
}

