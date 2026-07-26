import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Scene } from './components/Scene'
import { UIOverlay } from './components/UIOverlay'
import { MissionPanel } from './components/MissionPanel'
import { StartScreen } from './components/StartScreen'
import { ForkPrompt } from './components/ForkPrompt'
import { CorridorApp } from './components/corridor/CorridorApp'
import { LessonSelect } from './components/corridor/LessonSelect'
import { useGameStore } from './state/useGameStore'
import { useGameAudio } from './audio/useGameAudio'

export default function App() {
  const { playChime, startAmbient, playStep } = useGameAudio()
  const start = useGameStore((s) => s.start)
  const started = useGameStore((s) => s.started)
  const [view, setView] = useState('tree') // 'tree' | 'lessons' | 'corridor'
  const [activeLesson, setActiveLesson] = useState(null)

  const handleStart = () => {
    start()
    startAmbient()
  }

  const openLessonSelect = () => setView('lessons')

  if (view === 'lessons') {
    return (
      <LessonSelect
        onBack={() => setView('tree')}
        onSelect={(lesson) => {
          setActiveLesson(lesson)
          setView('corridor')
        }}
      />
    )
  }

  if (view === 'corridor' && activeLesson) {
    return <CorridorApp lesson={activeLesson} onExit={() => setView('tree')} />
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
