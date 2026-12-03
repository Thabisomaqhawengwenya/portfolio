import { useEffect, useRef, useCallback, type ReactNode } from 'react'
import styled, { keyframes } from 'styled-components'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import { useAccent } from '../../styles/ThemeContext'

/* ─────────────────────────────────────────────────────────────
   SHAPES & PLACEMENT DATA
   Tucked cleanly in the left/right outer gutters of sections
   2..last so copy, borders, and cards stay crisp and legible.
───────────────────────────────────────────────────────────── */
type ShapeKind = 'code' | 'terminal' | 'braces' | 'browser' | 'nodes' | 'git'

interface ShapeSpec {
  id:       string
  kind:     ShapeKind
  top:      string
  side:     'left' | 'right'
  offset:   string
  size:     number
  rotate:   number
  accent:   string
  ring?:    boolean
  floatSec: number
  floatDel: number
}

const BACKDROP_SHAPES: ShapeSpec[] = [
  { id: 's-01', kind: 'code',     top: '3%',   side: 'left',  offset: '2.2%', size: 52, rotate: -10, accent: '#62D8F9', ring: true,  floatSec: 7.2, floatDel: 0.0 },
  { id: 's-02', kind: 'terminal', top: '6%',   side: 'right', offset: '2.5%', size: 48, rotate: 8,   accent: '#FFDC26',              floatSec: 6.4, floatDel: 0.8 },
  { id: 's-03', kind: 'braces',   top: '13%',  side: 'left',  offset: '3.6%', size: 44, rotate: 6,   accent: '#A6ECD3',              floatSec: 8.0, floatDel: 1.4 },
  { id: 's-04', kind: 'nodes',    top: '18%',  side: 'right', offset: '2.0%', size: 50, rotate: -12, accent: '#62D8F9', ring: true,  floatSec: 7.5, floatDel: 0.4 },
  { id: 's-05', kind: 'browser',  top: '25%',  side: 'left',  offset: '1.8%', size: 58, rotate: -6,  accent: '#FFDC26',              floatSec: 6.8, floatDel: 1.9 },
  { id: 's-06', kind: 'git',      top: '31%',  side: 'right', offset: '3.4%', size: 46, rotate: 11,  accent: '#A6ECD3',              floatSec: 7.8, floatDel: 0.5 },
  { id: 's-07', kind: 'terminal', top: '38%',  side: 'left',  offset: '2.8%', size: 48, rotate: 9,   accent: '#62D8F9',              floatSec: 6.2, floatDel: 1.1 },
  { id: 's-08', kind: 'code',     top: '44%',  side: 'right', offset: '2.2%', size: 54, rotate: -8,  accent: '#FFDC26', ring: true,  floatSec: 7.4, floatDel: 2.0 },
  { id: 's-09', kind: 'nodes',    top: '51%',  side: 'left',  offset: '2.0%', size: 46, rotate: -11, accent: '#A6ECD3',              floatSec: 8.2, floatDel: 0.3 },
  { id: 's-10', kind: 'browser',  top: '57%',  side: 'right', offset: '2.8%', size: 56, rotate: 7,   accent: '#62D8F9',              floatSec: 6.9, floatDel: 1.5 },
  { id: 's-11', kind: 'git',      top: '64%',  side: 'left',  offset: '3.4%', size: 46, rotate: -7,  accent: '#FFDC26',              floatSec: 7.1, floatDel: 0.9 },
  { id: 's-12', kind: 'braces',   top: '70%',  side: 'right', offset: '2.4%', size: 44, rotate: 10,  accent: '#A6ECD3', ring: true,  floatSec: 7.9, floatDel: 1.7 },
  { id: 's-13', kind: 'terminal', top: '77%',  side: 'left',  offset: '2.4%', size: 50, rotate: -9,  accent: '#62D8F9',              floatSec: 6.6, floatDel: 0.2 },
  { id: 's-14', kind: 'code',     top: '83%',  side: 'right', offset: '2.6%', size: 52, rotate: 8,   accent: '#FFDC26',              floatSec: 7.3, floatDel: 1.2 },
  { id: 's-15', kind: 'browser',  top: '90%',  side: 'left',  offset: '2.0%', size: 56, rotate: 6,   accent: '#A6ECD3',              floatSec: 8.1, floatDel: 0.6 },
  { id: 's-16', kind: 'nodes',    top: '95%',  side: 'right', offset: '2.2%', size: 48, rotate: -10, accent: '#62D8F9', ring: true,  floatSec: 6.7, floatDel: 1.8 },
]

