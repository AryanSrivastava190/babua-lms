'use client'

import { motion } from 'framer-motion'
import { VideoSubmission } from '@/types/course'

interface EvaluationResultsProps {
  submission: VideoSubmission
}

export default function EvaluationResults({ submission }: EvaluationResultsProps) {
  // Only show if evaluation exists (score can be 0, so check for null/undefined)
  if (submission.understanding_score === null || submission.understanding_score === undefined) {
    if (!submission.follow_up_question) {
      return null
    }
  }

  const score = submission.understanding_score ?? 0
  const missingConcepts = Array.isArray(submission.missing_concepts) ? submission.missing_concepts : []
  const shallowDetected = submission.shallow_learning_detected ?? false
  const followUpQuestion = String(submission.follow_up_question || '')

  // Score color coding
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#4aff4a'
    if (score >= 60) return '#ffaa44'
    return '#ff4444'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Solid'
    if (score >= 60) return 'Needs Work'
    return 'Insufficient'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{
        marginTop: '2rem',
        padding: '1.5rem',
        backgroundColor: '#1a1a1a',
        border: '1px solid #2a2a2a',
        borderRadius: '12px'
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '1.5rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid #2a2a2a'
      }}>
        <div style={{
          fontSize: '2rem',
          fontWeight: '700',
          color: getScoreColor(score),
          minWidth: '60px',
          textAlign: 'center'
        }}>
          {score}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '1.1rem',
            fontWeight: '600',
            color: '#e0e0e0',
            marginBottom: '0.25rem'
          }}>
            Understanding Score: {getScoreLabel(score)}
          </div>
          <div style={{
            fontSize: '0.85rem',
            color: '#888'
          }}>
            {score < 60 
              ? 'Your understanding is insufficient. Review the material.'
              : score < 80
              ? 'You have gaps in your understanding. Address the missing concepts below.'
              : 'Good understanding, but there\'s always room to go deeper.'}
          </div>
        </div>
      </div>

      {shallowDetected && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            padding: '1rem',
            backgroundColor: '#2a1a1a',
            border: '1px solid #ff4444',
            borderRadius: '8px',
            marginBottom: '1.5rem'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.5rem'
          }}>
            <span style={{ fontSize: '1.2rem' }}>⚠️</span>
            <span style={{
              fontSize: '0.95rem',
              fontWeight: '600',
              color: '#ff4444'
            }}>
              Shallow Learning Detected
            </span>
          </div>
          <p style={{
            fontSize: '0.9rem',
            color: '#e0e0e0',
            margin: 0,
            lineHeight: '1.5'
          }}>
            Your response suggests surface-level understanding. You're memorizing, not comprehending. 
            Go back and actually understand the concepts, not just the words.
          </p>
        </motion.div>
      )}

      {missingConcepts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            marginBottom: '1.5rem'
          }}
        >
          <div style={{
            fontSize: '0.95rem',
            fontWeight: '600',
            color: '#e0e0e0',
            marginBottom: '0.75rem'
          }}>
            Missing Concepts:
          </div>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem'
          }}>
            {missingConcepts.map((concept, idx) => (
              <span
                key={idx}
                style={{
                  padding: '0.5rem 0.75rem',
                  backgroundColor: '#2a1a1a',
                  border: '1px solid #ff4444',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  color: '#ff4444'
                }}
              >
                {concept}
              </span>
            ))}
          </div>
          <p style={{
            fontSize: '0.85rem',
            color: '#888',
            margin: 0,
            marginTop: '0.75rem'
          }}>
            These concepts weren't addressed in your response. Review the video and understand them properly.
          </p>
        </motion.div>
      )}

      {followUpQuestion && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          style={{
            padding: '1rem',
            backgroundColor: '#1a2a2a',
            border: '1px solid #4a9eff',
            borderRadius: '8px'
          }}
        >
          <div style={{
            fontSize: '0.95rem',
            fontWeight: '600',
            color: '#4a9eff',
            marginBottom: '0.75rem'
          }}>
            Follow-Up Question:
          </div>
          <p style={{
            fontSize: '0.9rem',
            color: '#e0e0e0',
            margin: 0,
            lineHeight: '1.6',
            fontStyle: 'italic'
          }}>
            {followUpQuestion}
          </p>
        </motion.div>
      )}
    </motion.div>
  )
}

