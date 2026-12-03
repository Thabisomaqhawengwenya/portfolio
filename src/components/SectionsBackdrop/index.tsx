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
   28 CRISP CODING & DEVELOPER STICKER GLYPHS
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
}

interface PointerState {
  x:      number
  y:      number
  active: boolean
}

/* 28 3D-extruded sticker tiles roaming & bouncing across the entire post-Hero canvas */
const BACKDROP_SHAPES: ShapeSpec[] = [
  { id: 's-01', kind: 'code',        xPct: 6,  yPct: 2,  size: 50, rotate: -10, vx:  24, vy:  7, vRot:  4.2, waveAmp: 10, waveFreq: 0.45, phase: 0.2, accent: '#62D8F9' },
  { id: 's-02', kind: 'component',   xPct: 78, yPct: 5,  size: 48, rotate: 8,   vx: -21, vy:  6, vRot: -3.8, waveAmp:  9, waveFreq: 0.50, phase: 1.0, accent: '#FFDC26' },
  { id: 's-03', kind: 'database',    xPct: 36, yPct: 9,  size: 48, rotate: 6,   vx:  27, vy: -7, vRot:  4.6, waveAmp: 11, waveFreq: 0.42, phase: 1.9, accent: '#A6ECD3' },
  { id: 's-04', kind: 'devices',     xPct: 90, yPct: 12, size: 50, rotate: -9,  vx: -24, vy:  8, vRot: -4.1, waveAmp: 10, waveFreq: 0.56, phase: 0.6, accent: '#FF689B' },
  { id: 's-05', kind: 'braces',      xPct: 18, yPct: 16, size: 46, rotate: 7,   vx:  29, vy: -8, vRot:  5.0, waveAmp: 12, waveFreq: 0.40, phase: 2.3, accent: '#62D8F9' },
  { id: 's-06', kind: 'grid',        xPct: 64, yPct: 19, size: 48, rotate: -11, vx: -19, vy:  7, vRot: -3.4, waveAmp:  9, waveFreq: 0.48, phase: 1.4, accent: '#FFDC26' },
  { id: 's-07', kind: 'cpu',         xPct: 48, yPct: 23, size: 50, rotate: -12, vx:  26, vy:  9, vRot:  4.8, waveAmp: 11, waveFreq: 0.60, phase: 0.8, accent: '#A6ECD3' },
  { id: 's-08', kind: 'inspect',     xPct: 86, yPct: 26, size: 48, rotate: 9,   vx: -28, vy: -6, vRot: -4.4, waveAmp: 10, waveFreq: 0.52, phase: 2.7, accent: '#62D8F9' },
  { id: 's-09', kind: 'browser',     xPct: 12, yPct: 30, size: 52, rotate: -6,  vx:  20, vy: -7, vRot:  2.9, waveAmp:  8, waveFreq: 0.38, phase: 1.7, accent: '#FFDC26' },
  { id: 's-10', kind: 'arrowFn',     xPct: 72, yPct: 33, size: 48, rotate: 10,  vx: -23, vy:  8, vRot: -5.1, waveAmp: 12, waveFreq: 0.55, phase: 0.3, accent: '#FF689B' },
  { id: 's-11', kind: 'git',         xPct: 31, yPct: 37, size: 48, rotate: 11,  vx:  25, vy:  8, vRot:  5.4, waveAmp: 13, waveFreq: 0.54, phase: 2.9, accent: '#A6ECD3' },
  { id: 's-12', kind: 'array',       xPct: 91, yPct: 40, size: 48, rotate: -8,  vx: -30, vy: -9, vRot: -3.9, waveAmp:  9, waveFreq: 0.46, phase: 1.1, accent: '#62D8F9' },
  { id: 's-13', kind: 'terminal',    xPct: 54, yPct: 44, size: 50, rotate: 9,   vx:  31, vy: -6, vRot:  3.9, waveAmp: 10, waveFreq: 0.48, phase: 0.4, accent: '#FFDC26' },
  { id: 's-14', kind: 'tree',        xPct: 16, yPct: 47, size: 48, rotate: -7,  vx: -18, vy:  9, vRot: -3.3, waveAmp: 11, waveFreq: 0.61, phase: 2.1, accent: '#FF689B' },
  { id: 's-15', kind: 'api',         xPct: 82, yPct: 51, size: 50, rotate: -8,  vx: -22, vy: 10, vRot: -3.1, waveAmp: 14, waveFreq: 0.64, phase: 1.5, accent: '#FFDC26' },
  { id: 's-16', kind: 'pullRequest', xPct: 40, yPct: 54, size: 48, rotate: 8,   vx:  24, vy: -7, vRot:  4.5, waveAmp: 10, waveFreq: 0.43, phase: 2.6, accent: '#A6ECD3' },
  { id: 's-17', kind: 'layers',      xPct: 10, yPct: 58, size: 48, rotate: -11, vx:  25, vy: -9, vRot:  4.6, waveAmp:  9, waveFreq: 0.42, phase: 2.5, accent: '#A6ECD3' },
  { id: 's-18', kind: 'server',      xPct: 68, yPct: 61, size: 48, rotate: 6,   vx: -27, vy:  7, vRot: -4.2, waveAmp: 11, waveFreq: 0.51, phase: 0.9, accent: '#62D8F9' },
  { id: 's-19', kind: 'keycap',      xPct: 58, yPct: 65, size: 48, rotate: 7,   vx: -29, vy:  7, vRot: -4.0, waveAmp: 11, waveFreq: 0.50, phase: 1.2, accent: '#62D8F9' },
  { id: 's-20', kind: 'cloud',       xPct: 26, yPct: 68, size: 50, rotate: -9,  vx:  21, vy: 10, vRot:  3.6, waveAmp: 12, waveFreq: 0.59, phase: 2.8, accent: '#FFDC26' },
  { id: 's-21', kind: 'bug',         xPct: 88, yPct: 72, size: 48, rotate: -7,  vx: -22, vy: 11, vRot: -5.6, waveAmp: 12, waveFreq: 0.70, phase: 3.1, accent: '#FF689B' },
  { id: 's-22', kind: 'package',     xPct: 44, yPct: 75, size: 48, rotate: 11,  vx:  26, vy: -8, vRot:  4.3, waveAmp:  9, waveFreq: 0.47, phase: 0.5, accent: '#A6ECD3' },
  { id: 's-23', kind: 'folder',      xPct: 92, yPct: 79, size: 48, rotate: 10,  vx: -18, vy: -8, vRot: -2.9, waveAmp:  8, waveFreq: 0.36, phase: 1.3, accent: '#A6ECD3' },
  { id: 's-24', kind: 'lock',        xPct: 14, yPct: 82, size: 48, rotate: -10, vx:  23, vy:  8, vRot:  3.7, waveAmp: 10, waveFreq: 0.53, phase: 2.0, accent: '#62D8F9' },
  { id: 's-25', kind: 'nodes',       xPct: 38, yPct: 86, size: 48, rotate: -9,  vx:  27, vy:  6, vRot:  3.7, waveAmp: 13, waveFreq: 0.58, phase: 2.2, accent: '#62D8F9' },
  { id: 's-26', kind: 'rocket',      xPct: 74, yPct: 89, size: 50, rotate: 14,  vx: -31, vy: -9, vRot: -4.9, waveAmp: 11, waveFreq: 0.63, phase: 0.7, accent: '#FFDC26' },
  { id: 's-27', kind: 'cursor',      xPct: 60, yPct: 93, size: 46, rotate: 8,   vx: -28, vy: -9, vRot: -5.2, waveAmp: 10, waveFreq: 0.66, phase: 1.6, accent: '#FF689B' },
  { id: 's-28', kind: 'coffee',      xPct: 22, yPct: 97, size: 48, rotate: -6,  vx:  20, vy:  7, vRot:  3.5, waveAmp:  9, waveFreq: 0.44, phase: 2.4, accent: '#A6ECD3' },
]

