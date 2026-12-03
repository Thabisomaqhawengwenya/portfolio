import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react'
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
   14 CRISP CODING ILLUSTRATION TYPES
───────────────────────────────────────────────────────────── */
type ShapeKind =
  | 'code'
  | 'terminal'
  | 'braces'
  | 'browser'
  | 'nodes'
  | 'git'
  | 'database'
  | 'cpu'
  | 'bug'
  | 'api'
  | 'layers'
  | 'keycap'
  | 'folder'
  | 'cursor'

export type SectionDoodleVariant =
  | 'about'
  | 'journey'
  | 'skills'
  | 'projects'
  | 'certificates'
  | 'faq'
  | 'contact'

interface ShapeSpec {
  id:       string
  kind:     ShapeKind
  top:      string
  left?:    string
  right?:   string
  size:     number
  rotate:   number
  accent:   string
  ring?:    boolean
  floatSec: number
  floatDel: number
}

const BACKDROP_SHAPES: ShapeSpec[] = [
  { id: 's-01', kind: 'code',     top: '3%',   left:  '2.2%', size: 50, rotate: -10, accent: '#62D8F9', ring: true,  floatSec: 7.2, floatDel: 0.0 },
  { id: 's-02', kind: 'database', top: '6%',   right: '2.4%', size: 46, rotate: 8,   accent: '#FFDC26',              floatSec: 6.4, floatDel: 0.8 },
  { id: 's-03', kind: 'braces',   top: '13%',  left:  '3.4%', size: 44, rotate: 6,   accent: '#A6ECD3',              floatSec: 8.0, floatDel: 1.4 },
  { id: 's-04', kind: 'cpu',      top: '18%',  right: '2.0%', size: 50, rotate: -12, accent: '#62D8F9', ring: true,  floatSec: 7.5, floatDel: 0.4 },
  { id: 's-05', kind: 'browser',  top: '25%',  left:  '1.8%', size: 56, rotate: -6,  accent: '#FFDC26',              floatSec: 6.8, floatDel: 1.9 },
  { id: 's-06', kind: 'git',      top: '31%',  right: '3.2%', size: 46, rotate: 11,  accent: '#A6ECD3',              floatSec: 7.8, floatDel: 0.5 },
  { id: 's-07', kind: 'terminal', top: '38%',  left:  '2.6%', size: 48, rotate: 9,   accent: '#FF689B',              floatSec: 6.2, floatDel: 1.1 },
  { id: 's-08', kind: 'api',      top: '44%',  right: '2.2%', size: 52, rotate: -8,  accent: '#FFDC26', ring: true,  floatSec: 7.4, floatDel: 2.0 },
  { id: 's-09', kind: 'layers',   top: '51%',  left:  '2.0%', size: 48, rotate: -11, accent: '#A6ECD3',              floatSec: 8.2, floatDel: 0.3 },
  { id: 's-10', kind: 'keycap',   top: '57%',  right: '2.6%', size: 50, rotate: 7,   accent: '#62D8F9',              floatSec: 6.9, floatDel: 1.5 },
  { id: 's-11', kind: 'bug',      top: '64%',  left:  '3.2%', size: 46, rotate: -7,  accent: '#FFDC26',              floatSec: 7.1, floatDel: 0.9 },
  { id: 's-12', kind: 'folder',   top: '70%',  right: '2.4%', size: 48, rotate: 10,  accent: '#A6ECD3', ring: true,  floatSec: 7.9, floatDel: 1.7 },
  { id: 's-13', kind: 'nodes',    top: '77%',  left:  '2.2%', size: 48, rotate: -9,  accent: '#62D8F9',              floatSec: 6.6, floatDel: 0.2 },
  { id: 's-14', kind: 'cursor',   top: '83%',  right: '2.6%', size: 46, rotate: 8,   accent: '#FF689B',              floatSec: 7.3, floatDel: 1.2 },
  { id: 's-15', kind: 'browser',  top: '90%',  left:  '2.0%', size: 54, rotate: 6,   accent: '#A6ECD3',              floatSec: 8.1, floatDel: 0.6 },
  { id: 's-16', kind: 'terminal', top: '95%',  right: '2.2%', size: 48, rotate: -10, accent: '#62D8F9', ring: true,  floatSec: 6.7, floatDel: 1.8 },
]

