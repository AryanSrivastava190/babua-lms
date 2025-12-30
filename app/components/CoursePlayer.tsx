'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Course, Video, CourseWithVideos } from '@/types/course'
import { getVideosByCourseId } from '@/lib/db/courses'

interface CoursePlayerProps {
  course: Course
}

export default function CoursePlayer({ course }: CoursePlayerProps) {
  const router = useRouter()
  const [videos, setVideos] = useState<Video[]>([])
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchVideos() {
      try {
        const fetchedVideos = await getVideosByCourseId(course.id)
        setVideos(fetchedVideos)
      } catch (error) {
        console.error('Error fetching videos:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchVideos()
  }, [course.id])

  if (loading) {
    return (
      <div style={{ color: '#888', textAlign: 'center', padding: '2rem' }}>
        Loading videos...
      </div>
    )
  }

  if (videos.length === 0) {
    return (
      <div style={{ color: '#888', textAlign: 'center', padding: '2rem' }}>
        No videos available for this course.
      </div>
    )
  }

  const currentVideo = videos[currentVideoIndex]

  // Convert video_url to embed URL if it's a YouTube URL
  const getEmbedUrl = (url: string): string => {
    // If it's already an embed URL, return as is
    if (url.includes('embed')) return url
    
    // If it's a YouTube watch URL, convert to embed
    const youtubeWatchRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/
    const match = url.match(youtubeWatchRegex)
    if (match) {
      return `https://www.youtube.com/embed/${match[1]}?controls=1&modestbranding=1&rel=0`
    }
    
    // If it's a direct video URL, use HTML5 video player
    return url
  }

  const isYouTubeEmbed = currentVideo.video_url.includes('youtube.com/embed') || 
                         currentVideo.video_url.includes('youtube.com/watch') ||
                         currentVideo.video_url.includes('youtu.be')

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: '1fr 350px',
      gap: '2rem',
      alignItems: 'start'
    }}>
      {/* Main Video Player */}
      <div>
        <div style={{
          position: 'relative',
          width: '100%',
          paddingBottom: '56.25%', // 16:9 aspect ratio
          backgroundColor: '#000',
          borderRadius: '8px',
          overflow: 'hidden',
          marginBottom: '1.5rem'
        }}>
          {isYouTubeEmbed ? (
            <iframe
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
        <div>
          <h2 style={{ 
            marginBottom: '0.5rem',
            fontSize: '1.5rem',
            color: '#e0e0e0'
          }}>
            {currentVideo.title}
          </h2>
          {currentVideo.concepts_covered && currentVideo.concepts_covered.length > 0 && (
            <div style={{ 
              marginTop: '0.5rem',
              marginBottom: '0.5rem'
            }}>
              <p style={{ 
                color: '#888',
                fontSize: '0.9rem',
                marginBottom: '0.25rem'
              }}>
                Concepts covered:
              </p>
              <div style={{ 
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem'
              }}>
                {currentVideo.concepts_covered.map((concept, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '0.25rem 0.75rem',
                      backgroundColor: '#2a2a2a',
                      border: '1px solid #4a9eff',
                      borderRadius: '12px',
                      fontSize: '0.85rem',
                      color: '#4a9eff'
                    }}
                  >
                    {concept}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Video Playlist */}
      <div style={{
        backgroundColor: '#1a1a1a',
        border: '1px solid #2a2a2a',
        borderRadius: '8px',
        padding: '1rem',
        maxHeight: '600px',
        overflowY: 'auto'
      }}>
        <h3 style={{ 
          marginBottom: '1rem',
          fontSize: '1.1rem',
          color: '#e0e0e0',
          borderBottom: '1px solid #2a2a2a',
          paddingBottom: '0.5rem'
        }}>
          Course Videos ({videos.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {videos.map((video, index) => (
            <button
              key={video.id}
              onClick={() => router.push(`/course/${course.id}/video/${video.id}`)}
              style={{
                padding: '1rem',
                backgroundColor: index === currentVideoIndex ? '#2a2a2a' : 'transparent',
                border: index === currentVideoIndex ? '1px solid #4a9eff' : '1px solid #2a2a2a',
                borderRadius: '6px',
                color: index === currentVideoIndex ? '#4a9eff' : '#e0e0e0',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontSize: '0.9rem'
              }}
              onMouseEnter={(e) => {
                if (index !== currentVideoIndex) {
                  e.currentTarget.style.backgroundColor = '#222'
                }
              }}
              onMouseLeave={(e) => {
                if (index !== currentVideoIndex) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                }
              }}
            >
              <div style={{ 
                display: 'flex', 
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <span style={{ 
                  color: index === currentVideoIndex ? '#4a9eff' : '#666',
                  fontWeight: 'bold',
                  minWidth: '2rem'
                }}>
                  {index + 1}.
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontWeight: index === currentVideoIndex ? '600' : '400',
                    marginBottom: '0.25rem'
                  }}>
                    {video.title}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