/* Full-width roaming sticker constellations bouncing inside each post-Hero section header */
const SECTION_CONSTELLATIONS: Record<SectionDoodleVariant, ShapeSpec[]> = {
  about: [
    { id: 'ab-1', kind: 'code',      xPct: 8,  yPct: 24, size: 54, rotate: -9,  vx:  24, vy:  7, vRot:  4.2, waveAmp:  8, waveFreq: 0.48, phase: 0.2, accent: '#62D8F9' },
    { id: 'ab-2', kind: 'coffee',    xPct: 29, yPct: 58, size: 48, rotate: 11,  vx: -20, vy: -8, vRot: -3.8, waveAmp: 10, waveFreq: 0.55, phase: 1.3, accent: '#FFDC26' },
    { id: 'ab-3', kind: 'component', xPct: 50, yPct: 20, size: 50, rotate: -6,  vx:  28, vy:  9, vRot:  3.1, waveAmp:  7, waveFreq: 0.42, phase: 2.4, accent: '#A6ECD3' },
    { id: 'ab-4', kind: 'layers',    xPct: 72, yPct: 62, size: 46, rotate: 14,  vx: -26, vy:  6, vRot: -5.0, waveAmp:  9, waveFreq: 0.62, phase: 0.8, accent: '#FF689B' },
    { id: 'ab-5', kind: 'cursor',    xPct: 89, yPct: 32, size: 48, rotate: -11, vx: -19, vy: -7, vRot:  4.5, waveAmp: 11, waveFreq: 0.50, phase: 1.9, accent: '#62D8F9' },
  ],
  journey: [
    { id: 'jn-1', kind: 'git',         xPct: 10, yPct: 28, size: 50, rotate: -8,  vx:  22, vy:  8, vRot: -3.6, waveAmp:  9, waveFreq: 0.44, phase: 0.5, accent: '#FFDC26' },
    { id: 'jn-2', kind: 'pullRequest', xPct: 31, yPct: 64, size: 48, rotate: 9,   vx:  29, vy: -7, vRot:  4.4, waveAmp:  8, waveFreq: 0.58, phase: 1.6, accent: '#62D8F9' },
    { id: 'jn-3', kind: 'rocket',      xPct: 52, yPct: 22, size: 50, rotate: -11, vx: -23, vy:  9, vRot: -4.1, waveAmp: 10, waveFreq: 0.51, phase: 2.7, accent: '#A6ECD3' },
    { id: 'jn-4', kind: 'terminal',    xPct: 73, yPct: 56, size: 52, rotate: 12,  vx: -27, vy: -6, vRot:  5.2, waveAmp:  7, waveFreq: 0.65, phase: 0.9, accent: '#FFDC26' },
    { id: 'jn-5', kind: 'folder',      xPct: 88, yPct: 28, size: 48, rotate: -7,  vx:  19, vy:  7, vRot: -3.2, waveAmp: 11, waveFreq: 0.47, phase: 2.0, accent: '#FF689B' },
  ],
  skills: [
    { id: 'sk-1', kind: 'cpu',      xPct: 9,  yPct: 24, size: 52, rotate: -10, vx: -21, vy:  8, vRot:  4.0, waveAmp:  9, waveFreq: 0.52, phase: 0.4, accent: '#62D8F9' },
    { id: 'sk-2', kind: 'database', xPct: 27, yPct: 60, size: 48, rotate: 8,   vx:  26, vy: -9, vRot: -3.4, waveAmp:  8, waveFreq: 0.46, phase: 1.5, accent: '#A6ECD3' },
    { id: 'sk-3', kind: 'grid',     xPct: 49, yPct: 26, size: 50, rotate: 10,  vx: -28, vy:  7, vRot:  4.8, waveAmp: 10, waveFreq: 0.60, phase: 2.6, accent: '#FFDC26' },
    { id: 'sk-4', kind: 'arrowFn',  xPct: 69, yPct: 64, size: 48, rotate: -12, vx:  21, vy: -6, vRot: -5.5, waveAmp:  9, waveFreq: 0.68, phase: 1.0, accent: '#FF689B' },
    { id: 'sk-5', kind: 'array',    xPct: 88, yPct: 32, size: 48, rotate: 7,   vx: -24, vy:  8, vRot:  3.6, waveAmp:  8, waveFreq: 0.41, phase: 2.1, accent: '#62D8F9' },
  ],
  projects: [
    { id: 'pr-1', kind: 'browser', xPct: 7,  yPct: 22, size: 52, rotate: -7,  vx:  25, vy:  6, vRot:  3.3, waveAmp:  8, waveFreq: 0.45, phase: 0.1, accent: '#FFDC26' },
    { id: 'pr-2', kind: 'devices', xPct: 29, yPct: 60, size: 50, rotate: 12,  vx: -22, vy: -8, vRot: -4.9, waveAmp: 10, waveFreq: 0.57, phase: 1.4, accent: '#62D8F9' },
    { id: 'pr-3', kind: 'package', xPct: 48, yPct: 28, size: 50, rotate: 9,   vx:  30, vy:  8, vRot:  4.1, waveAmp:  9, waveFreq: 0.49, phase: 2.3, accent: '#A6ECD3' },
    { id: 'pr-4', kind: 'inspect', xPct: 71, yPct: 58, size: 48, rotate: -10, vx: -27, vy: -7, vRot: -3.7, waveAmp: 11, waveFreq: 0.63, phase: 0.7, accent: '#FF689B' },
    { id: 'pr-5', kind: 'nodes',   xPct: 90, yPct: 26, size: 48, rotate: 11,  vx:  20, vy:  9, vRot:  4.6, waveAmp:  8, waveFreq: 0.53, phase: 1.8, accent: '#FFDC26' },
  ],
  certificates: [
    { id: 'ct-1', kind: 'lock',   xPct: 11, yPct: 26, size: 48, rotate: -8,  vx: -23, vy:  7, vRot:  3.9, waveAmp:  9, waveFreq: 0.50, phase: 0.3, accent: '#A6ECD3' },
    { id: 'ct-2', kind: 'tree',   xPct: 33, yPct: 62, size: 50, rotate: 10,  vx:  27, vy: -8, vRot: -4.3, waveAmp:  8, waveFreq: 0.56, phase: 1.7, accent: '#FFDC26' },
    { id: 'ct-3', kind: 'keycap', xPct: 55, yPct: 22, size: 48, rotate: -10, vx: -19, vy:  9, vRot:  3.5, waveAmp: 10, waveFreq: 0.43, phase: 2.8, accent: '#62D8F9' },
    { id: 'ct-4', kind: 'cloud',  xPct: 75, yPct: 58, size: 50, rotate: 12,  vx:  24, vy: -6, vRot: -5.1, waveAmp:  9, waveFreq: 0.64, phase: 0.9, accent: '#FF689B' },
    { id: 'ct-5', kind: 'server', xPct: 90, yPct: 30, size: 48, rotate: -6,  vx: -28, vy:  7, vRot:  4.2, waveAmp:  8, waveFreq: 0.48, phase: 2.0, accent: '#A6ECD3' },
  ],
  faq: [
    { id: 'fq-1', kind: 'braces',  xPct: 8,  yPct: 28, size: 48, rotate: -12, vx:  23, vy:  8, vRot:  4.7, waveAmp:  9, waveFreq: 0.51, phase: 0.4, accent: '#62D8F9' },
    { id: 'fq-2', kind: 'bug',     xPct: 26, yPct: 62, size: 46, rotate: 10,  vx: -26, vy: -7, vRot: -4.2, waveAmp: 10, waveFreq: 0.61, phase: 1.5, accent: '#FFDC26' },
    { id: 'fq-3', kind: 'inspect', xPct: 49, yPct: 24, size: 48, rotate: -8,  vx:  20, vy:  9, vRot:  3.4, waveAmp:  8, waveFreq: 0.44, phase: 2.5, accent: '#FF689B' },
    { id: 'fq-4', kind: 'arrowFn', xPct: 71, yPct: 58, size: 48, rotate: 9,   vx: -22, vy: -8, vRot: -3.9, waveAmp: 11, waveFreq: 0.54, phase: 0.8, accent: '#A6ECD3' },
    { id: 'fq-5', kind: 'coffee',  xPct: 89, yPct: 26, size: 48, rotate: -10, vx:  28, vy:  6, vRot:  5.0, waveAmp:  9, waveFreq: 0.66, phase: 1.9, accent: '#FFDC26' },
  ],
  contact: [
    { id: 'cn-1', kind: 'api',     xPct: 9,  yPct: 26, size: 50, rotate: -9,  vx:  26, vy:  7, vRot:  4.1, waveAmp:  9, waveFreq: 0.49, phase: 0.2, accent: '#62D8F9' },
    { id: 'cn-2', kind: 'cloud',   xPct: 28, yPct: 60, size: 50, rotate: 8,   vx: -21, vy: -8, vRot: -3.6, waveAmp: 10, waveFreq: 0.55, phase: 1.4, accent: '#FFDC26' },
    { id: 'cn-3', kind: 'rocket',  xPct: 48, yPct: 22, size: 50, rotate: -11, vx:  29, vy:  8, vRot:  4.8, waveAmp:  8, waveFreq: 0.46, phase: 2.3, accent: '#A6ECD3' },
    { id: 'cn-4', kind: 'devices', xPct: 70, yPct: 58, size: 48, rotate: 12,  vx: -25, vy: -7, vRot: -4.4, waveAmp:  9, waveFreq: 0.61, phase: 0.9, accent: '#FF689B' },
    { id: 'cn-5', kind: 'terminal', xPct: 88, yPct: 30, size: 52, rotate: -7, vx: -19, vy:  9, vRot:  3.8, waveAmp: 10, waveFreq: 0.52, phase: 2.1, accent: '#FFDC26' },
  ],
}

