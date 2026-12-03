import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react'
import styled from 'styled-components'
import { useReducedMotion } from 'framer-motion'
import { useAccent } from '../../styles/ThemeContext'

/* ─────────────────────────────────────────────────────────────
   28 CRISP CODING & DEVELOPER ILLUSTRATION TYPES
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
  | 'component'
  | 'devices'
  | 'grid'
  | 'inspect'
  | 'arrowFn'
  | 'array'
  | 'tree'
  | 'pullRequest'
  | 'server'
  | 'cloud'
  | 'package'
  | 'lock'
  | 'rocket'
  | 'coffee'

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
  xPct:     number
  yPct:     number
  size:     number
  rotate:   number
  vx:       number
  vy:       number
  vRot:     number
  waveAmp:  number
  waveFreq: number
  phase:    number
  accent:   string
  ring?:    boolean
}

interface PointerState {
  x:      number
  y:      number
  active: boolean
}

/* 28 shapes (one of every type) roaming and bouncing across the entire post-Hero canvas */
const BACKDROP_SHAPES: ShapeSpec[] = [
  { id: 's-01', kind: 'code',        xPct: 6,  yPct: 2,  size: 48, rotate: -10, vx:  24, vy:  7, vRot:  4.2, waveAmp: 10, waveFreq: 0.45, phase: 0.2, accent: '#62D8F9', ring: true },
  { id: 's-02', kind: 'component',   xPct: 78, yPct: 5,  size: 46, rotate: 8,   vx: -21, vy:  6, vRot: -3.8, waveAmp:  9, waveFreq: 0.50, phase: 1.0, accent: '#FFDC26' },
  { id: 's-03', kind: 'database',    xPct: 36, yPct: 9,  size: 46, rotate: 6,   vx:  27, vy: -7, vRot:  4.6, waveAmp: 11, waveFreq: 0.42, phase: 1.9, accent: '#A6ECD3' },
  { id: 's-04', kind: 'devices',     xPct: 90, yPct: 12, size: 50, rotate: -9,  vx: -24, vy:  8, vRot: -4.1, waveAmp: 10, waveFreq: 0.56, phase: 0.6, accent: '#FF689B' },
  { id: 's-05', kind: 'braces',      xPct: 18, yPct: 16, size: 44, rotate: 7,   vx:  29, vy: -8, vRot:  5.0, waveAmp: 12, waveFreq: 0.40, phase: 2.3, accent: '#62D8F9' },
  { id: 's-06', kind: 'grid',        xPct: 64, yPct: 19, size: 46, rotate: -11, vx: -19, vy:  7, vRot: -3.4, waveAmp:  9, waveFreq: 0.48, phase: 1.4, accent: '#FFDC26', ring: true },
  { id: 's-07', kind: 'cpu',         xPct: 48, yPct: 23, size: 48, rotate: -12, vx:  26, vy:  9, vRot:  4.8, waveAmp: 11, waveFreq: 0.60, phase: 0.8, accent: '#A6ECD3' },
  { id: 's-08', kind: 'inspect',     xPct: 86, yPct: 26, size: 48, rotate: 9,   vx: -28, vy: -6, vRot: -4.4, waveAmp: 10, waveFreq: 0.52, phase: 2.7, accent: '#62D8F9' },
  { id: 's-09', kind: 'browser',     xPct: 12, yPct: 30, size: 52, rotate: -6,  vx:  20, vy: -7, vRot:  2.9, waveAmp:  8, waveFreq: 0.38, phase: 1.7, accent: '#FFDC26' },
  { id: 's-10', kind: 'arrowFn',     xPct: 72, yPct: 33, size: 46, rotate: 10,  vx: -23, vy:  8, vRot: -5.1, waveAmp: 12, waveFreq: 0.55, phase: 0.3, accent: '#FF689B', ring: true },
  { id: 's-11', kind: 'git',         xPct: 31, yPct: 37, size: 46, rotate: 11,  vx:  25, vy:  8, vRot:  5.4, waveAmp: 13, waveFreq: 0.54, phase: 2.9, accent: '#A6ECD3' },
  { id: 's-12', kind: 'array',       xPct: 91, yPct: 40, size: 46, rotate: -8,  vx: -30, vy: -9, vRot: -3.9, waveAmp:  9, waveFreq: 0.46, phase: 1.1, accent: '#62D8F9' },
  { id: 's-13', kind: 'terminal',    xPct: 54, yPct: 44, size: 48, rotate: 9,   vx:  31, vy: -6, vRot:  3.9, waveAmp: 10, waveFreq: 0.48, phase: 0.4, accent: '#FF689B' },
  { id: 's-14', kind: 'tree',        xPct: 16, yPct: 47, size: 48, rotate: -7,  vx: -18, vy:  9, vRot: -3.3, waveAmp: 11, waveFreq: 0.61, phase: 2.1, accent: '#FFDC26' },
  { id: 's-15', kind: 'api',         xPct: 82, yPct: 51, size: 50, rotate: -8,  vx: -22, vy: 10, vRot: -3.1, waveAmp: 14, waveFreq: 0.64, phase: 1.5, accent: '#FFDC26', ring: true },
  { id: 's-16', kind: 'pullRequest', xPct: 40, yPct: 54, size: 48, rotate: 8,   vx:  24, vy: -7, vRot:  4.5, waveAmp: 10, waveFreq: 0.43, phase: 2.6, accent: '#A6ECD3' },
  { id: 's-17', kind: 'layers',      xPct: 10, yPct: 58, size: 48, rotate: -11, vx:  25, vy: -9, vRot:  4.6, waveAmp:  9, waveFreq: 0.42, phase: 2.5, accent: '#A6ECD3' },
  { id: 's-18', kind: 'server',      xPct: 68, yPct: 61, size: 48, rotate: 6,   vx: -27, vy:  7, vRot: -4.2, waveAmp: 11, waveFreq: 0.51, phase: 0.9, accent: '#62D8F9' },
  { id: 's-19', kind: 'keycap',      xPct: 58, yPct: 65, size: 48, rotate: 7,   vx: -29, vy:  7, vRot: -4.0, waveAmp: 11, waveFreq: 0.50, phase: 1.2, accent: '#62D8F9' },
  { id: 's-20', kind: 'cloud',       xPct: 26, yPct: 68, size: 50, rotate: -9,  vx:  21, vy: 10, vRot:  3.6, waveAmp: 12, waveFreq: 0.59, phase: 2.8, accent: '#FFDC26', ring: true },
  { id: 's-21', kind: 'bug',         xPct: 88, yPct: 72, size: 46, rotate: -7,  vx: -22, vy: 11, vRot: -5.6, waveAmp: 12, waveFreq: 0.70, phase: 3.1, accent: '#FF689B' },
  { id: 's-22', kind: 'package',     xPct: 44, yPct: 75, size: 48, rotate: 11,  vx:  26, vy: -8, vRot:  4.3, waveAmp:  9, waveFreq: 0.47, phase: 0.5, accent: '#A6ECD3' },
  { id: 's-23', kind: 'folder',      xPct: 92, yPct: 79, size: 48, rotate: 10,  vx: -18, vy: -8, vRot: -2.9, waveAmp:  8, waveFreq: 0.36, phase: 1.3, accent: '#A6ECD3', ring: true },
  { id: 's-24', kind: 'lock',        xPct: 14, yPct: 82, size: 46, rotate: -10, vx:  23, vy:  8, vRot:  3.7, waveAmp: 10, waveFreq: 0.53, phase: 2.0, accent: '#62D8F9' },
  { id: 's-25', kind: 'nodes',       xPct: 38, yPct: 86, size: 48, rotate: -9,  vx:  27, vy:  6, vRot:  3.7, waveAmp: 13, waveFreq: 0.58, phase: 2.2, accent: '#62D8F9' },
  { id: 's-26', kind: 'rocket',      xPct: 74, yPct: 89, size: 48, rotate: 14,  vx: -31, vy: -9, vRot: -4.9, waveAmp: 11, waveFreq: 0.63, phase: 0.7, accent: '#FFDC26', ring: true },
  { id: 's-27', kind: 'cursor',      xPct: 60, yPct: 93, size: 46, rotate: 8,   vx: -28, vy: -9, vRot: -5.2, waveAmp: 10, waveFreq: 0.66, phase: 1.6, accent: '#FF689B' },
  { id: 's-28', kind: 'coffee',      xPct: 22, yPct: 97, size: 48, rotate: -6,  vx:  20, vy:  7, vRot:  3.5, waveAmp:  9, waveFreq: 0.44, phase: 2.4, accent: '#A6ECD3' },
]