/* ─────────────────────────────────────────────────────────────
   STYLED LAYERS
───────────────────────────────────────────────────────────── */
const ambientBob = keyframes`
  0%, 100% { transform: translate3d(0, 0px, 0); }
  50%      { transform: translate3d(0, -9px, 0); }
`

const BackdropRoot = styled.div`
  position: relative;
  isolation: isolate;
  overflow-x: clip;
`

const ShapesLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: none;
  }
`

const ContentLayer = styled.div`
  position: relative;
  z-index: 1;
`

const ShapeAnchor = styled.div<{
  $top:    string
  $side:   'left' | 'right'
  $offset: string
}>`
  position: absolute;
  top: ${({ $top }) => $top};
  ${({ $side, $offset }) => `${$side}: ${$offset};`}
  pointer-events: none;
  user-select: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.xl}) {
    opacity: 0.72;
    transform: scale(0.84);
  }
`

const AmbientBob = styled.div<{ $sec: number; $delay: number }>`
  animation: ${ambientBob} ${({ $sec }) => $sec}s ease-in-out ${({ $delay }) => $delay}s infinite;
  will-change: transform;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const MotionShape = styled(motion.div)`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: transform, opacity;
`

const AccentLayer = styled(motion.div)`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`

const BaseLayer = styled(motion.div)`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`

const OrbitRing = styled(motion.svg)`
  position: absolute;
  inset: -18%;
  width: 136%;
  height: 136%;
  pointer-events: none;
`

/* ─────────────────────────────────────────────────────────────
   CRISP 2PX VECTOR ILLUSTRATIONS (OPTION 2 DESIGN)
───────────────────────────────────────────────────────────── */
function ShapeGraphic({
  kind,
  size,
  strokeColor,
  fillColor,
}: {
  kind:        ShapeKind
  size:        number
  strokeColor: string
  fillColor?:  string
}) {
  const sw = 2.2
  const fill = fillColor ?? 'none'

  switch (kind) {
    case 'code':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="40" height="28" rx="4" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <path d="M17 19L11 24L17 29" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31 19L37 24L31 29" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26 17L22 31" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      )

    case 'terminal':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="36" height="32" rx="6" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <path d="M14 19L21 24L14 29" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <line x1="24" y1="29" x2="34" y2="29" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      )

    case 'braces':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M18 9C14 9 13 11 13 14.5V19.5C13 22 11 23.5 9 24C11 24.5 13 26 13 28.5V33.5C13 37 14 39 18 39"
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30 9C34 9 35 11 35 14.5V19.5C35 22 37 23.5 39 24C37 24.5 35 26 35 28.5V33.5C35 37 34 39 30 39"
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="2.2" fill={fill !== 'none' ? strokeColor : 'none'} stroke={strokeColor} strokeWidth={1.8} />
        </svg>
      )

    case 'browser':
      return (
        <svg width={size} height={size} viewBox="0 0 56 44" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="50" height="36" rx="3" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <line x1="3" y1="13" x2="53" y2="13" stroke={strokeColor} strokeWidth={sw} />
          <circle cx="9.5" cy="8.5" r="1.5" fill={strokeColor} />
          <circle cx="14.5" cy="8.5" r="1.5" fill={strokeColor} />
          <circle cx="19.5" cy="8.5" r="1.5" fill={strokeColor} />
          <rect x="9" y="19" width="16" height="14" stroke={strokeColor} strokeWidth={1.8} />
          <line x1="30" y1="21" x2="46" y2="21" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
          <line x1="30" y1="27" x2="42" y2="27" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      )

    case 'nodes':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="24" y1="10" x2="38" y2="24" stroke={strokeColor} strokeWidth={sw} />
          <line x1="38" y1="24" x2="24" y2="38" stroke={strokeColor} strokeWidth={sw} />
          <line x1="24" y1="38" x2="10" y2="24" stroke={strokeColor} strokeWidth={sw} />
          <line x1="10" y1="24" x2="24" y2="10" stroke={strokeColor} strokeWidth={sw} />
          <circle cx="24" cy="10" r="3.5" fill={fill !== 'none' ? fill : '#FFFFFF'} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="38" cy="24" r="3.5" fill={fill !== 'none' ? fill : '#FFFFFF'} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="24" cy="38" r="3.5" fill={fill !== 'none' ? fill : '#FFFFFF'} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="10" cy="24" r="3.5" fill={fill !== 'none' ? fill : '#FFFFFF'} stroke={strokeColor} strokeWidth={sw} />
        </svg>
      )

    case 'git':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="16" y1="14" x2="16" y2="34" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M16 32C16 25 32 26 32 18" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="16" cy="11" r="4" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="16" cy="37" r="4" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="32" cy="14" r="4" fill={fill} stroke={strokeColor} strokeWidth={sw} />
        </svg>
      )
  }
}