/* ─────────────────────────────────────────────────────────────
   SHARED POINTER CONTEXT (ZERO RE-RENDERS)
───────────────────────────────────────────────────────────── */
interface BackdropCtxValue {
  pointerRef:    MutableRefObject<PointerState>
  isMono:        boolean
  reducedMotion: boolean
}

const BackdropContext = createContext<BackdropCtxValue | null>(null)

/* ─────────────────────────────────────────────────────────────
   STYLED LAYERS & 3D-EXTRUDED STICKER TILE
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

const StickerTile = styled.div<{
  $bg:          string
  $border:      string
  $shadow:      string
  $size:        number
  $restOpacity: number
}>`
  position: relative;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: ${({ $size }) => Math.round($size * 0.21)}px;
  background: ${({ $bg }) => $bg};
  border: 2.5px solid ${({ $border }) => $border};
  box-shadow: ${({ $shadow }) =>
    `1px 1px 0 ${$shadow}, 2px 2px 0 ${$shadow}, 3px 3px 0 ${$shadow}, 4px 4px 0 ${$shadow}`};
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  opacity: ${({ $restOpacity }) => $restOpacity};
  will-change: opacity;
`

/* ─────────────────────────────────────────────────────────────
   28 BOLD FRAMELESS GLYPHS CENTERED INSIDE EACH TILE
───────────────────────────────────────────────────────────── */
function ShapeGraphic({
  kind,
  size,
  strokeColor,
}: {
  kind:        ShapeKind
  size:        number
  strokeColor: string
}) {
  const glyphSize = Math.round(size * 0.62)
  const sw = 3.2

  switch (kind) {
    case 'code':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M15 16L6 24L15 32" stroke={strokeColor} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M33 16L42 24L33 32" stroke={strokeColor} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 12L21 36" stroke={strokeColor} strokeWidth={3.8} strokeLinecap="round" />
        </svg>
      )

    case 'terminal':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M10 15L21 24L10 33" stroke={strokeColor} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />
          <line x1="25" y1="33" x2="39" y2="33" stroke={strokeColor} strokeWidth={3.8} strokeLinecap="round" />
        </svg>
      )

    case 'braces':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M17 8C13 8 11.5 10.5 11.5 14V19.5C11.5 22 9.5 23.5 7 24C9.5 24.5 11.5 26 11.5 28.5V34C11.5 37.5 13 40 17 40"
            stroke={strokeColor}
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M31 8C35 8 36.5 10.5 36.5 14V19.5C36.5 22 38.5 23.5 41 24C38.5 24.5 36.5 26 36.5 28.5V34C36.5 37.5 35 40 31 40"
            stroke={strokeColor}
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="3" fill={strokeColor} />
        </svg>
      )

    case 'browser':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="6" y1="15" x2="42" y2="15" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="10" cy="9.5" r="2.2" fill={strokeColor} />
          <circle cx="17" cy="9.5" r="2.2" fill={strokeColor} />
          <circle cx="24" cy="9.5" r="2.2" fill={strokeColor} />
          <rect x="7" y="21" width="14" height="16" rx="2" stroke={strokeColor} strokeWidth={sw} />
          <line x1="27" y1="24" x2="41" y2="24" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <line x1="27" y1="32" x2="37" y2="32" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      )

    case 'nodes':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="24" y1="9" x2="39" y2="24" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" />
          <line x1="39" y1="24" x2="24" y2="39" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" />
          <line x1="24" y1="39" x2="9" y2="24" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" />
          <line x1="9" y1="24" x2="24" y2="9" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" />
          <circle cx="24" cy="9" r="4.2" fill={strokeColor} />
          <circle cx="39" cy="24" r="4.2" fill={strokeColor} />
          <circle cx="24" cy="39" r="4.2" fill={strokeColor} />
          <circle cx="9" cy="24" r="4.2" fill={strokeColor} />
        </svg>
      )

    case 'git':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="15" y1="13" x2="15" y2="35" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M15 32C15 24 33 25 33 17" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="15" cy="10" r="4.5" fill={strokeColor} />
          <circle cx="15" cy="38" r="4.5" fill={strokeColor} />
          <circle cx="33" cy="13" r="4.5" fill={strokeColor} />
        </svg>
      )

    case 'database':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M9 13V35C9 38.866 15.7157 42 24 42C32.2843 42 39 38.866 39 35V13"
            stroke={strokeColor}
            strokeWidth={3.0}
            strokeLinecap="round"
          />
          <ellipse cx="24" cy="13" rx="15" ry="5.5" stroke={strokeColor} strokeWidth={3.0} />
          <path d="M9 24C9 27.3137 15.7157 30 24 30C32.2843 30 39 27.3137 39 24" stroke={strokeColor} strokeWidth={3.0} />
        </svg>
      )

    case 'cpu':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="14" y="14" width="20" height="20" rx="2.5" stroke={strokeColor} strokeWidth={3.0} />
          <rect x="20" y="20" width="8" height="8" rx="1" fill={strokeColor} />
          <path
            d="M19 6V14M29 6V14M19 34V42M29 34V42M6 19H14M6 29H14M34 19H42M34 29H42"
            stroke={strokeColor}
            strokeWidth={3.0}
            strokeLinecap="round"
          />
        </svg>
      )

    case 'bug':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="15" y="15" width="18" height="23" rx="9" stroke={strokeColor} strokeWidth={2.8} />
          <line x1="15" y1="22" x2="33" y2="22" stroke={strokeColor} strokeWidth={2.8} />
          <line x1="24" y1="22" x2="24" y2="38" stroke={strokeColor} strokeWidth={2.8} />
          <path d="M18 10L21 15M30 10L27 15" stroke={strokeColor} strokeWidth={2.8} strokeLinecap="round" />
          <path
            d="M7 20H15M6 27H15M8 34L16 32M41 20H33M42 27H33M40 34L32 32"
            stroke={strokeColor}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        </svg>
      )

    case 'api':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M10 17H36L28 9" stroke={strokeColor} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38 31H12L20 39" stroke={strokeColor} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'layers':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon points="24,7 42,16.5 24,26 6,16.5" stroke={strokeColor} strokeWidth={3.0} strokeLinejoin="round" />
          <path d="M6 24L24 33.5L42 24" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 31.5L24 41L42 31.5" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'keycap':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M18 18V12.5C18 9.46243 15.5376 7 12.5 7C9.46243 7 7 9.46243 7 12.5C7 15.5376 9.46243 18 12.5 18H35.5C38.5376 18 41 15.5376 41 12.5C41 9.46243 38.5376 7 35.5 7C32.4624 7 30 9.46243 30 12.5V35.5C30 38.5376 32.4624 41 35.5 41C38.5376 41 41 38.5376 41 35.5C41 32.4624 38.5376 30 35.5 30H12.5C9.46243 30 7 32.4624 7 35.5C7 38.5376 9.46243 41 12.5 41C15.5376 41 18 38.5376 18 35.5V18Z"
            stroke={strokeColor}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'folder':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M6 13C6 11.3431 7.34315 10 9 10H19L23 14.5H39C40.6569 14.5 42 15.8431 42 17.5V35.5C42 37.1569 40.6569 38.5 39 38.5H9C7.34315 38.5 6 37.1569 6 35.5V13Z"
            stroke={strokeColor}
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <path d="M19 23L14.5 27L19 31M29 23L33.5 27L29 31" stroke={strokeColor} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'cursor':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon
            points="11,8 38,22 25,26 19,39"
            fill={strokeColor}
            stroke={strokeColor}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <line x1="25" y1="26" x2="36" y2="37" stroke={strokeColor} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
      )

    case 'component':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon points="24,6 31,13 24,20 17,13" stroke={strokeColor} strokeWidth={3.0} strokeLinejoin="round" />
          <polygon points="35,17 42,24 35,31 28,24" stroke={strokeColor} strokeWidth={3.0} strokeLinejoin="round" />
          <polygon points="24,28 31,35 24,42 17,35" stroke={strokeColor} strokeWidth={3.0} strokeLinejoin="round" />
          <polygon points="13,17 20,24 13,31 6,24" stroke={strokeColor} strokeWidth={3.0} strokeLinejoin="round" />
        </svg>
      )

    case 'devices':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="23" height="19" rx="2.5" stroke={strokeColor} strokeWidth={2.8} />
          <path d="M12 29V36M19 29V36M9 36H22" stroke={strokeColor} strokeWidth={2.8} strokeLinecap="round" />
          <rect x="31" y="14" width="13" height="24" rx="2.5" stroke={strokeColor} strokeWidth={2.8} />
          <line x1="35.5" y1="33.5" x2="39.5" y2="33.5" stroke={strokeColor} strokeWidth={2.6} strokeLinecap="round" />
        </svg>
      )

    case 'grid':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="7" y="7" width="15" height="14" rx="2" fill={strokeColor} stroke={strokeColor} strokeWidth={3.0} />
          <rect x="26" y="7" width="15" height="21" rx="2" stroke={strokeColor} strokeWidth={3.0} />
          <rect x="7" y="25" width="15" height="16" rx="2" stroke={strokeColor} strokeWidth={3.0} />
          <rect x="26" y="32" width="15" height="9" rx="2" stroke={strokeColor} strokeWidth={3.0} />
        </svg>
      )

    case 'inspect':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="12.5" stroke={strokeColor} strokeWidth={sw} />
          <line x1="29.5" y1="29.5" x2="41" y2="41" stroke={strokeColor} strokeWidth={3.6} strokeLinecap="round" />
          <line x1="22.5" y1="14" x2="17.5" y2="26" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" />
        </svg>
      )

    case 'arrowFn':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="7" y1="19" x2="29" y2="19" stroke={strokeColor} strokeWidth={3.8} strokeLinecap="round" />
          <line x1="7" y1="29" x2="29" y2="29" stroke={strokeColor} strokeWidth={3.8} strokeLinecap="round" />
          <path d="M26 13L39 24L26 35" stroke={strokeColor} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'array':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M16 9H9V39H16" stroke={strokeColor} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 9H39V39H32" stroke={strokeColor} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="19.5" cy="24" r="3" fill={strokeColor} />
          <circle cx="28.5" cy="24" r="3" fill={strokeColor} />
        </svg>
      )

    case 'tree':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 13L13 22M24 13L35 22" stroke={strokeColor} strokeWidth={2.8} strokeLinecap="round" />
          <path d="M13 28L8 36M13 28L19 36M35 28L29 36M35 28L40 36" stroke={strokeColor} strokeWidth={2.6} strokeLinecap="round" />
          <circle cx="24" cy="10" r="4" fill={strokeColor} />
          <circle cx="13" cy="25" r="3.6" fill={strokeColor} />
          <circle cx="35" cy="25" r="3.6" fill={strokeColor} />
          <circle cx="8" cy="39" r="3.2" fill={strokeColor} />
          <circle cx="19" cy="39" r="3.2" fill={strokeColor} />
          <circle cx="29" cy="39" r="3.2" fill={strokeColor} />
          <circle cx="40" cy="39" r="3.2" fill={strokeColor} />
        </svg>
      )

    case 'pullRequest':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <line x1="13" y1="14" x2="13" y2="34" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M35 34V21C35 16 31.5 13 27 13H22" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
          <path d="M25 8.5L20.5 13L25 17.5" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="13" cy="10.5" r="4.2" fill={strokeColor} />
          <circle cx="13" cy="37.5" r="4.2" fill={strokeColor} />
          <circle cx="35" cy="37.5" r="4.2" fill={strokeColor} />
        </svg>
      )

    case 'server':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="36" height="14" rx="2.5" stroke={strokeColor} strokeWidth={3.0} />
          <circle cx="12.5" cy="15" r="2.2" fill={strokeColor} />
          <circle cx="19" cy="15" r="2.2" fill={strokeColor} />
          <line x1="25" y1="15" x2="36" y2="15" stroke={strokeColor} strokeWidth={2.8} strokeLinecap="round" />
          <rect x="6" y="26" width="36" height="14" rx="2.5" stroke={strokeColor} strokeWidth={3.0} />
          <circle cx="12.5" cy="33" r="2.2" fill={strokeColor} />
          <circle cx="19" cy="33" r="2.2" fill={strokeColor} />
          <line x1="25" y1="33" x2="36" y2="33" stroke={strokeColor} strokeWidth={2.8} strokeLinecap="round" />
        </svg>
      )

    case 'cloud':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M14 33H35C39.4183 33 43 29.4183 43 25C43 20.9234 39.9502 17.5608 36.006 17.0637C34.6778 12.4048 30.391 9 25.3 9C19.2249 9 14.3 13.9249 14.3 20C14.3 20.1753 14.3041 20.3497 14.3122 20.523C10.7525 21.2248 8 24.3652 8 28.1C8 30.8062 10.6863 33 14 33Z"
            stroke={strokeColor}
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <line x1="25" y1="39" x2="25" y2="21" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" />
          <path d="M20 26L25 21L30 26" stroke={strokeColor} strokeWidth={3.0} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'package':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <polygon
            points="24,6 40,15 40,33 24,42 8,33 8,15"
            stroke={strokeColor}
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <path d="M8 15L24 24L40 15" stroke={strokeColor} strokeWidth={3.0} strokeLinejoin="round" />
          <line x1="24" y1="24" x2="24" y2="42" stroke={strokeColor} strokeWidth={3.0} />
        </svg>
      )

    case 'lock':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M15 21V14.5C15 9.80558 19.0294 6 24 6C28.9706 6 33 9.80558 33 14.5V21"
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          <rect x="9" y="21" width="30" height="20" rx="3" stroke={strokeColor} strokeWidth={sw} />
          <circle cx="24" cy="29.5" r="2.8" fill={strokeColor} />
          <line x1="24" y1="31.5" x2="24" y2="36.5" stroke={strokeColor} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      )

    case 'rocket':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 6C29.5 11.5 32 18.5 32 27H16C16 18.5 18.5 11.5 24 6Z"
            stroke={strokeColor}
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <path d="M16 22L10 28V32L16 29" stroke={strokeColor} strokeWidth={3.0} strokeLinejoin="round" />
          <path d="M32 22L38 28V32L32 29" stroke={strokeColor} strokeWidth={3.0} strokeLinejoin="round" />
          <circle cx="24" cy="18" r="2.8" fill={strokeColor} />
          <path d="M20 32V38M24 32V42M28 32V38" stroke={strokeColor} strokeWidth={2.8} strokeLinecap="round" />
        </svg>
      )

    case 'coffee':
      return (
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M9 17H32V33C32 36.866 28.866 40 25 40H16C12.134 40 9 36.866 9 33V17Z"
            stroke={strokeColor}
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <path
            d="M32 20H36.5C38.7091 20 40.5 21.7909 40.5 24V27C40.5 29.2091 38.7091 31 36.5 31H32"
            stroke={strokeColor}
            strokeWidth={3.0}
            strokeLinecap="round"
          />
          <path d="M15 9C15 11 17 11 17 13M24 8C24 10 26 10 26 12" stroke={strokeColor} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M16.5 26L14 28.5L16.5 31M24.5 26L27 28.5L24.5 31" stroke={strokeColor} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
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
  spec:       ShapeSpec
  x:          number
  y:          number
  homeY:      number
  vx:         number
  vy:         number
  baseVx:     number
  baseVy:     number
  rot:        number
  vRot:       number
  repelX:     number
  repelY:     number
  prox:       number
  hasPainted: boolean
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
    const maxX = Math.max(edgeMargin + 10, width - spec.size - edgeMargin - 4)
    const startX = minX + (spec.xPct / 100) * (maxX - minX)

    const minY = mode === 'section' ? 6 : 16
    const maxY = Math.max(minY + 10, height - spec.size - 10)
    const startY = mode === 'section'
      ? minY + (spec.yPct / 100) * (maxY - minY)
      : Math.max(16, (spec.yPct / 100) * Math.max(60, height - spec.size - 12))

    return {
      spec,
      x:          startX,
      y:          startY,
      homeY:      startY,
      vx:         spec.vx,
      vy:         spec.vy,
      baseVx:     spec.vx,
      baseVy:     spec.vy,
      rot:        spec.rotate,
      vRot:       spec.vRot,
      repelX:     0,
      repelY:     0,
      prox:       0,
      hasPainted: false,
    }
  })
}