/* Full-width roaming constellations bouncing inside each post-Hero section header */
const SECTION_CONSTELLATIONS: Record<SectionDoodleVariant, ShapeSpec[]> = {
  about: [
    { id: 'ab-1', kind: 'code',      xPct: 8,  yPct: 26, size: 52, rotate: -9,  vx:  24, vy:  7, vRot:  4.2, waveAmp:  8, waveFreq: 0.48, phase: 0.2, accent: '#FFDC26', ring: true },
    { id: 'ab-2', kind: 'coffee',    xPct: 29, yPct: 58, size: 46, rotate: 11,  vx: -20, vy: -8, vRot: -3.8, waveAmp: 10, waveFreq: 0.55, phase: 1.3, accent: '#62D8F9' },
    { id: 'ab-3', kind: 'component', xPct: 50, yPct: 20, size: 48, rotate: -6,  vx:  28, vy:  9, vRot:  3.1, waveAmp:  7, waveFreq: 0.42, phase: 2.4, accent: '#A6ECD3' },
    { id: 'ab-4', kind: 'layers',    xPct: 72, yPct: 62, size: 44, rotate: 14,  vx: -26, vy:  6, vRot: -5.0, waveAmp:  9, waveFreq: 0.62, phase: 0.8, accent: '#FF689B' },
    { id: 'ab-5', kind: 'cursor',    xPct: 89, yPct: 34, size: 46, rotate: -11, vx: -19, vy: -7, vRot:  4.5, waveAmp: 11, waveFreq: 0.50, phase: 1.9, accent: '#62D8F9', ring: true },
  ],
  journey: [
    { id: 'jn-1', kind: 'git',         xPct: 10, yPct: 30, size: 50, rotate: -8,  vx:  22, vy:  8, vRot: -3.6, waveAmp:  9, waveFreq: 0.44, phase: 0.5, accent: '#FFDC26', ring: true },
    { id: 'jn-2', kind: 'pullRequest', xPct: 31, yPct: 64, size: 46, rotate: 9,   vx:  29, vy: -7, vRot:  4.4, waveAmp:  8, waveFreq: 0.58, phase: 1.6, accent: '#62D8F9' },
    { id: 'jn-3', kind: 'rocket',      xPct: 52, yPct: 22, size: 48, rotate: -11, vx: -23, vy:  9, vRot: -4.1, waveAmp: 10, waveFreq: 0.51, phase: 2.7, accent: '#A6ECD3' },
    { id: 'jn-4', kind: 'terminal',    xPct: 73, yPct: 56, size: 46, rotate: 12,  vx: -27, vy: -6, vRot:  5.2, waveAmp:  7, waveFreq: 0.65, phase: 0.9, accent: '#FFDC26', ring: true },
    { id: 'jn-5', kind: 'folder',      xPct: 88, yPct: 28, size: 46, rotate: -7,  vx:  19, vy:  7, vRot: -3.2, waveAmp: 11, waveFreq: 0.47, phase: 2.0, accent: '#FF689B' },
  ],
  skills: [
    { id: 'sk-1', kind: 'cpu',      xPct: 9,  yPct: 24, size: 52, rotate: -10, vx: -21, vy:  8, vRot:  4.0, waveAmp:  9, waveFreq: 0.52, phase: 0.4, accent: '#62D8F9', ring: true },
    { id: 'sk-2', kind: 'database', xPct: 27, yPct: 60, size: 46, rotate: 8,   vx:  26, vy: -9, vRot: -3.4, waveAmp:  8, waveFreq: 0.46, phase: 1.5, accent: '#A6ECD3' },
    { id: 'sk-3', kind: 'grid',     xPct: 49, yPct: 26, size: 48, rotate: 10,  vx: -28, vy:  7, vRot:  4.8, waveAmp: 10, waveFreq: 0.60, phase: 2.6, accent: '#FFDC26' },
    { id: 'sk-4', kind: 'arrowFn',  xPct: 69, yPct: 64, size: 46, rotate: -12, vx:  21, vy: -6, vRot: -5.5, waveAmp:  9, waveFreq: 0.68, phase: 1.0, accent: '#FF689B' },
    { id: 'sk-5', kind: 'array',    xPct: 88, yPct: 32, size: 46, rotate: 7,   vx: -24, vy:  8, vRot:  3.6, waveAmp:  8, waveFreq: 0.41, phase: 2.1, accent: '#62D8F9' },
  ],
  projects: [
    { id: 'pr-1', kind: 'browser', xPct: 7,  yPct: 22, size: 52, rotate: -7,  vx:  25, vy:  6, vRot:  3.3, waveAmp:  8, waveFreq: 0.45, phase: 0.1, accent: '#FFDC26', ring: true },
    { id: 'pr-2', kind: 'devices', xPct: 29, yPct: 60, size: 48, rotate: 12,  vx: -22, vy: -8, vRot: -4.9, waveAmp: 10, waveFreq: 0.57, phase: 1.4, accent: '#62D8F9' },
    { id: 'pr-3', kind: 'package', xPct: 48, yPct: 28, size: 48, rotate: 9,   vx:  30, vy:  8, vRot:  4.1, waveAmp:  9, waveFreq: 0.49, phase: 2.3, accent: '#A6ECD3' },
    { id: 'pr-4', kind: 'inspect', xPct: 71, yPct: 58, size: 46, rotate: -10, vx: -27, vy: -7, vRot: -3.7, waveAmp: 11, waveFreq: 0.63, phase: 0.7, accent: '#FF689B' },
    { id: 'pr-5', kind: 'nodes',   xPct: 90, yPct: 26, size: 46, rotate: 11,  vx:  20, vy:  9, vRot:  4.6, waveAmp:  8, waveFreq: 0.53, phase: 1.8, accent: '#FFDC26' },
  ],
  certificates: [
    { id: 'ct-1', kind: 'lock',   xPct: 11, yPct: 26, size: 48, rotate: -8,  vx: -23, vy:  7, vRot:  3.9, waveAmp:  9, waveFreq: 0.50, phase: 0.3, accent: '#A6ECD3', ring: true },
    { id: 'ct-2', kind: 'tree',   xPct: 33, yPct: 62, size: 48, rotate: 10,  vx:  27, vy: -8, vRot: -4.3, waveAmp:  8, waveFreq: 0.56, phase: 1.7, accent: '#FFDC26' },
    { id: 'ct-3', kind: 'keycap', xPct: 55, yPct: 22, size: 48, rotate: -10, vx: -19, vy:  9, vRot:  3.5, waveAmp: 10, waveFreq: 0.43, phase: 2.8, accent: '#62D8F9' },
    { id: 'ct-4', kind: 'cloud',  xPct: 75, yPct: 58, size: 50, rotate: 12,  vx:  24, vy: -6, vRot: -5.1, waveAmp:  9, waveFreq: 0.64, phase: 0.9, accent: '#FF689B' },
    { id: 'ct-5', kind: 'server', xPct: 90, yPct: 30, size: 46, rotate: -6,  vx: -28, vy:  7, vRot:  4.2, waveAmp:  8, waveFreq: 0.48, phase: 2.0, accent: '#A6ECD3' },
  ],
  faq: [
    { id: 'fq-1', kind: 'braces',  xPct: 8,  yPct: 28, size: 46, rotate: -12, vx:  23, vy:  8, vRot:  4.7, waveAmp:  9, waveFreq: 0.51, phase: 0.4, accent: '#62D8F9' },
    { id: 'fq-2', kind: 'bug',     xPct: 26, yPct: 62, size: 44, rotate: 10,  vx: -26, vy: -7, vRot: -4.2, waveAmp: 10, waveFreq: 0.61, phase: 1.5, accent: '#FFDC26', ring: true },
    { id: 'fq-3', kind: 'inspect', xPct: 49, yPct: 24, size: 46, rotate: -8,  vx:  20, vy:  9, vRot:  3.4, waveAmp:  8, waveFreq: 0.44, phase: 2.5, accent: '#FF689B' },
    { id: 'fq-4', kind: 'arrowFn', xPct: 71, yPct: 58, size: 46, rotate: 9,   vx: -22, vy: -8, vRot: -3.9, waveAmp: 11, waveFreq: 0.54, phase: 0.8, accent: '#A6ECD3', ring: true },
    { id: 'fq-5', kind: 'coffee',  xPct: 89, yPct: 26, size: 46, rotate: -10, vx:  28, vy:  6, vRot:  5.0, waveAmp:  9, waveFreq: 0.66, phase: 1.9, accent: '#FFDC26' },
  ],
  contact: [
    { id: 'cn-1', kind: 'api',     xPct: 9,  yPct: 26, size: 50, rotate: -9,  vx:  26, vy:  7, vRot:  4.1, waveAmp:  9, waveFreq: 0.49, phase: 0.2, accent: '#62D8F9', ring: true },
    { id: 'cn-2', kind: 'cloud',   xPct: 28, yPct: 60, size: 48, rotate: 8,   vx: -21, vy: -8, vRot: -3.6, waveAmp: 10, waveFreq: 0.55, phase: 1.4, accent: '#FFDC26' },
    { id: 'cn-3', kind: 'rocket',  xPct: 48, yPct: 22, size: 48, rotate: -11, vx:  29, vy:  8, vRot:  4.8, waveAmp:  8, waveFreq: 0.46, phase: 2.3, accent: '#A6ECD3' },
    { id: 'cn-4', kind: 'devices', xPct: 70, yPct: 58, size: 48, rotate: 12,  vx: -25, vy: -7, vRot: -4.4, waveAmp:  9, waveFreq: 0.61, phase: 0.9, accent: '#FF689B' },
    { id: 'cn-5', kind: 'server',  xPct: 88, yPct: 30, size: 48, rotate: -7,  vx: -19, vy:  9, vRot:  3.8, waveAmp: 10, waveFreq: 0.52, phase: 2.1, accent: '#FFDC26', ring: true },
  ],
}