/* Curated header-zone constellations inside each post-Hero section */
const SECTION_CONSTELLATIONS: Record<SectionDoodleVariant, ShapeSpec[]> = {
  about: [
    { id: 'ab-1', kind: 'code',     top: '4px',   right: '28%', size: 54, rotate: -9,  accent: '#FFDC26', ring: true, floatSec: 7.0, floatDel: 0.1 },
    { id: 'ab-2', kind: 'layers',   top: '84px',  right: '18%', size: 46, rotate: 11,  accent: '#62D8F9',             floatSec: 6.4, floatDel: 0.9 },
    { id: 'ab-3', kind: 'keycap',   top: '18px',  right: '5%',  size: 50, rotate: -6,  accent: '#A6ECD3',             floatSec: 7.8, floatDel: 1.5 },
    { id: 'ab-4', kind: 'braces',   top: '112px', right: '2%',  size: 44, rotate: 14,  accent: '#FF689B',             floatSec: 6.9, floatDel: 0.4 },
  ],
  journey: [
    { id: 'jn-1', kind: 'git',      top: '6px',   right: '27%', size: 52, rotate: -8,  accent: '#FFDC26', ring: true, floatSec: 7.3, floatDel: 0.2 },
    { id: 'jn-2', kind: 'terminal', top: '98px',  right: '16%', size: 48, rotate: 9,   accent: '#62D8F9',             floatSec: 6.5, floatDel: 1.1 },
    { id: 'jn-3', kind: 'folder',   top: '14px',  right: '4%',  size: 50, rotate: -11, accent: '#A6ECD3',             floatSec: 7.6, floatDel: 0.6 },
    { id: 'jn-4', kind: 'nodes',    top: '118px', right: '2%',  size: 46, rotate: 12,  accent: '#FFDC26', ring: true, floatSec: 8.1, floatDel: 1.7 },
  ],
  skills: [
    { id: 'sk-1', kind: 'cpu',      top: '2px',   right: '26%', size: 54, rotate: -10, accent: '#62D8F9', ring: true, floatSec: 6.8, floatDel: 0.3 },
    { id: 'sk-2', kind: 'database', top: '86px',  right: '15%', size: 48, rotate: 8,   accent: '#A6ECD3',             floatSec: 7.4, floatDel: 1.2 },
    { id: 'sk-3', kind: 'api',      top: '12px',  right: '3%',  size: 52, rotate: 10,  accent: '#FFDC26',             floatSec: 6.3, floatDel: 0.7 },
    { id: 'sk-4', kind: 'bug',      top: '104px', right: '1%',  size: 44, rotate: -12, accent: '#FF689B',             floatSec: 7.9, floatDel: 1.8 },
  ],
  projects: [
    { id: 'pr-1', kind: 'browser',  top: '0px',   right: '27%', size: 58, rotate: -7,  accent: '#FFDC26', ring: true, floatSec: 7.1, floatDel: 0.0 },
    { id: 'pr-2', kind: 'cursor',   top: '88px',  right: '17%', size: 46, rotate: 12,  accent: '#62D8F9',             floatSec: 6.6, floatDel: 1.0 },
    { id: 'pr-3', kind: 'code',     top: '16px',  right: '4%',  size: 50, rotate: 9,   accent: '#A6ECD3',             floatSec: 7.7, floatDel: 1.6 },
    { id: 'pr-4', kind: 'layers',   top: '102px', right: '2%',  size: 46, rotate: -10, accent: '#FF689B',             floatSec: 6.9, floatDel: 0.5 },
  ],
  certificates: [
    { id: 'ct-1', kind: 'keycap',   top: '4px',   right: '26%', size: 50, rotate: -8,  accent: '#A6ECD3', ring: true, floatSec: 7.4, floatDel: 0.4 },
    { id: 'ct-2', kind: 'git',      top: '86px',  right: '15%', size: 46, rotate: 10,  accent: '#FFDC26',             floatSec: 6.7, floatDel: 1.3 },
    { id: 'ct-3', kind: 'terminal', top: '14px',  right: '3%',  size: 50, rotate: -10, accent: '#62D8F9',             floatSec: 7.9, floatDel: 0.8 },
  ],
  faq: [
    { id: 'fq-1', kind: 'braces',   top: '10px',  left:  '2%',  size: 46, rotate: -12, accent: '#62D8F9',             floatSec: 7.2, floatDel: 0.2 },
    { id: 'fq-2', kind: 'bug',      top: '108px', left:  '8%',  size: 42, rotate: 10,  accent: '#FFDC26', ring: true, floatSec: 6.5, floatDel: 1.4 },
    { id: 'fq-3', kind: 'api',      top: '12px',  right: '3%',  size: 48, rotate: 9,   accent: '#A6ECD3', ring: true, floatSec: 7.6, floatDel: 0.6 },
    { id: 'fq-4', kind: 'cursor',   top: '106px', right: '8%',  size: 44, rotate: -10, accent: '#FF689B',             floatSec: 6.8, floatDel: 1.7 },
  ],
  contact: [
    { id: 'cn-1', kind: 'api',      top: '6px',   right: '26%', size: 52, rotate: -9,  accent: '#62D8F9', ring: true, floatSec: 7.0, floatDel: 0.3 },
    { id: 'cn-2', kind: 'folder',   top: '90px',  right: '15%', size: 48, rotate: 8,   accent: '#FFDC26',             floatSec: 6.4, floatDel: 1.1 },
    { id: 'cn-3', kind: 'nodes',    top: '12px',  right: '3%',  size: 50, rotate: -11, accent: '#A6ECD3',             floatSec: 7.8, floatDel: 0.7 },
    { id: 'cn-4', kind: 'terminal', top: '102px', right: '2%',  size: 46, rotate: 12,  accent: '#FF689B',             floatSec: 6.9, floatDel: 1.6 },
  ],
}

