import { supabase } from '@/lib/supabaseClient'
import { Course, Video, CourseWithVideos } from '@/types/course'

export async function getAllCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('title')

  if (error) {
    console.error('Error fetching courses:', error)
    throw error
  }

  return data || []
}

export async function getCourseById(id: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching course:', error)
    return null
  }

  return data
}

export async function getCourseWithVideos(id: string): Promise<CourseWithVideos | null> {
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      videos (*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching course with videos:', error)
    return null
  }

  if (!data) return null

  // Sort videos by order_index
  const sortedVideos = (data.videos || []).sort((a: Video, b: Video) => 
    a.order_index - b.order_index
  )

  return {
    ...data,
    videos: sortedVideos
  }
}

export async function getVideosByCourseId(courseId: string): Promise<Video[]> {
  const { data, error } = await supabase
    .from('videos')
    .select('*')
    .eq('course_id', courseId)
    .order('order_index')

  if (error) {
    console.error('Error fetching videos:', error)
    throw error
  }

  return data || []
}

export async function getFirstVideoId(courseId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('videos')
    .select('id')
    .eq('course_id', courseId)
    .order('order_index')
    .limit(1)
    .single()

  if (error || !data) {
    return null
  }

  return data.id
}