/* ─────────────────────────────────────────────────────────────
   SHARED POINTER CONTEXT (ZERO RE-RENDERS)
───────────────────────────────────────────────────────────── */
interface BackdropCtxValue {
  pointerRef:    MutableRefObject<PointerState>
  strokeInk:     string
  isMono:        boolean
  reducedMotion: boolean
}

const BackdropContext = createContext<BackdropCtxValue | null>(null)

/* ─────────────────────────────────────────────────────────────
   STYLED LAYERS
───────────────────────────────────────────────────────────── */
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
    opacity: 0.72;
  }
`

const ContentLayer = styled.div`
  position: relative;
  z-index: 1;
`

const SectionConstellationLayer = styled.div`
  position: absolute;
  top: -28px;
  left: 0;
  right: 0;
  height: 245px;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;

  @media (max-width: 768px) {
    opacity: 0.78;
  }
`

const RoamingMover = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  user-select: none;
  will-change: transform;
  transform-origin: center center;
`

const ShapeInner = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
`

const AccentLayer = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: 0;
  transform: translate(3px, 3px);
  will-change: opacity;
`

const BaseLayer = styled.div<{ $restOpacity: number }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: ${({ $restOpacity }) => $restOpacity};
  will-change: opacity;
`

const OrbitRing = styled.svg`
  position: absolute;
  inset: -18%;
  width: 136%;
  height: 136%;
  pointer-events: none;
  opacity: 0.14;
  will-change: opacity;
