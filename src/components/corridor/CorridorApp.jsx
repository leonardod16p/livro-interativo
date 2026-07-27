import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { CorridorScene } from './CorridorScene'
import { ReadingMode } from './ReadingMode'
import { SequenceChallenge } from './SequenceChallenge'
import { MeasurementLab } from './MeasurementLab'
import { corridorTotalLength, pageIndexAt, EXIT_LENGTH, ENTRY_LENGTH, SEGMENT_LENGTH } from '../../utils/corridorPath'
import { useGameAudio } from '../../audio/useGameAudio'

export function CorridorApp({ lesson, onExit }) {
  const TOTAL_LENGTH = useMemo(() => corridorTotalLength(lesson.pages.length), [lesson])
  const CHALLENGE_TRIGGER = TOTAL_LENGTH - EXIT_LENGTH * 0.5

  // se essa aula tem uma fase obrigatória de laboratório, calcula em que
  // distância do corredor ela deve travar o avanço
  const gateDistance = lesson.simulation
    ? ENTRY_LENGTH + (lesson.simulation.afterPageIndex + 1) * SEGMENT_LENGTH
    : null

  const { playStep, startCorridorAmbient, stopCorridorAmbient } = useGameAudio()

  useEffect(() => {
    startCorridorAmbient()
    return () => stopCorridorAmbient()
  }, [startCorridorAmbient, stopCorridorAmbient])

  const distanceRef = useRef(0)
  const [distance, setDistance] = useState(0)
  const [pageIndex, setPageIndex] = useState(-1)
  const [readingMode, setReadingMode] = useState(false)
  const [showChallenge, setShowChallenge] = useState(false)
  const [challengeDone, setChallengeDone] = useState(false)
  const [showLab, setShowLab] = useState(false)
  const [labDone, setLabDone] = useState(!gateDistance)

  const driveDistance = useCallback((d) => {
    distanceRef.current = d
    setDistance(d)
  }, [])

  const handleDistanceChange = useCallback(
    (d) => {
      distanceRef.current = d
      setDistance(d)
      const idx = pageIndexAt(d)
      setPageIndex((prev) => (prev !== idx ? idx : prev))

      if (gateDistance != null && d >= gateDistance && !labDone && !showLab) {
        setShowLab(true)
      }
      if (d >= CHALLENGE_TRIGGER && !showChallenge && !challengeDone && labDone) {
        setShowChallenge(true)
      }
    },
    [showChallenge, challengeDone, showLab, labDone, gateDistance]
  )

  const clampedPage = Math.min(lesson.pages.length - 1, Math.max(0, pageIndex))
  const frozen = readingMode || showChallenge || showLab

  return (
    <div className="corridor-root">
      <Canvas shadows camera={{ fov: 55, near: 0.1, far: 200 }}>
        <Suspense fallback={null}>
          <CorridorScene
            lesson={lesson}
            distance={distance}
            distanceRef={distanceRef}
            onDistanceChange={handleDistanceChange}
            frozen={frozen}
            playStep={playStep}
            labVisible={showLab}
            labOriginDistance={gateDistance}
          />
        </Suspense>
      </Canvas>

      <div className="hud">
        <div className="hud-top">
          <div>
            <div className="hud-title">
              {lesson.title}
              <small>{lesson.subtitle}</small>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, (distance / TOTAL_LENGTH) * 100)}%`,
                  background: lesson.color,
                }}
              />
            </div>
            <div className="phase-count">
              {pageIndex >= 0 ? `Página ${clampedPage + 1} de ${lesson.pages.length}` : 'Entrando no corredor...'}
            </div>
          </div>

          <div className="controls-hint">
            <div><b>W</b> / <b>↑</b> — andar pra frente</div>
            <div><b>S</b> / <b>↓</b> — andar pra trás</div>
            <div><b>A D</b> / <b>← →</b> — de um lado pro outro</div>
          </div>
        </div>

        <div className="hud-bottom">
          <button className="reset-link" style={{ pointerEvents: 'all' }} onClick={onExit}>
            ← Voltar pra árvore
          </button>

          {!frozen && (
            <button
              className="reset-link"
              style={{ pointerEvents: 'all' }}
              onClick={() => setReadingMode(true)}
            >
              📖 Modo leitura
            </button>
          )}
        </div>
      </div>

      {readingMode && (
        <ReadingMode
          lesson={lesson}
          initialPage={clampedPage}
          gateIndex={lesson.simulation?.afterPageIndex ?? -1}
          labDone={labDone}
          onReachGate={() => {
            setReadingMode(false)
            setShowLab(true)
          }}
          onClose={() => setReadingMode(false)}
          onFinish={() => {
            setReadingMode(false)
            setShowChallenge(true)
          }}
        />
      )}

      {showLab && gateDistance != null && (
        <div className="challenge-overlay">
          <MeasurementLab
            simulation={lesson.simulation}
            originDistance={gateDistance}
            onDrive={driveDistance}
            onComplete={() => {
              setLabDone(true)
              setShowLab(false)
              driveDistance(gateDistance)
            }}
          />
        </div>
      )}

      {showChallenge && !challengeDone && (
        <div className="challenge-overlay">
          <SequenceChallenge
            challenge={lesson.challenge}
            color={lesson.color}
            onComplete={() => setChallengeDone(true)}
          />
        </div>
      )}

      {challengeDone && (
        <div className="challenge-overlay">
          <div className="challenge-card" style={{ '--accent': lesson.color }}>
            <div className="challenge-feedback challenge-feedback-correct">
              ✓ Desafio concluído! Isso corresponde a passar de fase.
            </div>
            <button className="btn btn-primary" style={{ '--accent': lesson.color, marginTop: 14 }} onClick={onExit}>
              Voltar pra árvore
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
