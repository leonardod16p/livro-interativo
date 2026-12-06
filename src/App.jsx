import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Scene } from './components/Scene'
import { UIOverlay } from './components/UIOverlay'
import { MissionPanel } from './components/MissionPanel'
import { StartScreen } from './components/StartScreen'
import { ForkPrompt } from './components/ForkPrompt'
import { useGameStore } from './state/useGameStore'
import { useGameAudio } from './audio/useGameAudio'
import { findLessonEntryBySlug, isLessonUnlocked } from './data/lessons'

// Code-splitting: a árvore (rota padrão) não deveria pagar o custo de
// carregar o corredor, o catálogo de aulas, o KaTeX ou os widgets de
// laboratório — esses só entram quando a pessoa realmente navega pra lá.
const CorridorApp = lazy(() =>
  import('./components/corridor/CorridorApp').then((m) => ({ default: m.CorridorApp }))
)
const LessonSelect = lazy(() =>
  import('./components/corridor/LessonSelect').then((m) => ({ default: m.LessonSelect }))
)
const ReadingLabApp = lazy(() =>
  import('./components/labs/ReadingLabApp').then((m) => ({ default: m.ReadingLabApp }))
)

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '')
  if (!raw) return { view: 'tree', activeLesson: null }
  if (raw === 'aulas') return { view: 'lessons', activeLesson: null }

  if (raw.startsWith('aula/')) {
    const slug = decodeURIComponent(raw.slice('aula/'.length))
    const entry = findLessonEntryBySlug(slug)
    const completed = useGameStore.getState().completedMissions
    if (entry?.lesson && isLessonUnlocked(entry, completed)) {
      return {
        view: entry.lesson.kind === 'reading-lab' ? 'reading-lab' : 'corridor',
        activeLesson: entry.lesson,
      }
    }
    return { view: 'lessons', activeLesson: null }
  }

  return { view: 'tree', activeLesson: null }
}

function setHashRoute(hash) {
  if (window.location.hash !== hash) {
    window.location.hash = hash
  }
}

function RouteLoading() {
  return (
    <div className="route-loading">
      <div className="route-loading-spinner" />
      <div>Carregando...</div>
    </div>
  )
}

export default function App() {
  const { playChime, startAmbient, playStep } = useGameAudio()
  const start = useGameStore((s) => s.start)
  const started = useGameStore((s) => s.started)

  const initial = parseHashRoute()
  const [view, setView] = useState(initial.view) // 'tree' | 'lessons' | 'corridor' | 'reading-lab'
  const [activeLesson, setActiveLesson] = useState(initial.activeLesson)

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute()
      setView(next.view)
      setActiveLesson(next.activeLesson)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const handleStart = () => {
    start()
    startAmbient()
  }

  const openLessonSelect = useCallback(() => {
    setActiveLesson(null)
    setView('lessons')
    setHashRoute('#/aulas')
  }, [])

  const goTree = useCallback(() => {
    setActiveLesson(null)
    setView('tree')
    setHashRoute('#/')
  }, [])

  const selectLesson = useCallback((lesson, entryId) => {
    setActiveLesson(lesson)
    setView(lesson.kind === 'reading-lab' ? 'reading-lab' : 'corridor')
    setHashRoute(`#/aula/${encodeURIComponent(entryId ?? lesson.id)}`)
  }, [])

  if (view === 'lessons') {
    return (
      <Suspense fallback={<RouteLoading />}>
        <LessonSelect onBack={goTree} onSelect={selectLesson} />
      </Suspense>
    )
  }

  if (view === 'corridor' && activeLesson) {
    return (
      <Suspense fallback={<RouteLoading />}>
        <CorridorApp lesson={activeLesson} onExit={goTree} />
      </Suspense>
    )
  }

  if (view === 'reading-lab' && activeLesson) {
    return (
      <Suspense fallback={<RouteLoading />}>
        <ReadingLabApp lesson={activeLesson} onExit={goTree} />
      </Suspense>
    )
  }

  return (
    <>
      <Canvas shadows camera={{ fov: 55, near: 0.1, far: 200 }}>
        <Suspense fallback={null}>
          <Scene playChime={playChime} playStep={playStep} />
        </Suspense>
      </Canvas>

      <UIOverlay onOpenCorridor={openLessonSelect} />
      <MissionPanel />
      <ForkPrompt />
      {!started && <StartScreen onStart={handleStart} onOpenCorridor={openLessonSelect} />}
    </>
  )
}