/* ─────────────────────────────────────────────────────────────
   SHARED POINTER CONTEXT
───────────────────────────────────────────────────────────── */
type PointerSubscriber = (clientX: number, clientY: number, active: boolean) => void

interface BackdropCtxValue {
  subscribe:     (fn: PointerSubscriber) => () => void
  strokeInk:     string
  isMono:        boolean
  reducedMotion: boolean
}

const BackdropContext = createContext<BackdropCtxValue | null>(null)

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

const SectionConstellationLayer = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 210px;
  z-index: 0;
  pointer-events: none;

  @media (max-width: 960px) {
    display: none;
  }
`

const ShapeAnchor = styled.div<{
  $top:    string
  $left?:  string
  $right?: string
}>`
  position: absolute;
  top: ${({ $top }) => $top};
  ${({ $left }) => ($left ? `left: ${$left};` : '')}
  ${({ $right }) => ($right ? `right: ${$right};` : '')}
  pointer-events: none;
  user-select: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.xl}) {
    opacity: 0.78;
    transform: scale(0.86);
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
   CRISP 2PX VECTOR CODING ILLUSTRATIONS (14 TYPES)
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
  const dotFill = fillColor && fillColor !== 'none' ? fillColor : '#FFFFFF'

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
          <circle cx="24" cy="24" r="2.4" fill={fill !== 'none' ? fill : 'none'} stroke={strokeColor} strokeWidth={1.9} />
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
          <circle cx="24" cy="10" r="3.5" fill={dotFill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="38" cy="24" r="3.5" fill={dotFill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="24" cy="38" r="3.5" fill={dotFill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="10" cy="24" r="3.5" fill={dotFill} stroke={strokeColor} strokeWidth={sw} />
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

    case 'database':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M10 13V35C10 38.3137 16.268 41 24 41C31.732 41 38 38.3137 38 35V13"
            fill={fill}
            stroke={strokeColor}
            strokeWidth={sw}
          />
          <ellipse cx="24" cy="13" rx="14" ry="5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <path d="M10 24C10 26.7614 16.268 29 24 29C31.732 29 38 26.7614 38 24" stroke={strokeColor} strokeWidth={sw} />
        </svg>
      )

    case 'cpu':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="13" y="13" width="22" height="22" rx="3" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <rect x="19" y="19" width="10" height="10" rx="1.5" stroke={strokeColor} strokeWidth={1.8} />
          <path d="M19 6V13M29 6V13M19 35V42M29 35V42M6 19H13M6 29H13M35 19H42M35 29H42" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      )

    case 'bug':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="15" y="15" width="18" height="22" rx="9" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <line x1="15" y1="22" x2="33" y2="22" stroke={strokeColor} strokeWidth={sw} />
          <line x1="24" y1="22" x2="24" y2="37" stroke={strokeColor} strokeWidth={1.8} />
          <path d="M18 11L21 15M30 11L27 15" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M8 20H15M7 27H15M9 34L16 32M40 20H33M41 27H33M39 34L32 32" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      )

    case 'api':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="36" height="28" rx="4" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <path d="M15 19H31L26 14" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M33 29H17L22 34" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'layers':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon points="24,8 41,17 24,26 7,17" fill={fill} stroke={strokeColor} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M7 24L24 33L41 24" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 31L24 40L41 31" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'keycap':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="7" y="7" width="34" height="34" rx="5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <rect x="12" y="11" width="24" height="22" rx="3" stroke={strokeColor} strokeWidth={1.8} />
          <path d="M21 18L17 22L21 26M27 18L31 22L27 26" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'folder':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M6 13C6 11.3431 7.34315 10 9 10H19L23 14H39C40.6569 14 42 15.3431 42 17V36C42 37.6569 40.6569 39 39 39H9C7.34315 39 6 37.6569 6 36V13Z"
            fill={fill}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M20 23L16 27L20 31M28 23L32 27L28 31" stroke={strokeColor} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'cursor':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon
            points="12,8 37,22 25,26 20,38"
            fill={fill}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <line x1="25" y1="26" x2="36" y2="37" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <line x1="36" y1="10" x2="41" y2="7" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      )
  }
}

