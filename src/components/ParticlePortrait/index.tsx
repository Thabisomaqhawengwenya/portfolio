import { useEffect, useRef, useState, useCallback } from 'react'
import styled from 'styled-components'

export interface ParticlePortraitProps {
  imageSrc?: string
  className?: string
  enableControls?: boolean
}

interface Particle {
  sx: number
  sy: number
  hx: number
  hy: number
  x: number
  y: number
  vx: number
  vy: number
  color: string
  k: number
  phase: number
}

/* ─────────────────────────────────────────────────────────────
   STYLED CONTAINERS & NEO-BRUTALIST MICRO-CONTROLS
───────────────────────────────────────────────────────────── */
const PortraitContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  touch-action: none;
  background: radial-gradient(
    ellipse at 50% 45%,
    rgba(25, 30, 42, 0.95) 0%,
    rgba(10, 12, 18, 0.98) 75%
  );
`

const PortraitCanvas = styled.canvas`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: auto;
`

const ActionBar = styled.div`
  position: absolute;
  bottom: 10px;
  right: 10px;
  display: flex;
  gap: 6px;
  z-index: 5;
  pointer-events: auto;
`

const ActionChip = styled.button<{ $active?: boolean }>`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #000000;
  background: ${({ theme }) => theme.colors.primary};
  border: 2px solid #000000;
  box-shadow: 2px 2px 0px #000000;
  padding: 0.22rem 0.55rem;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.1s ease;

  &:hover {
    transform: translate(-1px, -1px);
    box-shadow: 3px 3px 0px #000000;
  }

  &:active {
    transform: translate(1px, 1px);
    box-shadow: 0px 0px 0px #000000;
  }

  &:focus-visible {
    outline: 2px solid #000000;
    outline-offset: 2px;
  }
`

const HintBadge = styled.div`
  position: absolute;
  top: 10px;
  left: 10px;
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(0, 0, 0, 0.55);
  border: 1.5px solid rgba(255, 255, 255, 0.15);
  padding: 0.15rem 0.45rem;
  pointer-events: none;
  backdrop-filter: blur(4px);