/* ─────────────────────────────────────────────────────────────
   CURSOR-REACTIVE FLOATING SHAPE ITEM (60FPS MOTION VALUES)
───────────────────────────────────────────────────────────── */
type PointerSubscriber = (clientX: number, clientY: number, active: boolean) => void

const SPRING_CFG = { stiffness: 170, damping: 18, mass: 0.6 } as const
const PROXIMITY_RADIUS = 250

function FloatingShape({
  spec,
  strokeInk,
  isMono,
  reducedMotion,
  subscribe,
}: {
  spec:          ShapeSpec
  strokeInk:     string
  isMono:        boolean
  reducedMotion: boolean
  subscribe:     (fn: PointerSubscriber) => () => void
}) {
  const anchorRef = useRef<HTMLDivElement>(null)

  const targetX   = useMotionValue(0)
  const targetY   = useMotionValue(0)
  const targetRot = useMotionValue(spec.rotate)
  const targetProx = useMotionValue(0)

  const x    = useSpring(targetX, SPRING_CFG)
  const y    = useSpring(targetY, SPRING_CFG)
  const rot  = useSpring(targetRot, SPRING_CFG)
  const prox = useSpring(targetProx, SPRING_CFG)

  const baseOpacity   = useTransform(prox, [0, 1], [0.22, 0.96])
  const accentOpacity = useTransform(prox, [0, 1], [0, 0.95])
  const ringOpacity   = useTransform(prox, [0, 1], [0.16, 0.72])
  const scale         = useTransform(prox, [0, 1], [1, 1.14])

  useEffect(() => {
    if (reducedMotion) return

    const onPointerUpdate: PointerSubscriber = (px, py, active) => {
      const el = anchorRef.current
      if (!el || !active) {
        targetX.set(0)
        targetY.set(0)
        targetRot.set(spec.rotate)
        targetProx.set(0)
        return
      }

      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = cx - px
      const dy = cy - py
      const dist = Math.hypot(dx, dy)

      if (dist < PROXIMITY_RADIUS) {
        const strength = 1 - dist / PROXIMITY_RADIUS
        const eased = strength * strength
        const nx = dist > 0.001 ? dx / dist : 0
        const ny = dist > 0.001 ? dy / dist : 0
        const repelDist = 22 * eased

        targetX.set(nx * repelDist)
        targetY.set(ny * repelDist)
        targetRot.set(spec.rotate + nx * 16 * eased)
        targetProx.set(Math.min(1, strength * 1.15))
      } else {
        targetX.set(0)
        targetY.set(0)
        targetRot.set(spec.rotate)
        targetProx.set(0)
      }
    }

    return subscribe(onPointerUpdate)
  }, [reducedMotion, spec.rotate, subscribe, targetProx, targetRot, targetX, targetY])

  return (
    <ShapeAnchor
      ref={anchorRef}
      $top={spec.top}
      $side={spec.side}
      $offset={spec.offset}
    >
      <AmbientBob $sec={spec.floatSec} $delay={spec.floatDel}>
        <MotionShape style={{ x, y, rotate: rot, scale }}>
          {spec.ring && (
            <OrbitRing
              viewBox="0 0 80 80"
              fill="none"
              style={{ opacity: ringOpacity }}
              aria-hidden="true"
            >
              <circle
                cx="40"
                cy="40"
                r="36"
                stroke={strokeInk}
                strokeWidth="1.25"
                strokeDasharray="4 4"
              />
            </OrbitRing>
          )}

          {/* Offset Accent Highlight Layer revealed as cursor nears */}
          <AccentLayer
            style={{
              opacity: accentOpacity,
              transform: 'translate(3px, 3px)',
            }}
          >
            <ShapeGraphic
              kind={spec.kind}
              size={spec.size}
              strokeColor={isMono ? '#FFFFFF' : '#000000'}
              fillColor={spec.accent}
            />
          </AccentLayer>

          {/* Crisp Wireframe Outline Layer */}
          <BaseLayer style={{ opacity: baseOpacity }}>
            <ShapeGraphic
              kind={spec.kind}
              size={spec.size}
              strokeColor={strokeInk}
            />
          </BaseLayer>
        </MotionShape>
      </AmbientBob>
    </ShapeAnchor>
  )
}

