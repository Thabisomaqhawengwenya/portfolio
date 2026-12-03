import type { GitHubStats, GitHubSyncStatus } from '../types'

export const GITHUB_STATS_STORAGE_KEY = 'portfolio_github_stats_cache_v2'
export const GITHUB_STATS_EVENT = 'portfolio:github-stats-updated'
export const GITHUB_STATS_UPDATE_INTERVAL_MS = 15 * 60 * 1000 // 15 minutes

export const DEFAULT_GITHUB_STATS: GitHubStats = {
  projectCount: 102,
  commitCount: 544,
  lastUpdated: 0,
  username: 'Thabisomaqhawengwenya',
  status: 'offline',
}

/**
 * Extracts username from a full GitHub URL (e.g. 'https://github.com/Thabisomaqhawengwenya')
 * or returns clean username directly.
 */
export function extractGitHubUsername(inputUrlOrUsername?: string): string {
  const fallback = 'Thabisomaqhawengwenya'
  if (!inputUrlOrUsername || typeof inputUrlOrUsername !== 'string') return fallback

  const trimmed = inputUrlOrUsername.trim()
  if (!trimmed) return fallback

  try {
    if (trimmed.includes('github.com/')) {
      const segment = trimmed.split('github.com/')[1].split(/[/?#]/)[0].trim()
      return segment.replace(/[^a-zA-Z0-9_-]/g, '') || fallback
    }
  } catch {
    return fallback
  }

  return trimmed.replace(/[^a-zA-Z0-9_-]/g, '') || fallback
}

export function getCachedGitHubStats(expectedUsername?: string): GitHubStats | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(GITHUB_STATS_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as GitHubStats
    if (
      typeof parsed?.projectCount === 'number' &&
      typeof parsed?.commitCount === 'number' &&
      typeof parsed?.lastUpdated === 'number' &&
      parsed.projectCount > 0 &&
      parsed.commitCount >= 0 &&
      parsed.lastUpdated > 0
    ) {
      if (
        expectedUsername &&
        parsed.username &&
        parsed.username.toLowerCase() !== expectedUsername.toLowerCase()
      ) {
        return null
      }
      return { ...parsed, status: 'cached' }
    }
  } catch (err) {
    console.warn('[GitHubStats] Failed reading localStorage cache:', err)
  }
  return null
}

export function setCachedGitHubStats(stats: GitHubStats): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(GITHUB_STATS_STORAGE_KEY, JSON.stringify(stats))
    window.dispatchEvent(new CustomEvent<GitHubStats>(GITHUB_STATS_EVENT, { detail: stats }))
  } catch (err) {
    console.warn('[GitHubStats] Failed writing localStorage cache:', err)
  }
}

export function formatRelativeSyncTime(lastUpdated: number, nowMs = Date.now()): string {
  if (!lastUpdated || lastUpdated <= 0) return 'Not synced yet'
  const diffSec = Math.max(0, Math.floor((nowMs - lastUpdated) / 1000))
  if (diffSec < 60) return 'Synced just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `Synced ${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `Synced ${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  return `Synced ${diffDay}d ago`
}

/**
 * Performs live network requests to GitHub REST API to get:
 * 1. public_repos count from user profile
 * 2. total_count of authored commits from commit search API
 */
export async function fetchLiveGitHubStats(
  usernameInput?: string,
  fallbackStats?: GitHubStats
): Promise<GitHubStats> {
  const username = extractGitHubUsername(usernameInput)
  const cached = getCachedGitHubStats(username)
  const fallback: GitHubStats = fallbackStats ?? cached ?? { ...DEFAULT_GITHUB_STATS, username }

  let userOk = false
  let commitOk = false
  let rateLimited = false
  let projectCount = fallback.projectCount
  let commitCount = fallback.commitCount

  try {
    const [userOutcome, commitOutcome] = await Promise.allSettled([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        cache: 'no-store',
        headers: {
          Accept: 'application/vnd.github+json',
        },
      }),
      fetch(`https://api.github.com/search/commits?q=${encodeURIComponent(`author:${username}`)}&per_page=1`, {
        cache: 'no-store',
        headers: {
          Accept: 'application/vnd.github+json',
        },
      }),
    ])

    if (userOutcome.status === 'fulfilled') {
      const userRes = userOutcome.value
      if (userRes.status === 403 || userRes.status === 429) rateLimited = true
      if (userRes.ok) {
        const userData = await userRes.json()
        if (typeof userData.public_repos === 'number' && userData.public_repos > 0) {
          projectCount = userData.public_repos
          userOk = true
        }
      } else {
        console.warn(`[GitHubStats] GitHub users API returned HTTP ${userRes.status}`)
      }
    } else {
      console.warn('[GitHubStats] GitHub users request failed:', userOutcome.reason)
    }

    if (commitOutcome.status === 'fulfilled') {
      const commitRes = commitOutcome.value
      if (commitRes.status === 403 || commitRes.status === 429) rateLimited = true
      if (commitRes.ok) {
        const commitData = await commitRes.json()
        if (typeof commitData.total_count === 'number' && commitData.total_count >= 0) {
          commitCount = commitData.total_count
          commitOk = true
        }
      } else {
        console.warn(`[GitHubStats] GitHub commits search API returned HTTP ${commitRes.status}`)
      }
    } else {
      console.warn('[GitHubStats] GitHub commits search failed:', commitOutcome.reason)
    }

    if (!userOk && !commitOk) {
      return {
        ...fallback,
        username,
        status: rateLimited ? 'rate-limited' : 'offline',
        error: rateLimited ? 'GitHub API rate limit reached' : 'Could not reach GitHub API',
      }
    }

    const status: GitHubSyncStatus = userOk && commitOk ? 'live' : 'partial'
    const updatedStats: GitHubStats = {
      projectCount,
      commitCount,
      lastUpdated: Date.now(),
      username,
      status,
      ...(status === 'partial' && rateLimited ? { error: 'Partial sync (rate limit)' } : {}),
    }

    setCachedGitHubStats(updatedStats)
    return updatedStats
  } catch (error) {
    console.error('[GitHubStats] Network error fetching GitHub stats:', error)
    return {
      ...fallback,
      username,
      status: rateLimited ? 'rate-limited' : 'offline',
      error: 'Could not reach GitHub API',
    }
  }
}

/**
 * Returns cached stats if less than 15 minutes old, otherwise fetches live metrics.
 */
export async function getOrUpdateGitHubStats(
  usernameInput?: string,
  forceRefresh = false
): Promise<GitHubStats> {
  const username = extractGitHubUsername(usernameInput)
  const cached = getCachedGitHubStats(username)
  const now = Date.now()

  if (
    !forceRefresh &&
    cached &&
    cached.lastUpdated > 0 &&
    now - cached.lastUpdated < GITHUB_STATS_UPDATE_INTERVAL_MS
  ) {
    return cached
  }

  return fetchLiveGitHubStats(username, cached ?? undefined)
}
