import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'

/**
 * Wrapper de <Canvas> ciente da viewport.
 * Só monta o contexto WebGL quando o bloco entra (ou se aproxima) da tela,
 * evitando estourar o limite de contextos WebGL do navegador em páginas
 * longas de leitura e economizando GPU com frameloop="demand".
 */
export function ViewportCanvas({
  camera = { position: [3.6, 2.4, 3.6], fov: 45 },
  frameloop = 'demand',
  dpr = [1, 2],
  shadows = false,
  hint = 'arraste pra girar',
  height,
  className = '',
  children,
}) {
  const wrapRef = useRef(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      setActive(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setActive(entry.isIntersecting)
        }
      },
      { rootMargin: '250px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={wrapRef}
      className={`volume-canvas-wrap ${className}`.trim()}
      style={height ? { height } : undefined}
    >
      {active ? (
        <Canvas frameloop={frameloop} dpr={dpr} shadows={shadows} camera={camera}>
          {children}
        </Canvas>
      ) : (
        <div className="widget-loading">Preparando cena 3D...</div>
      )}
      {hint && <div className="volume-canvas-hint">{hint}</div>}
    </div>
  )
}