`

/* ─────────────────────────────────────────────────────────────
   CRISP 2PX VECTOR CODING ILLUSTRATIONS (28 TYPES)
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

    case 'component':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon points="24,6 31,13 24,20 17,13" fill={fill} stroke={strokeColor} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points="35,17 42,24 35,31 28,24" fill={fill} stroke={strokeColor} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points="24,28 31,35 24,42 17,35" fill={fill} stroke={strokeColor} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points="13,17 20,24 13,31 6,24" fill={fill} stroke={strokeColor} strokeWidth={sw} strokeLinejoin="round" />
        </svg>
      )

    case 'devices':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="24" height="20" rx="2.5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <path d="M12 30V36M20 30V36M9 36H23" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <rect x="31" y="14" width="13" height="24" rx="2.5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <line x1="35.5" y1="34" x2="39.5" y2="34" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      )

    case 'grid':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="6" width="36" height="36" rx="3" stroke={strokeColor} strokeWidth={sw} />
          <rect x="10.5" y="10.5" width="15" height="11" rx="1.5" fill={fill} stroke={strokeColor} strokeWidth={1.9} />
          <rect x="29.5" y="10.5" width="8" height="27" rx="1.5" stroke={strokeColor} strokeWidth={1.9} />
          <rect x="10.5" y="25.5" width="15" height="12" rx="1.5" stroke={strokeColor} strokeWidth={1.9} />
        </svg>
      )

    case 'inspect':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="21" cy="21" r="13" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <line x1="30.5" y1="30.5" x2="41" y2="41" stroke={strokeColor} strokeWidth={2.5} strokeLinecap="round" />
          <path d="M17.5 17L14 21L17.5 25M24.5 17L28 21L24.5 25" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          <line x1="22.5" y1="16" x2="19.5" y2="26" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      )

    case 'arrowFn':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="5" y="10" width="38" height="28" rx="4" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <line x1="12" y1="21" x2="27" y2="21" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <line x1="12" y1="27" x2="27" y2="27" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M25 16L35 24L25 32" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'array':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M16 9H10V39H16" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 9H38V39H32" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <rect x="16.5" y="18" width="5.5" height="12" rx="1.5" fill={fill} stroke={strokeColor} strokeWidth={1.9} />
          <rect x="26" y="18" width="5.5" height="12" rx="1.5" fill={fill} stroke={strokeColor} strokeWidth={1.9} />
        </svg>
      )

    case 'tree':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 14L14 22M24 14L34 22" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M14 28L9 36M14 28L20 36M34 28L28 36M34 28L39 36" stroke={strokeColor} strokeWidth={1.9} strokeLinecap="round" />
          <circle cx="24" cy="10" r="4" fill={dotFill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="14" cy="25" r="3.5" fill={dotFill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="34" cy="25" r="3.5" fill={dotFill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="9" cy="39" r="3" fill={dotFill} stroke={strokeColor} strokeWidth={1.9} />
          <circle cx="20" cy="39" r="3" fill={dotFill} stroke={strokeColor} strokeWidth={1.9} />
          <circle cx="28" cy="39" r="3" fill={dotFill} stroke={strokeColor} strokeWidth={1.9} />
          <circle cx="39" cy="39" r="3" fill={dotFill} stroke={strokeColor} strokeWidth={1.9} />
        </svg>
      )

    case 'pullRequest':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="13" y1="14.5" x2="13" y2="33.5" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M35 33.5V21C35 16.5 31.5 13 27 13H22" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M25 9L21 13L25 17" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <line x1="21" y1="24" x2="28" y2="24" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
          <line x1="24.5" y1="20.5" x2="24.5" y2="27.5" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
          <line x1="21" y1="32" x2="28" y2="32" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
          <circle cx="13" cy="11" r="3.5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="13" cy="37" r="3.5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="35" cy="37" r="3.5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
        </svg>
      )

    case 'server':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="36" height="14" rx="2.5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="12.5" cy="15" r="1.7" fill={strokeColor} />
          <circle cx="18" cy="15" r="1.7" fill={strokeColor} />
          <line x1="25" y1="15" x2="36" y2="15" stroke={strokeColor} strokeWidth={1.9} strokeLinecap="round" />
          <rect x="6" y="26" width="36" height="14" rx="2.5" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="12.5" cy="33" r="1.7" fill={strokeColor} />
          <circle cx="18" cy="33" r="1.7" fill={strokeColor} />
          <line x1="25" y1="33" x2="36" y2="33" stroke={strokeColor} strokeWidth={1.9} strokeLinecap="round" />
        </svg>
      )

    case 'cloud':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M14 33H35C39.4183 33 43 29.4183 43 25C43 20.9234 39.9502 17.5608 36.006 17.0637C34.6778 12.4048 30.391 9 25.3 9C19.2249 9 14.3 13.9249 14.3 20C14.3 20.1753 14.3041 20.3497 14.3122 20.523C10.7525 21.2248 8 24.3652 8 28.1C8 30.8062 10.6863 33 14 33Z"
            fill={fill}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <line x1="25" y1="39" x2="25" y2="21" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M20 26L25 21L30 26" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'package':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon
            points="24,6 40,15 40,33 24,42 8,33 8,15"
            fill={fill}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M8 15L24 24L40 15" stroke={strokeColor} strokeWidth={sw} strokeLinejoin="round" />
          <line x1="24" y1="24" x2="24" y2="42" stroke={strokeColor} strokeWidth={sw} />
          <line x1="16" y1="10.5" x2="32" y2="19.5" stroke={strokeColor} strokeWidth={1.8} />
        </svg>
      )

    case 'lock':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M16 21V15C16 10.5817 19.5817 7 24 7C28.4183 7 32 10.5817 32 15V21"
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          <rect x="10" y="21" width="28" height="20" rx="3" fill={fill} stroke={strokeColor} strokeWidth={sw} />
          <circle cx="24" cy="29" r="2.3" fill={strokeColor} />
          <line x1="24" y1="31" x2="24" y2="35.5" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      )

    case 'rocket':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 6C29.5 11.5 32 18.5 32 27H16C16 18.5 18.5 11.5 24 6Z"
            fill={fill}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M16 22L10 28V32L16 29" stroke={strokeColor} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M32 22L38 28V32L32 29" stroke={strokeColor} strokeWidth={sw} strokeLinejoin="round" />
          <circle cx="24" cy="18" r="2.6" stroke={strokeColor} strokeWidth={1.8} />
          <path d="M20 32V38M24 32V42M28 32V38" stroke={strokeColor} strokeWidth={1.9} strokeLinecap="round" />
        </svg>
      )

    case 'coffee':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M10 17H32V33C32 36.866 28.866 40 25 40H17C13.134 40 10 36.866 10 33V17Z"
            fill={fill}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M32 20H36C38.2091 20 40 21.7909 40 24V27C40 29.2091 38.2091 31 36 31H32"
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          <path d="M16 9C16 11 18 11 18 13M24 8C24 10 26 10 26 12" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M17 26L14.5 28.5L17 31M25 26L27.5 28.5L25 31" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          <line x1="22" y1="25" x2="20" y2="32" stroke={strokeColor} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      )
  }
}

/* ─────────────────────────────────────────────────────────────
   60FPS ROAMING + EDGE-BOUNCE PHYSICS ENGINE
───────────────────────────────────────────────────────────── */
const PROXIMITY_RADIUS = 250
const MAX_SPEED = 95

interface ParticleState {
  spec:   ShapeSpec
  x:      number
  y:      number
  homeY:  number
  vx:     number
  vy:     number
  baseVx: number
  baseVy: number
  rot:    number
  vRot:   number
  repelX: number
  repelY: number
  prox:   number
}

function clampSpeed(v: number): number {
  if (v > MAX_SPEED) return MAX_SPEED
  if (v < -MAX_SPEED) return -MAX_SPEED
  return v
}

function createParticles(
  specs: ShapeSpec[],
  width: number,
  height: number,
  mode: 'page' | 'section',
): ParticleState[] {
  const edgeMargin = mode === 'section' ? 8 : 12
  return specs.map(spec => {
    const minX = edgeMargin
    const maxX = Math.max(edgeMargin + 10, width - spec.size - edgeMargin)
    const startX = minX + (spec.xPct / 100) * (maxX - minX)

    const minY = 6
    const maxY = Math.max(12, height - spec.size - 6)
    const startY = mode === 'section'
      ? minY + (spec.yPct / 100) * (maxY - minY)
      : (spec.yPct / 100) * Math.max(60, height - spec.size)

    return {
      spec,
      x:      startX,
      y:      startY,
      homeY:  startY,
      vx:     spec.vx,
      vy:     spec.vy,
      baseVx: spec.vx,
      baseVy: spec.vy,
      rot:    spec.rotate,
      vRot:   spec.vRot,
      repelX: 0,
      repelY: 0,
      prox:   0,
    }
  })
}

function RoamingField({
  specs,
  mode,
  strokeInk,
  isMono,
  reducedMotion,
  pointerRef,
  baseRestOpacity,
}: {
  specs:           ShapeSpec[]
  mode:            'page' | 'section'
  strokeInk:       string
  isMono:          boolean
  reducedMotion:   boolean
  pointerRef:      MutableRefObject<PointerState>
  baseRestOpacity: number
}) {
  const fieldRef     = useRef<HTMLDivElement>(null)
  const moverRefs    = useRef<(HTMLDivElement | null)[]>([])
  const baseRefs     = useRef<(HTMLDivElement | null)[]>([])
  const accentRefs   = useRef<(HTMLDivElement | null)[]>([])
  const ringRefs     = useRef<(SVGSVGElement | null)[]>([])
  const boundsRef    = useRef({ width: 1200, height: mode === 'section' ? 245 : 3200 })
  const particlesRef = useRef<ParticleState[] | null>(null)

  const [isVisible, setIsVisible] = useState(true)
  const [isTabVisible, setIsTabVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )

  /* Sync initial & resize bounds without layout thrash inside RAF */
  useEffect(() => {
    const fieldEl = fieldRef.current
    if (!fieldEl) return

    const updateBounds = (w: number, h: number) => {
      const nextW = Math.max(320, w)
      const nextH = Math.max(120, h)
      const prev = boundsRef.current
      boundsRef.current = { width: nextW, height: nextH }

      const edgeMargin = mode === 'section' ? 8 : 12

      if (!particlesRef.current) {
        particlesRef.current = createParticles(specs, nextW, nextH, mode)
      } else {
        const scaleX = prev.width > 0 ? nextW / prev.width : 1
        particlesRef.current.forEach(p => {
          const minX = edgeMargin
          const maxX = Math.max(edgeMargin + 10, nextW - p.spec.size - edgeMargin)
          p.homeY = (p.spec.yPct / 100) * Math.max(60, nextH - p.spec.size)
          p.x = Math.min(maxX, Math.max(minX, p.x * scaleX))
          if (mode === 'section') {
            p.y = Math.min(Math.max(6, nextH - p.spec.size - 6), Math.max(6, p.y))
          } else {
            p.y = p.homeY
          }
        })
      }

      if (reducedMotion && particlesRef.current) {
        particlesRef.current.forEach((p, idx) => {
          const moverEl = moverRefs.current[idx]
          const baseEl = baseRefs.current[idx]
          const accentEl = accentRefs.current[idx]
          const ringEl = ringRefs.current[idx]
          if (moverEl) {
            moverEl.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.spec.rotate}deg)`
          }
          if (baseEl) baseEl.style.opacity = String(baseRestOpacity)
          if (accentEl) accentEl.style.opacity = '0'
          if (ringEl) ringEl.style.opacity = '0.14'
        })
      }
    }

    updateBounds(fieldEl.clientWidth, fieldEl.clientHeight)

    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(entries => {
      const entry = entries[0]
      if (!entry) return
      updateBounds(entry.contentRect.width, entry.contentRect.height)
    })
    ro.observe(fieldEl)
    return () => ro.disconnect()
  }, [specs, mode, reducedMotion, baseRestOpacity])

  /* Re-initialize particle list only when spec set changes */
  useEffect(() => {
    const { width, height } = boundsRef.current
    particlesRef.current = createParticles(specs, width, height, mode)
  }, [specs, mode])

  /* Pause off-screen and background-tab animations */
  useEffect(() => {
    const fieldEl = fieldRef.current
    if (!fieldEl || typeof IntersectionObserver === 'undefined') return

    const io = new IntersectionObserver(
      entries => {
        const entry = entries[0]
        if (entry) setIsVisible(entry.isIntersecting)
      },
      { rootMargin: '240px 0px' },
    )
    io.observe(fieldEl)

    const onVisChange = () => setIsTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisChange)

    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
    }
  }, [])

  /* Single RAF physics + edge-bounce + cursor wake + color illumination loop */
  useEffect(() => {
    const fieldEl = fieldRef.current
    if (!fieldEl) return

    if (reducedMotion) {
      const { width, height } = boundsRef.current
      const list = particlesRef.current ?? createParticles(specs, width, height, mode)
      particlesRef.current = list
      list.forEach((p, idx) => {
        const moverEl = moverRefs.current[idx]
        const baseEl = baseRefs.current[idx]
        const accentEl = accentRefs.current[idx]
        const ringEl = ringRefs.current[idx]
        if (moverEl) {
          moverEl.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.spec.rotate}deg)`
        }
        if (baseEl) baseEl.style.opacity = String(baseRestOpacity)
        if (accentEl) accentEl.style.opacity = '0'
        if (ringEl) ringEl.style.opacity = '0.14'
      })
      return
    }

    if (!isVisible || !isTabVisible) return

    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0
    const edgeMargin = mode === 'section' ? 8 : 12

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      elapsed += dt

      const particles = particlesRef.current
      if (!particles) {
        rafId = requestAnimationFrame(step)
        return
      }

      const { width, height } = boundsRef.current
      const rect = fieldEl.getBoundingClientRect()
      const pointer = pointerRef.current
      const localPx = pointer.x - rect.left
      const localPy = pointer.y - rect.top
      const vpH = window.innerHeight || 900

      const relax = 1 - Math.exp(-1.5 * dt)
      const springLerp = 1 - Math.exp(-12 * dt)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const { spec } = p

        p.vx += (p.baseVx - p.vx) * relax
        p.vy += (p.baseVy - p.vy) * relax

        p.x += p.vx * dt
        p.rot += p.vRot * dt

        /* Crisp screen/container edge bounce near 0% and 100% */
        const minX = edgeMargin
        const maxX = Math.max(edgeMargin + 10, width - spec.size - edgeMargin)
        if (p.x <= minX) {
          p.x = minX
          p.vx = Math.abs(p.vx)
          p.baseVx = Math.abs(p.baseVx)
          p.vRot = -p.vRot
        } else if (p.x >= maxX) {
          p.x = maxX
          p.vx = -Math.abs(p.vx)
          p.baseVx = -Math.abs(p.baseVx)
          p.vRot = -p.vRot
        }

        let waveOffset = 0
        if (mode === 'section') {
          p.y += p.vy * dt
          const minY = 6
          const maxY = Math.max(12, height - spec.size - 6)
          if (p.y < minY) {
            p.y = minY
            p.vy = Math.abs(p.vy)
            p.baseVy = Math.abs(p.baseVy)
          } else if (p.y > maxY) {
            p.y = maxY
            p.vy = -Math.abs(p.vy)
            p.baseVy = -Math.abs(p.baseVy)
          }
          waveOffset = Math.sin(elapsed * spec.waveFreq + spec.phase) * spec.waveAmp
        } else {
          p.y = p.homeY + Math.sin(elapsed * spec.waveFreq + spec.phase) * Math.max(28, spec.waveAmp * 3)
        }

        let targetRepelX = 0
        let targetRepelY = 0
        let targetProx = 0

        if (pointer.active) {
          const cx = p.x + spec.size * 0.5
          const cy = p.y + waveOffset + spec.size * 0.5
          const dx = cx - localPx
          const dy = cy - localPy
          const dist = Math.hypot(dx, dy)

          if (dist < PROXIMITY_RADIUS) {
            const strength = 1 - dist / PROXIMITY_RADIUS
            const eased = strength * strength
            const nx = dist > 0.001 ? dx / dist : 0
            const ny = dist > 0.001 ? dy / dist : 0

            targetRepelX = nx * 28 * eased
            targetRepelY = ny * 28 * eased
            targetProx = Math.min(1, strength * 1.2)

            p.vx = clampSpeed(p.vx + nx * 55 * eased * dt)
            p.vy = clampSpeed(p.vy + ny * 32 * eased * dt)
          }
        }

        p.repelX += (targetRepelX - p.repelX) * springLerp
        p.repelY += (targetRepelY - p.repelY) * springLerp
        p.prox += (targetProx - p.prox) * springLerp

        if (mode === 'page') {
          const screenY = rect.top + p.y
          if (screenY < -280 || screenY > vpH + 280) {
            continue
          }
        }

        const moverEl = moverRefs.current[i]
        const baseEl = baseRefs.current[i]
        const accentEl = accentRefs.current[i]
        const ringEl = ringRefs.current[i]

        if (moverEl) {
          const maxDrawX = Math.max(4, width - spec.size - 4)
          const drawX = Math.min(maxDrawX, Math.max(4, p.x + p.repelX))
          const rawY = p.y + waveOffset + p.repelY
          const drawY = mode === 'section'
            ? Math.min(Math.max(4, height - spec.size - 4), Math.max(4, rawY))
            : rawY
          const drawRot = p.rot + p.repelX * 0.45
          const scale = 1 + p.prox * 0.16
          moverEl.style.transform = `translate3d(${drawX.toFixed(2)}px, ${drawY.toFixed(2)}px, 0) rotate(${drawRot.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        }

        if (baseEl) {
          baseEl.style.opacity = (baseRestOpacity + p.prox * (0.9 - baseRestOpacity)).toFixed(3)
        }

        if (accentEl) {
          accentEl.style.opacity = (p.prox * 0.92).toFixed(3)
        }

        if (ringEl) {
          ringEl.style.opacity = (0.14 + p.prox * 0.64).toFixed(3)
        }
      }

      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [specs, mode, reducedMotion, pointerRef, baseRestOpacity, isVisible, isTabVisible])

  return (
    <div
      ref={fieldRef}
      style={{ position: 'relative', width: '100%', height: '100%', pointerEvents: 'none' }}
    >
      {specs.map((spec, idx) => (
        <RoamingMover
          key={spec.id}
          ref={el => { moverRefs.current[idx] = el }}
        >
          <ShapeInner>
            {spec.ring && (
              <OrbitRing
                ref={el => { ringRefs.current[idx] = el }}
                viewBox="0 0 80 80"
                fill="none"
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

            <AccentLayer
              ref={el => { accentRefs.current[idx] = el }}
            >
              <ShapeGraphic
                kind={spec.kind}
                size={spec.size}
                strokeColor={isMono ? '#FFFFFF' : '#000000'}
                fillColor={spec.accent}
              />
            </AccentLayer>

            <BaseLayer
              ref={el => { baseRefs.current[idx] = el }}
              $restOpacity={baseRestOpacity}
            >
              <ShapeGraphic
                kind={spec.kind}
                size={spec.size}
                strokeColor={strokeInk}
              />
            </BaseLayer>
          </ShapeInner>
        </RoamingMover>
      ))}
    </div>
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
      <RoamingField
        specs={items}
        mode="section"
        strokeInk={ctx.strokeInk}
        isMono={ctx.isMono}
        reducedMotion={ctx.reducedMotion}
        pointerRef={ctx.pointerRef}
        baseRestOpacity={0.20}
      />
    </SectionConstellationLayer>
  )
}

/* ─────────────────────────────────────────────────────────────
   PUBLIC BACKDROP WRAPPER (POST-HERO SECTIONS ONLY)
───────────────────────────────────────────────────────────── */
export default function SectionsBackdrop({ children }: { children: ReactNode }) {
  const { isMonoTheme } = useAccent()
  const reducedMotion = Boolean(useReducedMotion())
  const pointerRef = useRef<PointerState>({ x: -9999, y: -9999, active: false })

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer) return

    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX
      pointerRef.current.y = e.clientY
      pointerRef.current.active = true
    }

    const onLeave = () => {
      pointerRef.current.active = false
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [reducedMotion])

  const strokeInk = isMonoTheme ? '#F0F0F0' : '#000000'
  const ctxValue = useMemo<BackdropCtxValue>(() => ({
    pointerRef,
    strokeInk,
    isMono: isMonoTheme,
    reducedMotion,
  }), [strokeInk, isMonoTheme, reducedMotion])

  return (
    <BackdropContext.Provider value={ctxValue}>
      <BackdropRoot>
        <ShapesLayer aria-hidden="true">
          <RoamingField
            specs={BACKDROP_SHAPES}
            mode="page"
            strokeInk={strokeInk}
            isMono={isMonoTheme}
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
            baseRestOpacity={0.24}
          />
        </ShapesLayer>

        <ContentLayer>{children}</ContentLayer>
      </BackdropRoot>
    </BackdropContext.Provider>
  )
}
