import { supabase } from '@/lib/supabaseClient'
import { VideoSubmission, VideoSubmissionInput, AIEvaluationResult } from '@/types/course'

export async function createVideoSubmission(
  submission: VideoSubmissionInput
): Promise<VideoSubmission> {
  const { data, error } = await supabase
    .from('video_submissions')
    .insert(submission)
    .select('id, video_id, user_id, understanding_text, application_text, created_at, understanding_score, missing_concepts, shallow_learning_detected, follow_up_question, evaluation_created_at')
    .single()

  if (error) {
    console.error('Error creating submission:', error)
    throw error
  }

  return data
}

export async function updateVideoSubmission(
  id: string,
  submission: Partial<Pick<VideoSubmissionInput, 'understanding_text' | 'application_text'>>
): Promise<VideoSubmission> {
  const { data, error } = await supabase
    .from('video_submissions')
    .update(submission)
    .eq('id', id)
    .select('id, video_id, user_id, understanding_text, application_text, created_at, understanding_score, missing_concepts, shallow_learning_detected, follow_up_question, evaluation_created_at')
    .single()

  if (error) {
    console.error('Error updating submission:', error)
    throw error
  }

  return data
}

export async function getVideoSubmission(
  videoId: string,
  userId: string
): Promise<VideoSubmission | null> {
  const { data, error } = await supabase
    .from('video_submissions')
    .select('id, video_id, user_id, understanding_text, application_text, created_at, understanding_score, missing_concepts, shallow_learning_detected, follow_up_question, evaluation_created_at')
    .eq('video_id', videoId)
    .eq('user_id', userId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned
      return null
    }
    console.error('Error fetching submission:', error)
    return null
  }

  return data
}

export async function upsertVideoSubmission(
  submission: VideoSubmissionInput
): Promise<VideoSubmission> {
  // Try to get existing submission
  const existing = await getVideoSubmission(submission.video_id, submission.user_id)
  
  if (existing) {
    // Update existing submission
    return updateVideoSubmission(existing.id, {
      understanding_text: submission.understanding_text,
      application_text: submission.application_text
    })
  } else {
    // Create new submission
    return createVideoSubmission(submission)
  }
}

export async function updateSubmissionEvaluation(
  submissionId: string,
  evaluation: AIEvaluationResult
): Promise<VideoSubmission> {
  // Validate evaluation data
  const validatedEvaluation = {
    understanding_score: Math.max(0, Math.min(100, evaluation.understanding_score || 0)),
    missing_concepts: Array.isArray(evaluation.missing_concepts) 
      ? evaluation.missing_concepts.filter(c => typeof c === 'string').slice(0, 10)
      : [],
    shallow_learning_detected: Boolean(evaluation.shallow_learning_detected),
    follow_up_question: String(evaluation.follow_up_question || '').slice(0, 500),
    evaluation_created_at: new Date().toISOString()
  }

  const { data, error } = await supabase
    .from('video_submissions')
    .update(validatedEvaluation)
    .eq('id', submissionId)
    .select('id, video_id, user_id, understanding_text, application_text, created_at, understanding_score, missing_concepts, shallow_learning_detected, follow_up_question, evaluation_created_at')
    .single()

  if (error) {
    console.error('Error updating evaluation:', error)
    throw error
  }

  if (!data) {
    throw new Error('No data returned from update')
  }

  return data
}

