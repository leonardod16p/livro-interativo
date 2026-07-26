import { useCallback, useEffect, useRef } from 'react'

/**
 * Áudio do jogo.
 * - O "chime" de missão e o som de passo são sintetizados via Web Audio
 *   API, então funcionam imediatamente, sem precisar de nenhum arquivo.
 * - O vento também é 100% sintetizado (ruído branco filtrado, com dois
 *   LFOs fazendo o TOM e o VOLUME variarem juntos em rajadas) — sem
 *   depender de arquivo.
 * - A música ambiente de fundo é opcional: se você colocar um arquivo em
 *   public/sounds/ambiente.mp3 ele toca baixinho por cima do vento. Se o
 *   arquivo não existir, falha em silêncio (não quebra o jogo).
 */
export function useGameAudio() {
  const ctxRef = useRef(null)
  const ambientRef = useRef(null)
  const windRef = useRef(null)
  const corridorRef = useRef(null)
  const lastStepAt = useRef(0)
  const unlockedRef = useRef(false)

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      ctxRef.current = new AudioCtx()
    }
    return ctxRef.current
  }, [])

  // Alguns navegadores só liberam áudio depois de um gesto "significativo"
  // do usuário (clique/toque), e às vezes o primeiro resume() falha
  // silenciosamente. Isso reforça o desbloqueio em qualquer clique/tecla
  // subsequente, até confirmar que o contexto está mesmo rodando.
  const unlock = useCallback(() => {
    try {
      const ctx = getCtx()
      if (ctx.state !== 'running') ctx.resume()
      if (ctx.state === 'running') unlockedRef.current = true
    } catch (e) {
      /* ignora */
    }
  }, [getCtx])

  useEffect(() => {
    const handler = () => unlock()
    window.addEventListener('pointerdown', handler)
    window.addEventListener('keydown', handler)
    return () => {
      window.removeEventListener('pointerdown', handler)
      window.removeEventListener('keydown', handler)
    }
  }, [unlock])

  // toca um acorde curto e suave — usado ao entrar em um mundo/missão
  const playChime = useCallback(
    (baseFreq = 440) => {
      try {
        const ctx = getCtx()
        unlock()
        const now = ctx.currentTime
        const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5]

        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.value = freq
          gain.gain.setValueAtTime(0, now)
          gain.gain.linearRampToValueAtTime(0.08, now + 0.05 + i * 0.05)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4 + i * 0.05)
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start(now + i * 0.05)
          osc.stop(now + 1.5 + i * 0.05)
        })
      } catch (e) {
        // Web Audio pode falhar antes de uma interação do usuário — tudo bem, ignoramos.
      }
    },
    [getCtx, unlock]
  )

  // buffer de ruído branco de 2s, reaproveitado tanto pro vento quanto pros passos
  const getNoiseBuffer = useCallback(() => {
    const ctx = getCtx()
    if (!ctx._noiseBuffer) {
      const length = ctx.sampleRate * 2
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
      ctx._noiseBuffer = buffer
    }
    return ctx._noiseBuffer
  }, [getCtx])

  // vento contínuo: ruído filtrado (passa-baixa) com um LFO variando o TOM
  // e outro variando o VOLUME em conjunto — fica bem mais audível como
  // "rajada" do que só mudar o brilho do som.
  const startWind = useCallback(() => {
    try {
      if (windRef.current) return
      const ctx = getCtx()
      unlock()

      const source = ctx.createBufferSource()
      source.buffer = getNoiseBuffer()
      source.loop = true

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 700
      filter.Q.value = 0.6

      // volume base bem mais alto que antes (0.05 -> 0.16), e um LFO some a
      // isso pra ele "respirar" junto com o brilho do filtro
      const gain = ctx.createGain()
      gain.gain.value = 0.16

      const gustGain = ctx.createGain()
      gustGain.gain.value = 0.11

      const gustLfo = ctx.createOscillator()
      gustLfo.frequency.value = 0.1
      gustLfo.connect(gustGain)
      gustGain.connect(gain.gain)

      const toneLfo = ctx.createOscillator()
      toneLfo.frequency.value = 0.08
      const toneLfoGain = ctx.createGain()
      toneLfoGain.gain.value = 380
      toneLfo.connect(toneLfoGain)
      toneLfoGain.connect(filter.frequency)

      gustLfo.start()
      toneLfo.start()

      source.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      source.start()

      windRef.current = { source, filter, gain, gustLfo, toneLfo }
    } catch (e) {
      // ignora — Web Audio pode falhar antes de interação do usuário
    }
  }, [getCtx, getNoiseBuffer, unlock])

  const stopWind = useCallback(() => {
    const w = windRef.current
    if (!w) return
    try {
      w.source.stop()
      w.gustLfo.stop()
      w.toneLfo.stop()
    } catch (e) {
      /* já parado */
    }
    windRef.current = null
  }, [])

  // ambiente do corredor: um "drone" baixo e discreto (duas ondas quase
  // na mesma frequência, batendo entre si) — clima de suspense sutil, bem
  // diferente do vento da árvore, sem virar uma trilha sonora chamativa.
  const startCorridorAmbient = useCallback(() => {
    try {
      if (corridorRef.current) return
      const ctx = getCtx()
      unlock()
      const now = ctx.currentTime

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(0.05, now + 2) // entra bem devagar

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 220

      const oscA = ctx.createOscillator()
      oscA.type = 'triangle'
      oscA.frequency.value = 55
      const oscB = ctx.createOscillator()
      oscB.type = 'triangle'
      oscB.frequency.value = 58.5 // levemente desafinado -> batimento lento, tensão sutil

      // um tremor bem lento no volume, quase imperceptível — só pra não
      // ficar um zumbido 100% estático
      const tremoloLfo = ctx.createOscillator()
      tremoloLfo.frequency.value = 0.06
      const tremoloGain = ctx.createGain()
      tremoloGain.gain.value = 0.012
      tremoloLfo.connect(tremoloGain)
      tremoloGain.connect(gain.gain)

      oscA.connect(filter)
      oscB.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)

      oscA.start()
      oscB.start()
      tremoloLfo.start()

      corridorRef.current = { oscA, oscB, tremoloLfo, gain, filter }
    } catch (e) {
      // ignora
    }
  }, [getCtx, unlock])

  const stopCorridorAmbient = useCallback(() => {
    const c = corridorRef.current
    if (!c) return
    try {
      const ctx = getCtx()
      const now = ctx.currentTime
      c.gain.gain.cancelScheduledValues(now)
      c.gain.gain.setValueAtTime(c.gain.gain.value, now)
      c.gain.gain.linearRampToValueAtTime(0, now + 0.6)
      c.oscA.stop(now + 0.65)
      c.oscB.stop(now + 0.65)
      c.tremoloLfo.stop(now + 0.65)
    } catch (e) {
      /* já parado */
    }
    corridorRef.current = null
  }, [getCtx])

  // som de passo: ruído curto filtrado (a "pisada") + um leve toque grave
  // (o "peso" do passo) — mais audível e perceptível que um clique seco
  const playStep = useCallback(() => {
    try {
      const ctx = getCtx()
      unlock()
      const now = ctx.currentTime
      if (now - lastStepAt.current < 0.18) return // evita disparos demais no mesmo frame
      lastStepAt.current = now

      // camada 1: ruído filtrado (som de pisada/folhas secas)
      const noise = ctx.createBufferSource()
      noise.buffer = getNoiseBuffer()
      noise.playbackRate.value = 0.8 + Math.random() * 0.4

      const noiseFilter = ctx.createBiquadFilter()
      noiseFilter.type = 'bandpass'
      noiseFilter.frequency.value = 300 + Math.random() * 150
      noiseFilter.Q.value = 1

      const noiseGain = ctx.createGain()
      noiseGain.gain.setValueAtTime(0.0001, now)
      noiseGain.gain.linearRampToValueAtTime(0.22, now + 0.008)
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)

      noise.connect(noiseFilter)
      noiseFilter.connect(noiseGain)
      noiseGain.connect(ctx.destination)
      noise.start(now)
      noise.stop(now + 0.15)

      // camada 2: um "thump" grave curto — dá peso ao passo, perceptível
      // até em caixinhas de som pequenas
      const thump = ctx.createOscillator()
      thump.type = 'sine'
      thump.frequency.setValueAtTime(120, now)
      thump.frequency.exponentialRampToValueAtTime(55, now + 0.09)

      const thumpGain = ctx.createGain()
      thumpGain.gain.setValueAtTime(0.0001, now)
      thumpGain.gain.linearRampToValueAtTime(0.18, now + 0.008)
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)

      thump.connect(thumpGain)
      thumpGain.connect(ctx.destination)
      thump.start(now)
      thump.stop(now + 0.12)
    } catch (e) {
      // ignora
    }
  }, [getCtx, getNoiseBuffer, unlock])

  const startAmbient = useCallback(() => {
    unlock()
    startWind()

    if (ambientRef.current) return
    const audio = new Audio(`${import.meta.env.BASE_URL}sounds/ambiente.mp3`)
    audio.loop = true
    audio.volume = 0.2
    audio.play().catch(() => {
      /* arquivo ausente ou autoplay bloqueado — sem problema, o vento já toca */
    })
    ambientRef.current = audio
  }, [startWind, unlock])

  useEffect(() => {
    return () => {
      ambientRef.current?.pause()
      stopWind()
      stopCorridorAmbient()
    }
  }, [stopWind, stopCorridorAmbient])

  return { playChime, startAmbient, playStep, startCorridorAmbient, stopCorridorAmbient }
}
