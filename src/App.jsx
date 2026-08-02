import { Suspense, lazy, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Scene } from './components/Scene'
import { UIOverlay } from './components/UIOverlay'
import { MissionPanel } from './components/MissionPanel'
import { StartScreen } from './components/StartScreen'
import { ForkPrompt } from './components/ForkPrompt'
import { useGameStore } from './state/useGameStore'
import { useGameAudio } from './audio/useGameAudio'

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
  const [view, setView] = useState('tree') // 'tree' | 'lessons' | 'corridor' | 'reading-lab'
  const [activeLesson, setActiveLesson] = useState(null)

  const handleStart = () => {
    start()
    startAmbient()
  }

  const openLessonSelect = () => setView('lessons')

  if (view === 'lessons') {
    return (
      <Suspense fallback={<RouteLoading />}>
        <LessonSelect
          onBack={() => setView('tree')}
          onSelect={(lesson) => {
            setActiveLesson(lesson)
            setView(lesson.kind === 'reading-lab' ? 'reading-lab' : 'corridor')
          }}
        />
      </Suspense>
    )
  }

  if (view === 'corridor' && activeLesson) {
    return (
      <Suspense fallback={<RouteLoading />}>
        <CorridorApp lesson={activeLesson} onExit={() => setView('tree')} />
      </Suspense>
    )
  }

  if (view === 'reading-lab' && activeLesson) {
    return (
      <Suspense fallback={<RouteLoading />}>
        <ReadingLabApp lesson={activeLesson} onExit={() => setView('tree')} />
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
