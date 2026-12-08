import { CRASH_COURSE_ID, crashUnits } from '../content/crash/course.ts'
import { course as findingTheUnknown } from '../content/course.ts'
import type { CourseRegistration, RegisteredCourse } from './schema.ts'
import { algebraCourse, algebraLessons } from './understanding-algebra/catalogue.ts'
import { advancedFactorisationLesson } from './understanding-algebra/lesson06.ts'
import { hiddenStructureLesson } from './understanding-algebra/lesson01.ts'
import { negativeNumbersLesson } from './understanding-algebra/lesson05.ts'
import { seeingAlgebraLesson } from './understanding-algebra/lesson03.ts'
import { synthesisLesson } from './understanding-algebra/lesson07.ts'
import { thinkingBackwardsLesson } from './understanding-algebra/lesson02.ts'
import { understandingQuadraticsLesson } from './understanding-algebra/lesson04.ts'

export const findingTheUnknownCourse: RegisteredCourse = {
  id: findingTheUnknown.id,
  title: findingTheUnknown.title,
  subtitle: findingTheUnknown.subtitle,
  description: 'Two numbers are determined by a sum and a product. The course develops that fact through to quadratic factorisation.',
  homeRoute: '/course/nature/known-unknown',
}

export const courseRegistry: CourseRegistration[] = [
  {
    course: findingTheUnknownCourse,
    lessons: findingTheUnknown.chapters.map((chapter) => ({
      id: chapter.id,
      courseId: findingTheUnknown.id,
      version: 1,
      sequence: chapter.number,
      title: chapter.title,
      subtitle: chapter.summary,
      description: chapter.summary,
      estimatedMinutes: 40,
      available: true,
      objectives: [],
      prerequisites: [],
      competencies: chapter.concepts,
    })),
    implemented: {},
  },
  {
    course: algebraCourse,
    lessons: algebraLessons,
    implemented: {
      [hiddenStructureLesson.meta.id]: hiddenStructureLesson,
      [thinkingBackwardsLesson.meta.id]: thinkingBackwardsLesson,
      [seeingAlgebraLesson.meta.id]: seeingAlgebraLesson,
      [understandingQuadraticsLesson.meta.id]: understandingQuadraticsLesson,
      [negativeNumbersLesson.meta.id]: negativeNumbersLesson,
      [advancedFactorisationLesson.meta.id]: advancedFactorisationLesson,
      [synthesisLesson.meta.id]: synthesisLesson,
    },
  },
  {
    course: {
      id: CRASH_COURSE_ID,
      title: 'Finding the Unknown — Class Test Crash Course',
      subtitle: 'Two sessions before a class test',
      description: 'A short revision module for finding unknown numbers and factorising quadratics before a school class test.',
      homeRoute: '/crash',
    },
    lessons: crashUnits.map((unit) => ({
      id: unit.id,
      courseId: CRASH_COURSE_ID,
      version: 1,
      sequence: unit.number,
      title: unit.title,
      subtitle: unit.summary,
      description: unit.summary,
      estimatedMinutes: unit.minutes,
      available: true,
      objectives: [],
      prerequisites: [],
      competencies: [],
    })),
    implemented: {},
  },
]

export function courseById(id: string): CourseRegistration | undefined {
  return courseRegistry.find((entry) => entry.course.id === id)
}

export function lessonMeta(courseId: string, lessonId: string) {
  return courseById(courseId)?.lessons.find((lesson) => lesson.id === lessonId)
}
