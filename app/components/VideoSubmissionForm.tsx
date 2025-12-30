'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { VideoSubmissionInput } from '@/types/course'
import { upsertVideoSubmission, updateSubmissionEvaluation } from '@/lib/db/submissions'

interface VideoSubmissionFormProps {
  videoId: string
  userId: string
  onSubmissionComplete: () => void
}

const MIN_LENGTH = 80 // Minimum characters required

export default function VideoSubmissionForm({
  videoId,
  userId,
  onSubmissionComplete
}: VideoSubmissionFormProps) {
  const [whatUnderstood, setWhatUnderstood] = useState('')
  const [howWouldApply, setHowWouldApply] = useState('')
  const [errors, setErrors] = useState<{ whatUnderstood?: string; howWouldApply?: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const validate = (showErrors = true): boolean => {
    const newErrors: { whatUnderstood?: string; howWouldApply?: string } = {}

    if (whatUnderstood.trim().length < MIN_LENGTH) {
      newErrors.whatUnderstood = `Required: At least ${MIN_LENGTH} characters. You have ${whatUnderstood.trim().length} characters.`
    }

    if (howWouldApply.trim().length < MIN_LENGTH) {
      newErrors.howWouldApply = `Required: At least ${MIN_LENGTH} characters. You have ${howWouldApply.trim().length} characters.`
    }

    if (showErrors) {
      setErrors(newErrors)
    }
    return Object.keys(newErrors).length === 0
  }

  // Real-time validation - recalculated on every render based on current values
  const isFormValid = whatUnderstood.trim().length >= MIN_LENGTH && howWouldApply.trim().length >= MIN_LENGTH

  // Define evaluation function before use
  const evaluateSubmission = async (submissionId: string, understandingText: string, applicationText: string) => {
    try {
      // Add timeout to prevent hanging
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

      const response = await fetch('/api/evaluate-submission', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          understanding_text: understandingText,
          application_text: applicationText,
          video_id: videoId
        }),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Evaluation failed')
      }

      const evaluation = await response.json()
      
      // Validate evaluation structure
      if (!evaluation || typeof evaluation.understanding_score !== 'number') {
        throw new Error('Invalid evaluation response')
      }
      
      // Save evaluation to database
      await updateSubmissionEvaluation(submissionId, evaluation)
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('Evaluation timeout after 30 seconds')
      } else {
        console.error('Error in evaluation:', error)
      }
      // Don't throw - evaluation failure shouldn't block submission
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)

    if (!validate()) {
      return
    }

    setIsSubmitting(true)

    try {
      const submission: VideoSubmissionInput = {
        video_id: videoId,
        user_id: userId,
        understanding_text: whatUnderstood.trim(),
        application_text: howWouldApply.trim()
      }

      // Save submission first
      const savedSubmission = await upsertVideoSubmission(submission)
      
      // Trigger AI evaluation (fire and forget - don't block UI)
      // Use setTimeout to ensure it doesn't block the completion callback
      setTimeout(() => {
        evaluateSubmission(savedSubmission.id, whatUnderstood.trim(), howWouldApply.trim())
          .catch(error => {
            console.error('Evaluation error (non-blocking):', error)
          })
      }, 100)

      onSubmissionComplete()
    } catch (error) {
      console.error('Error submitting:', error)
      setSubmitError('Failed to submit. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '2rem'
        }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          style={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #2a2a2a',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}
        >
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '600',
            color: '#e0e0e0',
            marginBottom: '0.5rem'
          }}>
            Complete Your Learning Reflection
          </h2>
          <div style={{
            padding: '0.75rem 1rem',
            backgroundColor: '#1a2a1a',
            border: '1px solid #4a9eff',
            borderRadius: '8px',
            marginBottom: '1.5rem'
          }}>
            <p style={{
              color: '#4a9eff',
              fontSize: '0.9rem',
              fontWeight: '500',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span>⚠️</span>
              <span>This reflection is <strong>mandatory</strong>. You must complete it before proceeding to the next video.</span>
            </p>
          </div>
          <p style={{
            color: '#888',
            fontSize: '0.9rem',
            marginBottom: '2rem'
          }}>
            Each field requires at least {MIN_LENGTH} characters. Please provide thoughtful, detailed responses.
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label
                htmlFor="what-understood"
                style={{
                  display: 'block',
                  color: '#e0e0e0',
                  fontSize: '0.95rem',
                  fontWeight: '500',
                  marginBottom: '0.5rem'
                }}
              >
                What did you understand from this video? *
              </label>
              <textarea
                id="what-understood"
                value={whatUnderstood}
                onChange={(e) => {
                  setWhatUnderstood(e.target.value)
                  if (errors.whatUnderstood) {
                    setErrors(prev => ({ ...prev, whatUnderstood: undefined }))
                  }
                }}
                rows={5}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#0f0f0f',
                  border: errors.whatUnderstood ? '1px solid #ff4444' : '1px solid #2a2a2a',
                  borderRadius: '8px',
                  color: '#e0e0e0',
                  fontSize: '0.9rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  minHeight: '120px'
                }}
                placeholder="Share what you learned and understood from this video..."
              />
              <div style={{
                marginTop: '0.5rem'
              }}>
                {errors.whatUnderstood && (
                  <div style={{
                    padding: '0.5rem 0.75rem',
                    backgroundColor: '#2a1a1a',
                    border: '1px solid #ff4444',
                    borderRadius: '6px',
                    marginBottom: '0.5rem'
                  }}>
                    <span style={{ 
                      color: '#ff4444', 
                      fontSize: '0.85rem',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span>❌</span>
                      <span>{errors.whatUnderstood}</span>
                    </span>
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{
                    color: whatUnderstood.length >= MIN_LENGTH ? '#4aff4a' : whatUnderstood.length > 0 ? '#ffaa44' : '#666',
                    fontSize: '0.85rem',
                    fontWeight: whatUnderstood.length >= MIN_LENGTH ? '600' : '400'
                  }}>
                    {whatUnderstood.length >= MIN_LENGTH ? '✓ Valid' : `${MIN_LENGTH - whatUnderstood.length} more characters needed`}
                  </span>
                  <span style={{
                    color: whatUnderstood.length >= MIN_LENGTH ? '#4a9eff' : '#666',
                    fontSize: '0.85rem',
                    fontWeight: '500'
                  }}>
                    {whatUnderstood.length} / {MIN_LENGTH} characters
                  </span>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label
                htmlFor="how-would-apply"
                style={{
                  display: 'block',
                  color: '#e0e0e0',
                  fontSize: '0.95rem',
                  fontWeight: '500',
                  marginBottom: '0.5rem'
                }}
              >
                How would you apply this knowledge? *
              </label>
              <textarea
                id="how-would-apply"
                value={howWouldApply}
                onChange={(e) => {
                  setHowWouldApply(e.target.value)
                  if (errors.howWouldApply) {
                    setErrors(prev => ({ ...prev, howWouldApply: undefined }))
                  }
                }}
                rows={5}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#0f0f0f',
                  border: errors.howWouldApply ? '1px solid #ff4444' : '1px solid #2a2a2a',
                  borderRadius: '8px',
                  color: '#e0e0e0',
                  fontSize: '0.9rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  minHeight: '120px'
                }}
                placeholder="Describe how you would apply what you learned in practice..."
              />
              <div style={{
                marginTop: '0.5rem'
              }}>
                {errors.howWouldApply && (
                  <div style={{
                    padding: '0.5rem 0.75rem',
                    backgroundColor: '#2a1a1a',
                    border: '1px solid #ff4444',
                    borderRadius: '6px',
                    marginBottom: '0.5rem'
                  }}>
                    <span style={{ 
                      color: '#ff4444', 
                      fontSize: '0.85rem',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span>❌</span>
                      <span>{errors.howWouldApply}</span>
                    </span>
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{
                    color: howWouldApply.length >= MIN_LENGTH ? '#4aff4a' : howWouldApply.length > 0 ? '#ffaa44' : '#666',
                    fontSize: '0.85rem',
                    fontWeight: howWouldApply.length >= MIN_LENGTH ? '600' : '400'
                  }}>
                    {howWouldApply.length >= MIN_LENGTH ? '✓ Valid' : `${MIN_LENGTH - howWouldApply.length} more characters needed`}
                  </span>
                  <span style={{
                    color: howWouldApply.length >= MIN_LENGTH ? '#4a9eff' : '#666',
                    fontSize: '0.85rem',
                    fontWeight: '500'
                  }}>
                    {howWouldApply.length} / {MIN_LENGTH} characters
                  </span>
                </div>
              </div>
            </div>

            {submitError && (
              <div style={{
                padding: '0.75rem',
                backgroundColor: '#2a1a1a',
                border: '1px solid #ff4444',
                borderRadius: '8px',
                color: '#ff4444',
                fontSize: '0.9rem',
                marginBottom: '1rem'
              }}>
                {submitError}
              </div>
            )}

            {!isFormValid && (
              <div style={{
                padding: '0.75rem 1rem',
                backgroundColor: '#2a1a1a',
                border: '1px solid #ff4444',
                borderRadius: '8px',
                marginBottom: '1rem',
                textAlign: 'center'
              }}>
                <span style={{
                  color: '#ff4444',
                  fontSize: '0.9rem',
                  fontWeight: '500'
                }}>
                  ⚠️ Please complete all fields with at least {MIN_LENGTH} characters each to continue.
                </span>
              </div>
            )}

            <motion.button
              type="submit"
              disabled={isSubmitting || !isFormValid}
              whileHover={isSubmitting || !isFormValid ? {} : { scale: 1.02 }}
              whileTap={isSubmitting || !isFormValid ? {} : { scale: 0.98 }}
              style={{
                width: '100%',
                padding: '0.875rem 1.5rem',
                backgroundColor: isSubmitting || !isFormValid ? '#2a2a2a' : '#4a9eff',
                color: isSubmitting || !isFormValid ? '#666' : '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.95rem',
                fontWeight: '500',
                cursor: isSubmitting || !isFormValid ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                opacity: isSubmitting || !isFormValid ? 0.6 : 1
              }}
            >
              {isSubmitting ? 'Submitting...' : !isFormValid ? `Complete all fields (${MIN_LENGTH}+ chars each)` : 'Submit & Continue'}
            </motion.button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

