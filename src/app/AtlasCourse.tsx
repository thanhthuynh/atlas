import { createContext, useContext, useState, type ReactNode } from 'react'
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
  return <CourseContext.Provider value={{ course, setCourse }}>{children}</CourseContext.Provider>
}

export function useCourse(): CourseState {
  return useContext(CourseContext)
}
