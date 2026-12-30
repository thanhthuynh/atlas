import { createContext, use, useState, type ReactNode } from 'react'
import type { Course } from '@/plates/courses'

/**
 * The suggested route a reader has picked on the home chart, if any. The chart
 * lights it, and each plate on it says what comes next.
 */
interface CourseState {
  course: Course | undefined
  setCourse: (course: Course | undefined) => void
}

const CourseContext = createContext<CourseState>({ course: undefined, setCourse: () => {} })

export function CourseProvider({ children }: { children: ReactNode }) {
  const [course, setCourse] = useState<Course>()
  return <CourseContext value={{ course, setCourse }}>{children}</CourseContext>
}

export function useCourse(): CourseState {
  return use(CourseContext)
}