`

/* Default fallback image: embedded base64 so portrait renders instantly with zero network delay */
const EMBEDDED_PROFILE_B64 =
  'data:image/jpeg;base64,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'

const DEFAULT_SRC = EMBEDDED_PROFILE_B64
const STEP = 2
const SIZE = 260

export default function ParticlePortrait({
  imageSrc = DEFAULT_SRC,
  className,
  enableControls = true,
}: ParticlePortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isScattered, setIsScattered] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  const partsRef = useRef<Particle[]>([])
  const mouseRef = useRef({ x: -9999, y: -9999, down: false })
  const dimsRef = useRef({ w: 300, h: 400, scale: 1, ox: 0, oy: 0 })
  const scatteredRef = useRef(false)
  const rafRef = useRef<number | null>(null)

  const scatter = useCallback((power = 22) => {
    scatteredRef.current = true
    setIsScattered(true)
    const parts = partsRef.current
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]
      const ang = Math.random() * Math.PI * 2
      const sp = (0.4 + Math.random()) * power
      p.vx += Math.cos(ang) * sp
      p.vy += Math.sin(ang) * sp
      p.k = 0.0
    }
  }, [])

  const reform = useCallback(() => {
    scatteredRef.current = false
    setIsScattered(false)
    const parts = partsRef.current
    for (let i = 0; i < parts.length; i++) {
      parts[i].k = 0.03 + Math.random() * 0.04
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let isDisposed = false
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const updateScaleAndPositions = (w: number, h: number) => {
      const avail = Math.min(w * 0.94, h * 0.94)
      const scale = avail / SIZE
      const ox = (w - SIZE * scale) / 2
      const oy = (h - SIZE * scale) / 2

      dimsRef.current = { w, h, scale, ox, oy }

      const parts = partsRef.current
      for (let i = 0; i < parts.length; i++) {
        parts[i].hx = ox + parts[i].sx * scale
        parts[i].hy = oy + parts[i].sy * scale
      }
    }

    const resize = () => {
      if (!container || !canvas || isDisposed) return
      const rect = container.getBoundingClientRect()
      const w = Math.max(10, rect.width)
      const h = Math.max(10, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      updateScaleAndPositions(w, h)
    }

    // Build particle points from offscreen canvas
    const buildParticles = (img: HTMLImageElement) => {
      const off = document.createElement('canvas')
      off.width = SIZE
      off.height = SIZE
      const o = off.getContext('2d')
      if (!o) return

      o.drawImage(img, 0, 0, SIZE, SIZE)
      const imgData = o.getImageData(0, 0, SIZE, SIZE).data
      const newParts: Particle[] = []

      const containerRect = container.getBoundingClientRect()
      const initW = containerRect.width || 320
      const initH = containerRect.height || 400

      for (let y = 0; y < SIZE; y += STEP) {
        for (let x = 0; x < SIZE; x += STEP) {
          // Soft oval vignette so the portrait fades out at edges
          const nx = (x / SIZE - 0.5) / 0.5
          const ny = (y / SIZE - 0.46) / 0.5
          const r = Math.sqrt(nx * nx + ny * ny)
          const a = 1 - Math.min(1, Math.max(0, (r - 0.72) / 0.28))
          if (a < 0.04) continue

          const idx = (y * SIZE + x) * 4
          const R = imgData[idx]
          const G = imgData[idx + 1]
          const B = imgData[idx + 2]

          newParts.push({
            sx: x,
            sy: y,
            hx: 0,
            hy: 0,
            x: Math.random() * initW,
            y: Math.random() * initH,
            vx: 0,
            vy: 0,
            color: `rgba(${R},${G},${B},${a.toFixed(2)})`,
            k: 0.03 + Math.random() * 0.04,
            phase: Math.random() * Math.PI * 2,
          })
        }
      }

      partsRef.current = newParts
      resize()

      if (reduceMotion) {
        newParts.forEach(p => {
          p.x = p.hx
          p.y = p.hy
        })
      }

      setIsLoaded(true)
    }

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (!isDisposed) buildParticles(img)
    }
    img.onerror = () => {
      // In case image fails, keep quiet fallback
      console.warn('[ParticlePortrait] Failed to load image from', imageSrc)
    }
    img.src = imageSrc

    // Pointer events on canvas
    const setMousePos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseRef.current.x = e.clientX - rect.left
      mouseRef.current.y = e.clientY - rect.top
    }

    const onPointerMove = (e: PointerEvent) => {
      setMousePos(e)
    }

    const onPointerDown = (e: PointerEvent) => {
      setMousePos(e)
      mouseRef.current.down = true
    }

    const onPointerUp = () => {
      mouseRef.current.down = false
    }

    const onPointerLeave = () => {
      mouseRef.current.x = -9999
      mouseRef.current.y = -9999
      mouseRef.current.down = false
    }

    canvas.addEventListener('pointermove', onPointerMove, { passive: true })
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)

    const ro = new ResizeObserver(() => {
      resize()
    })
    ro.observe(container)

    // Physics Animation Loop
    let t = 0
    const tick = () => {
      if (isDisposed) return
      t += 0.016

      const { w, h, scale } = dimsRef.current
      ctx.clearRect(0, 0, w, h)

      const parts = partsRef.current
      const cell = STEP * scale
      const rad = Math.max(50, Math.min(w, h) * 0.22)
      const rad2 = rad * rad
      const mouse = mouseRef.current

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]

        // Spring back home
        p.vx += (p.hx - p.x) * p.k
        p.vy += (p.hy - p.y) * p.k

        // Pointer repulsion / attraction
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dd = dx * dx + dy * dy

        if (dd < rad2) {
          const f = 1 - dd / rad2
          const dist = Math.sqrt(dd) || 1
          const push = (mouse.down ? -1.8 : 2.8) * f
          p.vx += (dx / dist) * push
          p.vy += (dy / dist) * push
        }

        p.vx *= 0.86
        p.vy *= 0.86
        p.x += p.vx
        p.y += p.vy

        const sh = reduceMotion ? 0 : Math.sin(t * 1.6 + p.phase) * 0.35
        ctx.fillStyle = p.color
        ctx.fillRect(p.x + sh, p.y - sh, cell * 0.84, cell * 0.84)
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      isDisposed = true
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      ro.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [imageSrc])

  return (
    <PortraitContainer ref={containerRef} className={className}>
      <PortraitCanvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive particle portrait of Maqhawe Thabiso Ngwenya"
      />

      <HintBadge>
        {isLoaded ? 'INTERACTIVE // HOVER & DRAG' : 'INITIALIZING PARTICLES...'}
      </HintBadge>

      {enableControls && isLoaded && (
        <ActionBar>
          {isScattered ? (
            <ActionChip type="button" onClick={() => reform()} title="Reform particles">
              Reform
            </ActionChip>
          ) : (
            <ActionChip type="button" onClick={() => scatter(24)} title="Scatter particles">
              Scatter
            </ActionChip>
          )}
        </ActionBar>
      )}
    </PortraitContainer>
  )
}
