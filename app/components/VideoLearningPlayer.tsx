'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Video, Course, VideoSubmission } from '@/types/course'
import { getVideosByCourseId } from '@/lib/db/courses'
import { getVideoSubmission } from '@/lib/db/submissions'
import VideoSubmissionForm from './VideoSubmissionForm'
import EvaluationResults from './EvaluationResults'

interface VideoLearningPlayerProps {
  course: Course
  currentVideoId: string
}

// Generate or get student ID from localStorage
const getStudentId = (): string => {
  if (typeof window === 'undefined') return 'anonymous'
  
  const stored = localStorage.getItem('ctolms_student_id')
  if (stored) return stored
  
  const newId = `student_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  localStorage.setItem('ctolms_student_id', newId)
  return newId
}

export default function VideoLearningPlayer({ course, currentVideoId }: VideoLearningPlayerProps) {
  const router = useRouter()
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null)
  const [submittedVideos, setSubmittedVideos] = useState<Set<string>>(new Set())
  const [showSubmissionForm, setShowSubmissionForm] = useState(false)
  const [videoEnded, setVideoEnded] = useState(false)
  const [userId] = useState(() => getStudentId())
  const [currentSubmission, setCurrentSubmission] = useState<VideoSubmission | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const youtubeIframeRef = useRef<HTMLIFrameElement>(null)
  const youtubePlayerRef = useRef<any>(null)

  useEffect(() => {
    async function fetchVideos() {
      try {
        const fetchedVideos = await getVideosByCourseId(course.id)
        setVideos(fetchedVideos)
        
        // Find and set current video
        const video = fetchedVideos.find(v => v.id === currentVideoId)
        if (video) {
          setCurrentVideo(video)
        } else if (fetchedVideos.length > 0) {
          // If video not found, redirect to first video
          router.replace(`/course/${course.id}/video/${fetchedVideos[0].id}`)
        }
      } catch (error) {
        console.error('Error fetching videos:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchVideos()
  }, [course.id, currentVideoId, router])

  // Check submission status for all videos
  useEffect(() => {
    async function checkSubmissions() {
      if (videos.length === 0) return
      
      const submitted = new Set<string>()
      for (const video of videos) {
        try {
          const submission = await getVideoSubmission(video.id, userId)
          if (submission) {
            submitted.add(video.id)
          }
        } catch (error) {
          console.error(`Error checking submission for video ${video.id}:`, error)
        }
      }
      setSubmittedVideos(submitted)
    }
    checkSubmissions()
  }, [videos, userId])

  // Update current video when currentVideoId changes
  useEffect(() => {
    if (videos.length > 0) {
      const video = videos.find(v => v.id === currentVideoId)
      if (video) {
        setCurrentVideo(video)
        setVideoEnded(false)
        setShowSubmissionForm(false)
        
        // Fetch submission for current video
        async function fetchSubmission() {
          try {
            const submission = await getVideoSubmission(currentVideoId, userId)
            setCurrentSubmission(submission)
          } catch (error) {
            console.error('Error fetching submission:', error)
            setCurrentSubmission(null)
          }
        }
        fetchSubmission()
      }
    }
  }, [currentVideoId, videos, userId])

  // Load YouTube IFrame API and handle video end
  useEffect(() => {
    if (!currentVideo) return
    
    const isYouTube = currentVideo.video_url.includes('youtube.com/embed') || 
                     currentVideo.video_url.includes('youtube.com/watch') ||
                     currentVideo.video_url.includes('youtu.be')

    if (isYouTube) {
      // Load YouTube IFrame API
      const loadYouTubeAPI = () => {
        if (window.YT && window.YT.Player) {
          initializeYouTubePlayer()
          return
        }

        if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
          const tag = document.createElement('script')
          tag.src = 'https://www.youtube.com/iframe_api'
          const firstScriptTag = document.getElementsByTagName('script')[0]
          firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)
        }

        // Set up callback for when API is ready
        window.onYouTubeIframeAPIReady = () => {
          initializeYouTubePlayer()
        }

        // Also check periodically in case callback doesn't fire
        const checkYT = setInterval(() => {
          if (window.YT && window.YT.Player) {
            clearInterval(checkYT)
            if (!youtubePlayerRef.current) {
              initializeYouTubePlayer()
            }
          }
        }, 100)

        return () => {
          clearInterval(checkYT)
          if (youtubePlayerRef.current) {
            try {
              youtubePlayerRef.current.destroy()
            } catch (e) {
              // Ignore destroy errors
            }
            youtubePlayerRef.current = null
          }
        }
      }

      const cleanup = loadYouTubeAPI()
      return cleanup
    } else {
      // Handle HTML5 video end
      const video = videoRef.current
      if (video) {
        const handleEnded = () => {
          if (!submittedVideos.has(currentVideoId)) {
            setVideoEnded(true)
            setShowSubmissionForm(true)
          }
        }
        video.addEventListener('ended', handleEnded)
        return () => video.removeEventListener('ended', handleEnded)
      }
    }
  }, [currentVideo, currentVideoId, submittedVideos])

  const initializeYouTubePlayer = () => {
    if (!currentVideo || !youtubeIframeRef.current || youtubePlayerRef.current) return

    const videoId = extractYouTubeId(currentVideo.video_url)
    if (!videoId) return

    try {
      youtubePlayerRef.current = new window.YT.Player(youtubeIframeRef.current, {
        videoId: videoId,
        events: {
          onStateChange: (event: any) => {
            // YT.PlayerState.ENDED = 0
            if (event.data === window.YT.PlayerState.ENDED) {
              if (!submittedVideos.has(currentVideoId)) {
                setVideoEnded(true)
                setShowSubmissionForm(true)
              }
            }
          }
        }
      })
    } catch (error) {
      console.error('Error initializing YouTube player:', error)
    }
  }

  const extractYouTubeId = (url: string): string | null => {
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
    const match = url.match(regex)
    return match ? match[1] : null
  }

  const handleVideoSelect = (videoId: string) => {
    // Check if video has been submitted or if it's the current video
    if (videoId === currentVideoId) return
    
    // Allow navigation to already submitted videos or previous videos
    const targetIndex = videos.findIndex(v => v.id === videoId)
    const currentIndex = videos.findIndex(v => v.id === currentVideoId)
    
    // Check if current video is submitted before allowing navigation forward
    const isCurrentVideoSubmitted = submittedVideos.has(currentVideoId)
    
    if (targetIndex < currentIndex || submittedVideos.has(videoId)) {
      router.push(`/course/${course.id}/video/${videoId}`)
    } else if (!isCurrentVideoSubmitted) {
      // Block navigation to unsubmitted future videos if current video is not submitted
      alert('⚠️ You must complete and submit your reflection for the current video before proceeding to the next video.\n\nPlease watch the video to completion and fill out the mandatory reflection form.')
    } else {
      // Current video is submitted but target is not - should not happen, but block anyway
      alert('⚠️ Please complete the reflection for each video in order. You cannot skip ahead.')
    }
  }

  const handleSubmissionComplete = async () => {
    setSubmittedVideos(prev => {
      const newSet = new Set<string>()
      prev.forEach(v => newSet.add(v))
      newSet.add(currentVideoId)
      return newSet
    })
    setShowSubmissionForm(false)
    setVideoEnded(false)
    
    // Refresh submission immediately
    try {
      const submission = await getVideoSubmission(currentVideoId, userId)
      setCurrentSubmission(submission)
    } catch (error) {
      console.error('Error fetching updated submission:', error)
    }

    // Poll for evaluation results (evaluation happens async)
    // Check every 2 seconds for up to 30 seconds
    let attempts = 0
    const maxAttempts = 15
    const pollInterval = setInterval(async () => {
      attempts++
      try {
        const submission = await getVideoSubmission(currentVideoId, userId)
        if (submission && (submission.understanding_score !== null || submission.follow_up_question)) {
          setCurrentSubmission(submission)
          clearInterval(pollInterval)
        } else if (attempts >= maxAttempts) {
          clearInterval(pollInterval)
        }
      } catch (error) {
        console.error('Error polling for evaluation:', error)
        if (attempts >= maxAttempts) {
          clearInterval(pollInterval)
        }
      }
    }, 2000)
  }

  // Convert video_url to embed URL if it's a YouTube URL
  const getEmbedUrl = (url: string): string => {
    if (url.includes('embed')) return url
    
    const youtubeWatchRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/
    const match = url.match(youtubeWatchRegex)
    if (match) {
      return `https://www.youtube.com/embed/${match[1]}?controls=1&modestbranding=1&rel=0&enablejsapi=1`
    }
    
    return url
  }

  const isYouTubeEmbed = currentVideo?.video_url.includes('youtube.com/embed') || 
                         currentVideo?.video_url.includes('youtube.com/watch') ||
                         currentVideo?.video_url.includes('youtu.be')

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        color: '#888'
      }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          Loading...
        </motion.div>
      </div>
    )
  }

  if (!currentVideo || videos.length === 0) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        color: '#888'
      }}>
        No videos available
      </div>
    )
  }

  const currentIndex = videos.findIndex(v => v.id === currentVideoId)
  const isCurrentVideoSubmitted = submittedVideos.has(currentVideoId)
  const canNavigateNext = currentIndex < videos.length - 1 && 
                          (isCurrentVideoSubmitted || submittedVideos.has(videos[currentIndex + 1]?.id))

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      backgroundColor: '#0a0a0a',
      overflow: 'hidden'
    }}>
      {/* Submission Form Modal */}
      {showSubmissionForm && (
        <VideoSubmissionForm
          videoId={currentVideoId}
          userId={userId}
          onSubmissionComplete={handleSubmissionComplete}
        />
      )}

      {/* Left Sidebar - Playlist */}
      <motion.div
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{
          width: '320px',
          backgroundColor: '#111111',
          borderRight: '1px solid #1a1a1a',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Course Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #1a1a1a',
          backgroundColor: '#0f0f0f'
        }}>
          <motion.h2
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              fontSize: '1.1rem',
              fontWeight: '600',
              color: '#e0e0e0',
              marginBottom: '0.5rem',
              lineHeight: '1.4'
            }}
          >
            {course.title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              fontSize: '0.85rem',
              color: '#666',
              margin: 0
            }}
          >
            {videos.length} {videos.length === 1 ? 'video' : 'videos'}
          </motion.p>
        </div>

        {/* Video Playlist */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0.5rem'
        }}>
          <AnimatePresence>
            {videos.map((video, index) => {
              const isActive = video.id === currentVideoId
              const isSubmitted = submittedVideos.has(video.id)
              const isLocked = index > currentIndex && !isSubmitted && !isCurrentVideoSubmitted
              
              return (
                <motion.button
                  key={video.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ 
                    delay: index * 0.05,
                    duration: 0.3
                  }}
                  onClick={() => !isLocked && handleVideoSelect(video.id)}
                  whileHover={!isLocked ? { x: 4 } : {}}
                  whileTap={!isLocked ? { scale: 0.98 } : {}}
                  disabled={isLocked}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    marginBottom: '0.5rem',
                    backgroundColor: isActive ? '#1a1a1a' : 'transparent',
                    border: isActive ? '1px solid #4a9eff' : isLocked ? '1px solid #1a1a1a' : '1px solid transparent',
                    borderRadius: '8px',
                    textAlign: 'left',
                    cursor: isLocked ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                    opacity: isLocked ? 0.5 : 1
                  }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeVideo"
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: '3px',
                        backgroundColor: '#4a9eff',
                        borderRadius: '0 2px 2px 0'
                      }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem'
                  }}>
                    <div style={{
                      minWidth: '2rem',
                      height: '2rem',
                      borderRadius: '6px',
                      backgroundColor: isActive ? '#4a9eff' : isSubmitted ? '#2a5a2a' : '#1a1a1a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isActive ? '#fff' : isSubmitted ? '#4aff4a' : '#666',
                      fontWeight: '600',
                      fontSize: '0.85rem',
                      position: 'relative'
                    }}>
                      {isSubmitted ? '✓' : index + 1}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: '0.9rem',
                        fontWeight: isActive ? '600' : '400',
                        color: isActive ? '#4a9eff' : isLocked ? '#666' : '#e0e0e0',
                        marginBottom: '0.25rem',
                        lineHeight: '1.4'
                      }}>
                        {video.title}
                        {isLocked && ' 🔒'}
                      </div>
                      {video.concepts_covered && video.concepts_covered.length > 0 && (
                        <div style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '0.25rem',
                          marginTop: '0.25rem'
                        }}>
                          {video.concepts_covered.slice(0, 2).map((concept, idx) => (
                            <span
                              key={idx}
                              style={{
                                fontSize: '0.7rem',
                                padding: '0.15rem 0.5rem',
                                backgroundColor: '#1a1a1a',
                                borderRadius: '4px',
                                color: '#888'
                              }}
                            >
                              {concept}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            padding: '1rem 2rem',
            borderBottom: '1px solid #1a1a1a',
            backgroundColor: '#0f0f0f'
          }}
        >
          <motion.button
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push(`/course/${course.id}`)}
            style={{
              background: 'none',
              border: 'none',
              color: '#888',
              cursor: 'pointer',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0'
            }}
          >
            ← Back to Course
          </motion.button>
        </motion.div>

        {/* Video Player */}
        <motion.div
          key={currentVideoId}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '2rem',
            overflow: 'auto'
          }}
        >
          {/* Video Container */}
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '1200px',
            margin: '0 auto',
            paddingBottom: '56.25%', // 16:9 aspect ratio
            backgroundColor: '#000',
            borderRadius: '12px',
            overflow: 'hidden',
            marginBottom: '2rem',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
          }}>
            {isYouTubeEmbed ? (
              <iframe
                ref={youtubeIframeRef}
                src={getEmbedUrl(currentVideo.video_url)}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none'
                }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={currentVideo.title}
              />
            ) : (
              <video
                ref={videoRef}
                src={currentVideo.video_url}
                controls
                controlsList="nodownload"
                disablePictureInPicture
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none'
                }}
                onContextMenu={(e) => e.preventDefault()}
              >
                Your browser does not support the video tag.
              </video>
            )}
          </div>

          {/* Video Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            style={{
              maxWidth: '1200px',
              margin: '0 auto',
              width: '100%'
            }}
          >
            <h1 style={{
              fontSize: '1.75rem',
              fontWeight: '600',
              color: '#e0e0e0',
              marginBottom: '1rem',
              lineHeight: '1.3'
            }}>
              {currentVideo.title}
            </h1>

            {currentVideo.concepts_covered && currentVideo.concepts_covered.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  marginBottom: '1.5rem'
                }}
              >
                {currentVideo.concepts_covered.map((concept, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + idx * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#1a1a1a',
                      border: '1px solid #2a2a2a',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      color: '#4a9eff',
                      fontWeight: '500'
                    }}
                  >
                    {concept}
                  </motion.span>
                ))}
              </motion.div>
            )}

            {/* Evaluation Results */}
            {currentSubmission && (
              <EvaluationResults submission={currentSubmission} />
            )}

            {/* Navigation Buttons */}
            <div style={{
              display: 'flex',
              gap: '1rem',
              marginTop: '2rem'
            }}>
              {currentIndex > 0 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleVideoSelect(videos[currentIndex - 1].id)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#1a1a1a',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    color: '#e0e0e0',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  ← Previous
                </motion.button>
              )}
              {currentIndex < videos.length - 1 && (
                <motion.button
                  whileHover={{ scale: canNavigateNext ? 1.05 : 1 }}
                  whileTap={{ scale: canNavigateNext ? 0.95 : 1 }}
                  onClick={() => {
                    if (canNavigateNext) {
                      handleVideoSelect(videos[currentIndex + 1].id)
                    } else {
                      alert('⚠️ You must complete and submit your reflection for this video before proceeding.\n\nPlease watch the video to completion and fill out the mandatory reflection form (minimum 80 characters per field).')
                    }
                  }}
                  disabled={!canNavigateNext}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: canNavigateNext ? '#4a9eff' : '#2a2a2a',
                    border: canNavigateNext ? 'none' : '1px solid #444',
                    borderRadius: '8px',
                    color: canNavigateNext ? '#fff' : '#666',
                    cursor: canNavigateNext ? 'pointer' : 'not-allowed',
                    fontSize: '0.9rem',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    opacity: canNavigateNext ? 1 : 0.6,
                    position: 'relative'
                  }}
                  title={!canNavigateNext ? 'Complete the mandatory reflection to unlock the next video' : ''}
                >
                  {!canNavigateNext && <span style={{ marginRight: '0.25rem' }}>🔒</span>}
                  Next →
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

// Extend Window interface for YouTube API
declare global {
  interface Window {
    YT: any
    onYouTubeIframeAPIReady: () => void
  }
}
