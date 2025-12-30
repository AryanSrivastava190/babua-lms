'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Course } from '@/types/course'
import { getAllCourses, getVideosByCourseId } from '@/lib/db/courses'

export default function CourseList() {
  const [courses, setCourses] = useState<Course[]>([])
  const [videoCounts, setVideoCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCourses() {
      try {
        const fetchedCourses = await getAllCourses()
        setCourses(fetchedCourses)
        
        // Fetch video counts for each course
        const counts: Record<string, number> = {}
        for (const course of fetchedCourses) {
          const videos = await getVideosByCourseId(course.id)
          counts[course.id] = videos.length
        }
        setVideoCounts(counts)
      } catch (error) {
        console.error('Error fetching courses:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [])

  if (loading) {
    return (
      <div style={{ color: '#888', textAlign: 'center', padding: '2rem' }}>
        Loading courses...
      </div>
    )
  }

  if (courses.length === 0) {
    return (
      <div style={{ color: '#888', textAlign: 'center', padding: '2rem' }}>
        No courses available.
      </div>
    )
  }

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '1.5rem'
    }}>
      {courses.map((course) => (
        <Link 
          key={course.id} 
          href={`/course/${course.id}`}
          style={{
            display: 'block',
            padding: '1.5rem',
            backgroundColor: '#1a1a1a',
            border: '1px solid #2a2a2a',
            borderRadius: '8px',
            transition: 'all 0.2s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#222'
            e.currentTarget.style.borderColor = '#4a9eff'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#1a1a1a'
            e.currentTarget.style.borderColor = '#2a2a2a'
          }}
        >
          <h2 style={{ 
            marginBottom: '0.5rem',
            color: '#e0e0e0',
            fontSize: '1.3rem'
          }}>
            {course.title}
          </h2>
          <p style={{ 
            color: '#888',
            marginBottom: '0.5rem',
            fontSize: '0.9rem'
          }}>
            Instructor: <span style={{ color: '#4a9eff' }}>{course.instructor_name}</span>
          </p>
          <p style={{ 
            color: '#666',
            marginBottom: '0.5rem',
            fontSize: '0.85rem'
          }}>
            Difficulty: <span style={{ color: '#4a9eff' }}>{course.difficulty_level}</span>
          </p>
          <p style={{ 
            color: '#666',
            fontSize: '0.85rem'
          }}>
            {videoCounts[course.id] || 0} video{(videoCounts[course.id] || 0) !== 1 ? 's' : ''}
          </p>
        </Link>
      ))}
    </div>
  )
}

