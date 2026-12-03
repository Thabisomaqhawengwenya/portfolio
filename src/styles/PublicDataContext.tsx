/* eslint-disable react-refresh/only-export-components */
/**
 * PublicDataContext
 * Loads portfolio content from Firestore on mount.
 * Available to all public portfolio components — no auth needed.
 * Falls back to static data files if Firestore is unreachable.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { Project, SkillGroup, ExperienceItem, HeroContent, Certificate, GitHubStats, SectionVisibility } from '../types'
import { DEFAULT_SECTION_VISIBILITY } from '../types'
import type { AdminSettings } from '../admin/context/AdminContext'
import {
  publicGetProjects, publicGetSkills, publicGetJourney,
  publicGetSettings, publicGetHeroContent, publicGetCertificates,
  publicGetSectionVisibility,
} from '../firebase/publicService'
import { projects     as staticProjects     } from '../data/projects'
import { skillGroups  as staticSkills       } from '../data/skills'
import { experience   as staticExperience   } from '../data/experience'
import { certificates as staticCertificates } from '../data/certificates'
import { HERO_DEFAULTS } from '../firebase/firestoreService'
import {
  getOrUpdateGitHubStats,
  getCachedGitHubStats,
  DEFAULT_GITHUB_STATS,
  GITHUB_STATS_UPDATE_INTERVAL_MS,
  GITHUB_STATS_STORAGE_KEY,
  GITHUB_STATS_EVENT,
  extractGitHubUsername,
} from '../services/githubService'

const CACHED_SECTIONS_KEY = 'portfolio_section_visibility'
const getCachedSections = (): SectionVisibility => {
  if (typeof window === 'undefined') return DEFAULT_SECTION_VISIBILITY
  try {
    const raw = localStorage.getItem(CACHED_SECTIONS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...DEFAULT_SECTION_VISIBILITY, ...parsed }
    }
  } catch (err) {
    console.warn('[PublicData] Failed reading section visibility cache:', err)
  }
  return DEFAULT_SECTION_VISIBILITY
}

const DEFAULT_SETTINGS: AdminSettings = {
  bio:         'Front-End Developer and Junior Software Developer building responsive web interfaces and user-friendly applications with HTML, CSS, JavaScript, and React.js.',
  githubUrl:   'https://github.com/Thabisomaqhawengwenya',
  linkedinUrl: 'https://www.linkedin.com/in/maqhawe-ngwenya/',
  email:       'Thabisomaqhawengwenya@gmail.com',
  phone:       '+263 787755074',
  location:    'Bulawayo, Zimbabwe',
}

interface PublicCtx {
  projects:           Project[]
  skillGroups:        SkillGroup[]
  journey:            ExperienceItem[]
  certificates:       Certificate[]
  settings:           AdminSettings
  heroContent:        HeroContent
  githubStats:        GitHubStats
  syncingGitHub:      boolean
  refreshGitHubStats: () => Promise<void>
  sectionVisibility:  SectionVisibility
  loading:            boolean
}

const Ctx = createContext<PublicCtx>({
  projects:           staticProjects,
  skillGroups:        staticSkills,
  journey:            staticExperience,
  certificates:       staticCertificates,
  settings:           DEFAULT_SETTINGS,
  heroContent:        HERO_DEFAULTS,
  githubStats:        DEFAULT_GITHUB_STATS,
  syncingGitHub:      false,
  refreshGitHubStats: async () => {},
  sectionVisibility:  DEFAULT_SECTION_VISIBILITY,
  loading:            true,
})

export function PublicDataProvider({ children }: { children: ReactNode }) {
  const [projects,          setProjects]          = useState<Project[]>(staticProjects)
  const [skillGroups,       setSkillGroups]       = useState<SkillGroup[]>(staticSkills)
  const [journey,           setJourney]           = useState<ExperienceItem[]>(staticExperience)
  const [certificates,      setCertificates]      = useState<Certificate[]>(staticCertificates)
  const [settings,          setSettings]          = useState<AdminSettings>(DEFAULT_SETTINGS)
  const [heroContent,       setHeroContent]       = useState<HeroContent>(HERO_DEFAULTS)
  const [githubStats,       setGithubStats]       = useState<GitHubStats>(
    () => getCachedGitHubStats(extractGitHubUsername(DEFAULT_SETTINGS.githubUrl)) || DEFAULT_GITHUB_STATS,
  )
  const [syncingGitHub,     setSyncingGitHub]     = useState(false)
  const [sectionVisibility, setSectionVisibility] = useState<SectionVisibility>(getCachedSections)
  const [loading,           setLoading]           = useState(true)

  useEffect(() => {
    /* Load all public data concurrently */
    Promise.all([
      publicGetProjects(),
      publicGetSkills(),
      publicGetJourney(),
      publicGetSettings(),
      publicGetHeroContent(),
      publicGetCertificates(),
      publicGetSectionVisibility(),
    ]).then(([p, s, j, st, h, c, sec]) => {
      setProjects(p)
      setSkillGroups(s)
      setJourney(j)
      setSettings(st)
      setHeroContent(h)
      setCertificates(c)
      setSectionVisibility(sec)
      try {
        localStorage.setItem(CACHED_SECTIONS_KEY, JSON.stringify(sec))
      } catch (err) {
        console.warn('[PublicData] Failed caching section visibility:', err)
      }
    }).catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const refreshGitHubStats = useCallback(async () => {
    const username = extractGitHubUsername(settings.githubUrl)
    setSyncingGitHub(true)
    try {
      const fresh = await getOrUpdateGitHubStats(username, true)
      setGithubStats(fresh)
    } finally {
      setSyncingGitHub(false)
    }
  }, [settings.githubUrl])

  /* ─── 15-Minute Live GitHub Stats Lifecycle & Cross-Tab Sync ─── */
  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | null = null
    let active = true
    const username = extractGitHubUsername(settings.githubUrl)

    const syncStats = async (force = false) => {
      const cached = getCachedGitHubStats(username)
      const needsFetch =
        force ||
        !cached ||
        cached.lastUpdated <= 0 ||
        Date.now() - cached.lastUpdated >= GITHUB_STATS_UPDATE_INTERVAL_MS

      if (needsFetch) {
        await Promise.resolve()
        if (!active) return
        setSyncingGitHub(true)
      }

      try {
        const fresh = await getOrUpdateGitHubStats(username, force)
        if (!active) return
        setGithubStats(fresh)

        // Schedule next refresh cleanly (retry in 60s if never synced / failed)
        const nextDelay =
          fresh.lastUpdated > 0
            ? Math.max(15_000, GITHUB_STATS_UPDATE_INTERVAL_MS - (Date.now() - fresh.lastUpdated))
            : 60_000

        if (timerId) clearTimeout(timerId)
        timerId = setTimeout(() => {
          if (active) syncStats(true)
        }, nextDelay)
      } finally {
        if (active) setSyncingGitHub(false)
      }
    }

    // Initial check (reads valid cache or fetches live immediately)
    syncStats(false)

    // Window focus/visibility check: refresh if 15m elapsed while inactive
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const cached = getCachedGitHubStats(username)
        if (!cached || Date.now() - cached.lastUpdated >= GITHUB_STATS_UPDATE_INTERVAL_MS) {
          syncStats(true)
        }
      }
    }

    const onStatsEvent = (e: Event) => {
      const detail = (e as CustomEvent<GitHubStats>).detail
      if (!detail || !active) return
      if (!detail.username || detail.username.toLowerCase() === username.toLowerCase()) {
        setGithubStats(detail)
      }
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key !== GITHUB_STATS_STORAGE_KEY || !active) return
      const updated = getCachedGitHubStats(username)
      if (updated) setGithubStats(updated)
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener(GITHUB_STATS_EVENT, onStatsEvent)
    window.addEventListener('storage', onStorage)

    return () => {
      active = false
      if (timerId) clearTimeout(timerId)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener(GITHUB_STATS_EVENT, onStatsEvent)
      window.removeEventListener('storage', onStorage)
    }
  }, [settings.githubUrl])

  return (
    <Ctx.Provider
      value={{
        projects,
        skillGroups,
        journey,
        certificates,
        settings,
        heroContent,
        githubStats,
        syncingGitHub,
        refreshGitHubStats,
        sectionVisibility,
        loading,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const usePublicData = () => useContext(Ctx)