/* ─────────────────────────────────────────────────────────────
   CURSOR-REACTIVE FLOATING SHAPE ITEM (60FPS MOTION VALUES)
───────────────────────────────────────────────────────────── */
const SPRING_CFG = { stiffness: 170, damping: 18, mass: 0.6 } as const
const PROXIMITY_RADIUS = 260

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

  const targetX    = useMotionValue(0)
  const targetY    = useMotionValue(0)
  const targetRot  = useMotionValue(spec.rotate)
  const targetProx = useMotionValue(0)

  const x    = useSpring(targetX, SPRING_CFG)
  const y    = useSpring(targetY, SPRING_CFG)
  const rot  = useSpring(targetRot, SPRING_CFG)
  const prox = useSpring(targetProx, SPRING_CFG)

  const baseOpacity   = useTransform(prox, [0, 1], [0.26, 0.98])
  const accentOpacity = useTransform(prox, [0, 1], [0, 0.96])
  const ringOpacity   = useTransform(prox, [0, 1], [0.18, 0.78])
  const scale         = useTransform(prox, [0, 1], [1, 1.15])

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
      $left={spec.left}
      $right={spec.right}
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
   IN-SECTION HEADER DOODLES CONSTELLATION
───────────────────────────────────────────────────────────── */
export function SectionDoodles({ variant }: { variant: SectionDoodleVariant }) {
  const ctx = useContext(BackdropContext)
  if (!ctx) return null

  const items = SECTION_CONSTELLATIONS[variant]
  return (
    <SectionConstellationLayer aria-hidden="true">
      {items.map(spec => (
        <FloatingShape
          key={spec.id}
          spec={spec}
          strokeInk={ctx.strokeInk}
          isMono={ctx.isMono}
          reducedMotion={ctx.reducedMotion}
          subscribe={ctx.subscribe}
        />
      ))}
    </SectionConstellationLayer>
  )
}

/* ─────────────────────────────────────────────────────────────
   PUBLIC BACKDROP WRAPPER (POST-HERO SECTIONS ONLY)
───────────────────────────────────────────────────────────── */
export default function SectionsBackdrop({ children }: { children: ReactNode }) {
  const { isMonoTheme } = useAccent()
  const reducedMotion = Boolean(useReducedMotion())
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
    if (reducedMotion || typeof window === 'undefined') return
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
  }, [reducedMotion])

  const strokeInk = isMonoTheme ? '#F0F0F0' : '#000000'
  const ctxValue = useMemo<BackdropCtxValue>(() => ({
    subscribe,
    strokeInk,
    isMono: isMonoTheme,
    reducedMotion,
  }), [subscribe, strokeInk, isMonoTheme, reducedMotion])

  return (
    <BackdropContext.Provider value={ctxValue}>
      <BackdropRoot>
        <ShapesLayer aria-hidden="true">
          {BACKDROP_SHAPES.map(spec => (
            <FloatingShape
              key={spec.id}
              spec={spec}
              strokeInk={strokeInk}
              isMono={isMonoTheme}
              reducedMotion={reducedMotion}
              subscribe={subscribe}
            />
          ))}
        </ShapesLayer>

        <ContentLayer>{children}</ContentLayer>
      </BackdropRoot>
    </BackdropContext.Provider>
  )
}
