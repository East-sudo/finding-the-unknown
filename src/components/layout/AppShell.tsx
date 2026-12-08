import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { BookOpen, ClipboardCheck, FlaskConical, Home, Library, LineChart, Menu, Settings, Timer, X } from 'lucide-react'
import { crashUnits } from '../../content/crash/course.ts'
import { course } from '../../content/course.ts'
import { algebraCourse, algebraLessons } from '../../curriculum/understanding-algebra/catalogue.ts'
import { completionRatio, useProgress } from '../../stores/progress.ts'
import { usePreferences } from '../../stores/preferences.ts'

const links = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/crash', label: 'Class test', icon: Timer },
  { to: '/course', label: 'Course', icon: BookOpen },
  { to: '/algebra', label: 'Algebra', icon: BookOpen },
  { to: '/laboratory', label: 'Laboratory', icon: FlaskConical },
  { to: '/practice', label: 'Practice', icon: LineChart },
  { to: '/assessment', label: 'Assessment', icon: ClipboardCheck },
  { to: '/reference', label: 'Reference', icon: Library },
  { to: '/glossary', label: 'Glossary', icon: BookOpen },
  { to: '/progress', label: 'Progress', icon: LineChart },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function AppShell({ offline, updateReady, onUpdate }: { offline: boolean; updateReady: boolean; onUpdate: () => void }) {
  const collapsed = usePreferences((state) => state.sidebarCollapsed)
  const update = usePreferences((state) => state.update)
  const lessons = useProgress((state) => state.lessons)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const lessonAssessments = useProgress((state) => state.lessonAssessments)
  const ratio = completionRatio(lessons)
  const assessmentActive = location.pathname.startsWith('/assessment') || location.pathname.startsWith('/crash/test') || (location.pathname.startsWith('/algebra/cumulative') && Object.values(lessonAssessments).some((record) => record.lessonId === 'cumulative' && record.status === 'in-progress')) || (location.pathname.startsWith('/algebra/lessons/') && Object.values(lessonAssessments).some((record) => record.status === 'in-progress' && location.pathname.includes(record.lessonId)))
  const percent = ratio.total === 0 ? 0 : Math.round((ratio.done / ratio.total) * 100)

  return (
    <div className="min-h-screen bg-canvas text-ink" data-app-build={import.meta.env.VITE_APP_BUILD || 'dev'}>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="flex min-h-screen">
        <aside className={`no-print fixed inset-y-0 left-0 z-30 w-72 transform border-r border-line bg-elevated p-4 transition lg:static ${open ? 'translate-x-0' : '-translate-x-full'} ${collapsed ? 'lg:hidden' : 'lg:translate-x-0'}`}>
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-soft">GCSE Higher</p>
              <p className="text-lg font-semibold">{location.pathname.startsWith('/algebra') ? algebraCourse.title : location.pathname.startsWith('/crash') ? 'Class test crash course' : 'Finding the Unknown'}</p>
            </div>
            <button type="button" className="min-h-11 min-w-11 lg:hidden" aria-label="Close navigation" onClick={() => setOpen(false)}><X /></button>
          </div>
          <nav aria-label="Primary">
            <ul className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon
                return (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      end={link.to === '/'}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 ${isActive ? 'bg-muted font-semibold' : 'hover:bg-muted'}`}
                    >
                      <Icon aria-hidden="true" size={18} />
                      {link.label}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="mt-6">
            <p className="text-sm text-soft">Course sections complete</p>
            <p className="font-semibold">{ratio.done} of {ratio.total}</p>
            <div className="mt-2 h-2 rounded-full bg-muted" aria-hidden="true">
              <div className="h-2 rounded-full bg-accent" style={{ width: `${percent}%` }} />
            </div>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur">
            <button type="button" className="min-h-11 min-w-11 lg:hidden" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu /></button>
            <button type="button" className="hidden min-h-11 rounded-lg px-3 text-sm font-semibold lg:inline" onClick={() => void update({ sidebarCollapsed: !collapsed })}>
              {collapsed ? 'Show course navigation' : 'Hide course navigation'}
            </button>
            <p className="text-sm text-soft">{offline ? 'Offline' : 'Online'}</p>
            {updateReady ? (
              <div role="status" aria-live="polite">
                {assessmentActive ? <p className="text-sm">An update is ready. It will wait until you leave the assessment. Progress stays on this device.</p> : <button type="button" className="min-h-11 rounded-lg bg-accent px-3 text-sm font-semibold text-accent-ink" onClick={onUpdate}>Refresh to update</button>}
              </div>
            ) : null}
          </header>
          {offline ? <p className="bg-muted px-4 py-2 text-sm" role="status">You are offline. Saved lessons, the mathematical engine and your progress remain available on this device.</p> : null}
          <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <main id="main" className="min-w-0 px-4 py-6 sm:px-8">
              <Outlet />
            </main>
            <aside className="no-print hidden border-l border-line p-4 lg:block">
              <h2 className="text-sm font-semibold tracking-wide uppercase">{location.pathname.startsWith('/algebra') ? 'Lessons' : location.pathname.startsWith('/crash') ? 'Class test' : 'Chapters'}</h2>
              <ol className="mt-3 space-y-2 text-sm">
                {location.pathname.startsWith('/crash') ? crashUnits.map((unit) => (
                  <li key={unit.id}>
                    <NavLink to={`/crash/${unit.id}`}>{unit.session === 'rapid' ? unit.title : `${unit.number}. ${unit.title}`}</NavLink>
                  </li>
                )) : location.pathname.startsWith('/algebra') ? algebraLessons.map((lesson) => (
                  <li key={lesson.id}>
                    {lesson.available ? (
                      <NavLink to={`/algebra/lessons/${lesson.id}`}>{lesson.sequence}. {lesson.title}</NavLink>
                    ) : (
                      <span>{lesson.sequence}. {lesson.title} (unavailable)</span>
                    )}
                  </li>
                )) : course.chapters.map((chapter) => (
                  <li key={chapter.id}>
                    <NavLink to={`/course/${chapter.id}/${chapter.sections[0]?.id ?? ''}`}>{chapter.number}. {chapter.title}</NavLink>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}
