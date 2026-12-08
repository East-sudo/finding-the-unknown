import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { registerSW } from 'virtual:pwa-register'
import { AppShell } from '../components/layout/AppShell.tsx'
import { CrashHome, CrashUnitPage } from '../components/crash/CrashCourse.tsx'
import {
  AssessmentPage,
  CoursePage,
  GlossaryPage,
  HomePage,
  LaboratoryPage,
  PracticePage,
  ProgressPage,
  ReferencePage,
  SettingsPage,
} from '../routes/pages.tsx'
import { ensureSchema } from '../persistence/db.ts'
import { installThemeListener, usePreferences } from '../stores/preferences.ts'
import { useProgress } from '../stores/progress.ts'

const AlgebraHome = lazy(() => import('../curriculum/understanding-algebra/LessonPage.tsx').then((module) => ({ default: module.AlgebraHome })))
const AlgebraLessonPage = lazy(() => import('../curriculum/understanding-algebra/LessonPage.tsx').then((module) => ({ default: module.AlgebraLessonPage })))
const PracticeLab = lazy(() => import('../curriculum/understanding-algebra/AlgebraTools.tsx').then((module) => ({ default: module.PracticeLab })))
const CumulativeAssessment = lazy(() => import('../curriculum/understanding-algebra/AlgebraTools.tsx').then((module) => ({ default: module.CumulativeAssessment })))
const RevisionSheets = lazy(() => import('../curriculum/understanding-algebra/AlgebraTools.tsx').then((module) => ({ default: module.RevisionSheets })))
const AlgebraReference = lazy(() => import('../curriculum/understanding-algebra/AlgebraTools.tsx').then((module) => ({ default: module.AlgebraReference })))

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined

export default function App() {
  const hydratePreferences = usePreferences((state) => state.hydrate)
  const hydrateProgress = useProgress((state) => state.hydrate)
  const [offline, setOffline] = useState(!navigator.onLine)
  const [updateReady, setUpdateReady] = useState(false)
  const [applyUpdate, setApplyUpdate] = useState<((reload?: boolean) => Promise<void>) | null>(null)

  useEffect(() => {
    void ensureSchema().then(() => Promise.all([hydratePreferences(), hydrateProgress()]))
    const stopTheme = installThemeListener()
    const online = () => setOffline(false)
    const offlineNow = () => setOffline(true)
    window.addEventListener('online', online)
    window.addEventListener('offline', offlineNow)
    const updateServiceWorker = registerSW({
      onNeedRefresh() {
        setUpdateReady(true)
      },
    })
    setApplyUpdate(() => updateServiceWorker)
    return () => {
      stopTheme()
      window.removeEventListener('online', online)
      window.removeEventListener('offline', offlineNow)
    }
  }, [hydratePreferences, hydrateProgress])

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route element={<AppShell offline={offline} updateReady={updateReady} onUpdate={() => void useProgress.getState().prepareForUpdate().then(() => applyUpdate?.(true))} />}>
          <Route index element={<HomePage />} />
          <Route path="course" element={<Navigate to="/course/nature/known-unknown" replace />} />
          <Route path="course/:chapterId" element={<CoursePage />} />
          <Route path="course/:chapterId/:sectionId" element={<CoursePage />} />
          <Route path="laboratory" element={<LaboratoryPage />} />
          <Route path="laboratory/:modelId" element={<LaboratoryPage />} />
          <Route path="practice" element={<PracticePage />} />
          <Route path="assessment" element={<AssessmentPage />} />
          <Route path="reference" element={<ReferencePage />} />
          <Route path="glossary" element={<GlossaryPage />} />
          <Route path="glossary/:termId" element={<GlossaryPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="crash" element={<CrashHome />} />
          <Route path="crash/:unitId" element={<CrashUnitPage />} />
          <Route path="algebra" element={<Suspense fallback={<p>Loading the course…</p>}><AlgebraHome /></Suspense>} />
          <Route path="algebra/lessons/:lessonId" element={<Suspense fallback={<p>Loading the lesson…</p>}><AlgebraLessonPage /></Suspense>} />
          <Route path="algebra/practice" element={<Suspense fallback={<p>Loading practice…</p>}><PracticeLab /></Suspense>} />
          <Route path="algebra/cumulative" element={<Suspense fallback={<p>Loading the assessment…</p>}><CumulativeAssessment /></Suspense>} />
          <Route path="algebra/sheets" element={<Suspense fallback={<p>Loading the sheets…</p>}><RevisionSheets /></Suspense>} />
          <Route path="algebra/reference" element={<Suspense fallback={<p>Loading the reference…</p>}><AlgebraReference /></Suspense>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
