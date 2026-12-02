import type { IconType } from 'react-icons'
import {
  SiReact,
  SiTypescript,
  SiJavascript,
  SiHtml5,
  SiStyledcomponents,
  SiVite,
  SiFramer,
  SiJquery,
  SiTailwindcss,
  SiNextdotjs,
  SiNodedotjs,
  SiExpress,
  SiPython,
  SiPostgresql,
  SiPrisma,
  SiMysql,
  SiMongodb,
  SiFirebase,
  SiSupabase,
  SiGit,
  SiGithub,
  SiFigma,
  SiDocker,
} from 'react-icons/si'
import { FaCss3Alt, FaUniversalAccess, FaLightbulb, FaPuzzlePiece } from 'react-icons/fa'
import { VscVscode } from 'react-icons/vsc'
import { TbApi, TbSparkles } from 'react-icons/tb'
import {
  FiDatabase,
  FiRefreshCw,
  FiMessageSquare,
  FiUsers,
  FiCompass,
  FiCode,
} from 'react-icons/fi'

export interface SkillIconEntry {
  Icon: IconType
  color: string
}

const SKILL_ICON_MAP: Record<string, SkillIconEntry> = {
  /* Frontend */
  'react':             { Icon: SiReact,            color: '#00B7E6' },
  'react.js':          { Icon: SiReact,            color: '#00B7E6' },
  'typescript':        { Icon: SiTypescript,       color: '#3178C6' },
  'javascript':        { Icon: SiJavascript,       color: '#D9A900' },
  'html':              { Icon: SiHtml5,            color: '#E34F26' },
  'html5':             { Icon: SiHtml5,            color: '#E34F26' },
  'css':               { Icon: FaCss3Alt,          color: '#1572B6' },
  'css3':              { Icon: FaCss3Alt,          color: '#1572B6' },
  'styled components': { Icon: SiStyledcomponents, color: '#DB7093' },
  'vite':              { Icon: SiVite,             color: '#646CFF' },
  'framer motion':     { Icon: SiFramer,           color: '#0055FF' },
  'jquery':            { Icon: SiJquery,           color: '#0769AD' },
  'tailwind':          { Icon: SiTailwindcss,      color: '#06B6D4' },
  'tailwindcss':       { Icon: SiTailwindcss,      color: '#06B6D4' },
  'tailwind css':      { Icon: SiTailwindcss,      color: '#06B6D4' },
  'next.js':           { Icon: SiNextdotjs,        color: '#111111' },

  /* Backend */
  'node.js':           { Icon: SiNodedotjs,        color: '#3C873A' },
  'express':           { Icon: SiExpress,          color: '#111111' },
  'python':            { Icon: SiPython,           color: '#3776AB' },
  'rest apis':         { Icon: TbApi,              color: '#E11D48' },
  'rest api':          { Icon: TbApi,              color: '#E11D48' },

  /* Database */
  'sql':               { Icon: FiDatabase,         color: '#0047FF' },
  'postgresql':        { Icon: SiPostgresql,       color: '#336791' },
  'prisma':            { Icon: SiPrisma,           color: '#2D3748' },
  'mysql':             { Icon: SiMysql,            color: '#4479A1' },
  'mongodb':           { Icon: SiMongodb,          color: '#47A248' },
  'firebase':          { Icon: SiFirebase,         color: '#DD2C00' },
  'supabase':          { Icon: SiSupabase,         color: '#249361' },

  /* Tools & Design */
  'git':               { Icon: SiGit,              color: '#F05032' },
  'github':            { Icon: SiGithub,           color: '#181717' },
  'vs code':           { Icon: VscVscode,          color: '#007ACC' },
  'figma':             { Icon: SiFigma,            color: '#F24E1E' },
  'docker':            { Icon: SiDocker,           color: '#2496ED' },

  /* Process & Core Skills */
  'agile / scrum':           { Icon: FiRefreshCw,       color: '#0047FF' },
  'ai-assisted development': { Icon: TbSparkles,        color: '#7C3AED' },
  'accessibility (wcag)':    { Icon: FaUniversalAccess, color: '#0047FF' },
  'creativity':              { Icon: FaLightbulb,       color: '#D97706' },
  'strong communication':    { Icon: FiMessageSquare,   color: '#0047FF' },
  'team collaboration':      { Icon: FiUsers,           color: '#008A3E' },
  'problem solving':         { Icon: FaPuzzlePiece,     color: '#E11D48' },
  'adaptability':            { Icon: FiCompass,         color: '#0D9488' },
}

export function getSkillIcon(name: string): SkillIconEntry {
  const key = name.trim().toLowerCase()
  return SKILL_ICON_MAP[key] ?? { Icon: FiCode, color: 'currentColor' }
}
