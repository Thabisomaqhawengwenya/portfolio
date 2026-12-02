/**
 * publicService.ts
 * Read-only Firestore access for the public portfolio.
 * No auth required — Firestore security rules must allow
 * `read` on these collections for unauthenticated users.
 */
import {
  collection, doc,
  getDocs, getDoc,
} from 'firebase/firestore'
import { db } from './config'
import type { Project, SkillGroup, ExperienceItem, HeroContent, Certificate, SectionVisibility } from '../types'
import { DEFAULT_SECTION_VISIBILITY } from '../types'
import type { AdminSettings } from '../admin/context/AdminContext'
import { HERO_DEFAULTS } from './firestoreService'

import { projects     as staticProjects     } from '../data/projects'
import { skillGroups  as staticSkills       } from '../data/skills'
import { experience   as staticExperience   } from '../data/experience'
import { certificates as staticCertificates } from '../data/certificates'

const DEFAULT_SETTINGS: AdminSettings = {
  bio:         'Front-End Developer and Junior Software Developer building responsive web interfaces and user-friendly applications with HTML, CSS, JavaScript, and React.js.',
  githubUrl:   'https://github.com/Thabisomaqhawengwenya',
  linkedinUrl: 'https://www.linkedin.com/in/maqhawe-ngwenya/',
  email:       'Thabisomaqhawengwenya@gmail.com',
  phone:       '+263 787755074',
  location:    'Bulawayo, Zimbabwe',
}

async function tryFetch<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn() } catch { return fallback }
}

export async function publicGetProjects(): Promise<Project[]> {
  return tryFetch(async () => {
    const snap = await getDocs(collection(db, 'projects'))
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Project))
    if (!list.length) return staticProjects
    return list.sort((a, b) => {
      const ordA = typeof a.order === 'number' ? a.order : 999999
      const ordB = typeof b.order === 'number' ? b.order : 999999
      return ordA - ordB
    })
  }, staticProjects)
}

export async function publicGetSkills(): Promise<SkillGroup[]> {
  return tryFetch(async () => {
    const snap = await getDocs(collection(db, 'skills'))
    const list = snap.docs.map(d => d.data() as SkillGroup)
    if (!list.length) return staticSkills
    return list.sort((a, b) => {
      const ordA = typeof a.order === 'number' ? a.order : 999999
      const ordB = typeof b.order === 'number' ? b.order : 999999
      return ordA - ordB
    })
  }, staticSkills)
}

export async function publicGetJourney(): Promise<ExperienceItem[]> {
  return tryFetch(async () => {
    const snap = await getDocs(collection(db, 'journey'))
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as ExperienceItem))
    if (!list.length) return staticExperience
    return list.sort((a, b) => {
      const hasOrdA = typeof a.order === 'number'
      const hasOrdB = typeof b.order === 'number'
      if (hasOrdA && hasOrdB) return (a.order as number) - (b.order as number)
      if (hasOrdA) return -1
      if (hasOrdB) return 1
      return (b.startDate || '').localeCompare(a.startDate || '')
    })
  }, staticExperience)
}

export async function publicGetSettings(): Promise<AdminSettings> {
  return tryFetch(async () => {
    const snap = await getDoc(doc(db, 'settings', 'main'))
    return snap.exists() ? { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<AdminSettings>) } : DEFAULT_SETTINGS
  }, DEFAULT_SETTINGS)
}

export async function publicGetHeroContent(): Promise<HeroContent> {
  return tryFetch(async () => {
    const snap = await getDoc(doc(db, 'heroContent', 'main'))
    return snap.exists() ? snap.data() as HeroContent : HERO_DEFAULTS
  }, HERO_DEFAULTS)
}

export async function publicGetCertificates(): Promise<Certificate[]> {
  return tryFetch(async () => {
    const snap = await getDocs(collection(db, 'certificates'))
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Certificate))
    if (!list.length) return staticCertificates
    return list.sort((a, b) => {
      const ordA = typeof a.order === 'number' ? a.order : 999999
      const ordB = typeof b.order === 'number' ? b.order : 999999
      return ordA - ordB
    })
  }, staticCertificates)
}

export async function publicGetSectionVisibility(): Promise<SectionVisibility> {
  return tryFetch(async () => {
    const snap = await getDoc(doc(db, 'settings', 'sections'))
    return snap.exists() ? { ...DEFAULT_SECTION_VISIBILITY, ...snap.data() } as SectionVisibility : DEFAULT_SECTION_VISIBILITY
  }, DEFAULT_SECTION_VISIBILITY)
}