function paintParticle(
  p: ParticleState,
  moverEl: HTMLDivElement | null,
  tileEl: HTMLDivElement | null,
  width: number,
  height: number,
  mode: 'page' | 'section',
  baseRestOpacity: number,
  waveOffset = 0,
): void {
  const maxDrawX = Math.max(4, width - p.spec.size - 8)
  const drawX = Math.min(maxDrawX, Math.max(4, p.x + p.repelX))
  const rawY = p.y + waveOffset + p.repelY
  const minDrawY = mode === 'section' ? 4 : 16
  const maxDrawY = Math.max(minDrawY, height - p.spec.size - 8)
  const drawY = Math.min(maxDrawY, Math.max(minDrawY, rawY))

  if (moverEl) {
    const drawRot = p.rot + p.repelX * 0.45
    const scale = 1 + p.prox * 0.16
    moverEl.style.transform = `translate3d(${drawX.toFixed(2)}px, ${drawY.toFixed(2)}px, 0) rotate(${drawRot.toFixed(2)}deg) scale(${scale.toFixed(3)})`
  }

  if (tileEl) {
    tileEl.style.opacity = (baseRestOpacity + p.prox * (0.98 - baseRestOpacity)).toFixed(3)
  }

  p.hasPainted = true
}

function RoamingField({
  specs,
  mode,
  isMono,
  reducedMotion,
  pointerRef,
  baseRestOpacity,
}: {
  specs:           ShapeSpec[]
  mode:            'page' | 'section'
  isMono:          boolean
  reducedMotion:   boolean
  pointerRef:      MutableRefObject<PointerState>
  baseRestOpacity: number
}) {
  const fieldRef     = useRef<HTMLDivElement>(null)
  const moverRefs    = useRef<(HTMLDivElement | null)[]>([])
  const tileRefs     = useRef<(HTMLDivElement | null)[]>([])
  const boundsRef    = useRef({ width: 1200, height: mode === 'section' ? 245 : 3200 })
  const particlesRef = useRef<ParticleState[] | null>(null)

  const [isVisible, setIsVisible] = useState(true)
  const [isTabVisible, setIsTabVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )

  const borderColor = isMono ? '#F0F0F0' : '#000000'
  const shadowColor = isMono ? '#F0F0F0' : '#000000'
  const glyphStroke = isMono ? '#F0F0F0' : '#000000'

  /* Sync initial & resize bounds and paint every tile immediately */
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
          const maxX = Math.max(edgeMargin + 10, nextW - p.spec.size - edgeMargin - 4)
          p.homeY = Math.max(16, (p.spec.yPct / 100) * Math.max(60, nextH - p.spec.size - 12))
          p.x = Math.min(maxX, Math.max(minX, p.x * scaleX))
          if (mode === 'section') {
            p.y = Math.min(Math.max(6, nextH - p.spec.size - 10), Math.max(6, p.y))
          } else {
            p.y = p.homeY
          }
        })
      }

      if (particlesRef.current) {
        particlesRef.current.forEach((p, idx) => {
          paintParticle(
            p,
            moverRefs.current[idx],
            tileRefs.current[idx],
            nextW,
            nextH,
            mode,
            baseRestOpacity,
          )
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

  /* Re-initialize & immediately paint particle list when spec set changes */
  useEffect(() => {
    const { width, height } = boundsRef.current
    const list = createParticles(specs, width, height, mode)
    particlesRef.current = list
    list.forEach((p, idx) => {
      paintParticle(
        p,
        moverRefs.current[idx],
        tileRefs.current[idx],
        width,
        height,
        mode,
        baseRestOpacity,
      )
    })
  }, [specs, mode, baseRestOpacity])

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

  /* Single RAF physics + edge-bounce + cursor wake loop */
  useEffect(() => {
    const fieldEl = fieldRef.current
    if (!fieldEl) return

    if (reducedMotion) {
      const { width, height } = boundsRef.current
      const list = particlesRef.current ?? createParticles(specs, width, height, mode)
      particlesRef.current = list
      list.forEach((p, idx) => {
        paintParticle(
          p,
          moverRefs.current[idx],
          tileRefs.current[idx],
          width,
          height,
          mode,
          baseRestOpacity,
        )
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

        /* Crisp screen/container edge bounce accounting for 4px 3D extrusion shadow */
        const minX = edgeMargin
        const maxX = Math.max(edgeMargin + 10, width - spec.size - edgeMargin - 4)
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
          const maxY = Math.max(12, height - spec.size - 10)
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
          p.y = Math.max(
            16,
            p.homeY + Math.sin(elapsed * spec.waveFreq + spec.phase) * Math.max(28, spec.waveAmp * 3),
          )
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

        if (mode === 'page' && p.hasPainted) {
          const screenY = rect.top + p.y
          if (screenY < -280 || screenY > vpH + 280) {
            continue
          }
        }

        paintParticle(
          p,
          moverRefs.current[i],
          tileRefs.current[i],
          width,
          height,
          mode,
          baseRestOpacity,
          waveOffset,
        )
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
          <StickerTile
            ref={el => { tileRefs.current[idx] = el }}
            $bg={isMono ? '#1A1A1A' : spec.accent}
            $border={borderColor}
            $shadow={shadowColor}
            $size={spec.size}
            $restOpacity={baseRestOpacity}
          >
            <ShapeGraphic
              kind={spec.kind}
              size={spec.size}
              strokeColor={glyphStroke}
            />
          </StickerTile>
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
        isMono={ctx.isMono}
        reducedMotion={ctx.reducedMotion}
        pointerRef={ctx.pointerRef}
        baseRestOpacity={0.38}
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

  const ctxValue = useMemo<BackdropCtxValue>(() => ({
    pointerRef,
    isMono: isMonoTheme,
    reducedMotion,
  }), [isMonoTheme, reducedMotion])

  return (
    <BackdropContext.Provider value={ctxValue}>
      <BackdropRoot>
        <ShapesLayer aria-hidden="true">
          <RoamingField
            specs={BACKDROP_SHAPES}
            mode="page"
            isMono={isMonoTheme}
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
            baseRestOpacity={0.56}
          />
        </ShapesLayer>

        <ContentLayer>{children}</ContentLayer>
      </BackdropRoot>
    </BackdropContext.Provider>
  )
}