/* ─────────────────────────────────────────────────────────────
   PUBLIC BACKDROP WRAPPER (POST-HERO SECTIONS ONLY)
───────────────────────────────────────────────────────────── */
export default function SectionsBackdrop({ children }: { children: ReactNode }) {
  const { isMonoTheme } = useAccent()
  const prefersReducedMotion = Boolean(useReducedMotion())
  const subscribersRef = useRef<Set<PointerSubscriber>>(new Set())
  const pointerRef = useRef({ x: -9999, y: -9999, active: false })
  const rafRef = useRef<number | null>(null)

  const subscribe = useCallback((fn: PointerSubscriber) => {
    subscribersRef.current.add(fn)
    return () => {
      subscribersRef.current.delete(fn)
    }
  }, [])

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer) return

    const flush = () => {
      rafRef.current = null
      const { x, y, active } = pointerRef.current
      subscribersRef.current.forEach(fn => fn(x, y, active))
    }

    const scheduleFlush = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(flush)
      }
    }

    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX
      pointerRef.current.y = e.clientY
      pointerRef.current.active = true
      scheduleFlush()
    }

    const onScroll = () => {
      if (pointerRef.current.active) {
        scheduleFlush()
      }
    }

    const onLeave = () => {
      pointerRef.current.active = false
      scheduleFlush()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [prefersReducedMotion])

  const strokeInk = isMonoTheme ? '#F0F0F0' : '#000000'

  return (
    <BackdropRoot>
      <ShapesLayer aria-hidden="true">
        {BACKDROP_SHAPES.map(spec => (
          <FloatingShape
            key={spec.id}
            spec={spec}
            strokeInk={strokeInk}
            isMono={isMonoTheme}
            reducedMotion={prefersReducedMotion}
            subscribe={subscribe}
          />
        ))}
      </ShapesLayer>

      <ContentLayer>{children}</ContentLayer>
    </BackdropRoot>
  )
}
