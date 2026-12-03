import { useEffect, useState, useCallback } from 'react'
import styled from 'styled-components'
import { motion } from 'framer-motion'
import { FiFolder, FiCode, FiMail, FiTrendingUp, FiActivity, FiArrowRight, FiGlobe, FiAward, FiGithub, FiSliders } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext'
import { analyticsPromise } from '../../firebase/config'
import {
  getOrUpdateGitHubStats,
  getCachedGitHubStats,
  DEFAULT_GITHUB_STATS,
  extractGitHubUsername,
  GITHUB_STATS_EVENT,
  GITHUB_STATS_STORAGE_KEY,
  formatRelativeSyncTime,
} from '../../services/githubService'
import {
  subscribeToAnalytics,
  getAnalyticsSummary,
} from '../../services/analyticsService'
import type { GitHubStats, AnalyticsSummary } from '../../types'
import { DEFAULT_ANALYTICS_SUMMARY } from '../../types'

/* ─── Styled ─── */
const PageTitle = styled.h1`font-family:${({theme})=>theme.typography.fontDisplay};font-size:${({theme})=>theme.typography.sizes['3xl']};font-weight:700;color:${({theme})=>theme.colors.text};letter-spacing:-0.03em;margin-bottom:0.5rem;`
const PageSub = styled.p`font-family:${({theme})=>theme.typography.fontMono};font-size:${({theme})=>theme.typography.sizes.xs};color:${({theme})=>theme.colors.textFaint};text-transform:uppercase;letter-spacing:0.1em;margin-bottom:2.5rem;`
const StatsGrid = styled.div`display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:0;border:3px solid ${({theme})=>theme.colors.border};box-shadow:${({theme})=>theme.shadows.md};margin-bottom:2.5rem;`
const StatCard = styled(motion(Link))`display:flex;flex-direction:column;gap:0.5rem;padding:1.5rem;background:${({theme})=>theme.colors.surface};border-right:3px solid ${({theme})=>theme.colors.border};text-decoration:none;transition:background 0.15s;&:last-child{border-right:none;}&:hover{background:${({theme})=>theme.colors.surfaceAlt};}@media(max-width:900px){border-right:none;border-bottom:3px solid ${({theme})=>theme.colors.border};&:last-child{border-bottom:none;}}`
const StatIcon = styled.div<{$color:string}>`width:40px;height:40px;display:flex;align-items:center;justify-content:center;background:${({$color})=>$color};border:2px solid ${({theme})=>theme.colors.border};font-size:1.1rem;color:#000;margin-bottom:0.5rem;`
const StatValue = styled.p`font-family:${({theme})=>theme.typography.fontDisplay};font-size:${({theme})=>theme.typography.sizes['3xl']};font-weight:700;color:${({theme})=>theme.colors.text};letter-spacing:-0.04em;line-height:1;`
const StatLabel = styled.p`font-family:${({theme})=>theme.typography.fontMono};font-size:${({theme})=>theme.typography.sizes.xs};font-weight:700;color:${({theme})=>theme.colors.textFaint};text-transform:uppercase;letter-spacing:0.1em;`
const UnreadBadge = styled.span`font-family:'Space Mono',monospace;font-size:0.65rem;background:#FF3C2F;color:#fff;padding:0.1rem 0.45rem;border:1.5px solid ${({theme})=>theme.colors.border};vertical-align:middle;margin-left:0.5rem;`
const SectionTitle = styled.h2`font-family:${({theme})=>theme.typography.fontDisplay};font-size:${({theme})=>theme.typography.sizes.xl};font-weight:700;color:${({theme})=>theme.colors.text};letter-spacing:-0.02em;margin-bottom:1rem;`
const MsgList = styled.div`border:3px solid ${({theme})=>theme.colors.border};box-shadow:${({theme})=>theme.shadows.sm};`
const MsgRow = styled.div<{$unread:boolean}>`display:grid;grid-template-columns:1fr auto;gap:1rem;padding:1rem 1.25rem;border-bottom:2px solid ${({theme})=>theme.colors.borderSubtle};background:${({$unread,theme})=>$unread?theme.colors.surfaceAlt:theme.colors.surface};&:last-child{border-bottom:none;}`
const MsgName = styled.p`font-family:${({theme})=>theme.typography.fontBody};font-size:${({theme})=>theme.typography.sizes.sm};font-weight:700;color:${({theme})=>theme.colors.text};`
const MsgSnippet = styled.p`font-size:${({theme})=>theme.typography.sizes.xs};color:${({theme})=>theme.colors.textMuted};margin-top:0.25rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:400px;`
const MsgDate = styled.span`font-family:'Space Mono',monospace;font-size:0.65rem;color:${({theme})=>theme.colors.textFaint};white-space:nowrap;`
const EmptyState = styled.div`padding:2.5rem;text-align:center;font-family:'Space Mono',monospace;font-size:${({theme})=>theme.typography.sizes.sm};color:${({theme})=>theme.colors.textFaint};background:${({theme})=>theme.colors.surface};`
const QuickLinks = styled.div`display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:2.5rem;`
const QuickLink = styled(motion(Link))`display:inline-flex;align-items:center;gap:0.5rem;font-family:'Space Mono',monospace;font-size:${({theme})=>theme.typography.sizes.xs};font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#000;background:${({theme})=>theme.colors.primary};padding:0.55rem 1.1rem;border:2px solid ${({theme})=>theme.colors.border};text-decoration:none;box-shadow:${({theme})=>theme.shadows.sm};&:hover{transform:translate(-2px,-2px);box-shadow:${({theme})=>theme.shadows.md};}`

/* Analytics card */
const AnalyticsCard = styled.div`border:3px solid ${({theme})=>theme.colors.border};box-shadow:${({theme})=>theme.shadows.md};background:${({theme})=>theme.colors.surface};margin-bottom:2.5rem;`
const AnalyticsHead = styled.div`display:flex;align-items:center;justify-content:space-between;padding:0.875rem 1.25rem;border-bottom:3px solid ${({theme})=>theme.colors.border};background:${({theme})=>theme.colors.surfaceAlt};gap:1rem;flex-wrap:wrap;`
const AnalyticsLabel = styled.p`font-family:'Space Mono',monospace;font-size:0.65rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:${({theme})=>theme.colors.textMuted};`
const AnalyticsBody = styled.div`padding:1.25rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:1rem;`
const AMetric = styled.div`display:flex;flex-direction:column;gap:0.25rem;`
const AValue = styled.p`font-family:${({theme})=>theme.typography.fontDisplay};font-size:${({theme})=>theme.typography.sizes['2xl']};font-weight:700;color:${({theme})=>theme.colors.text};letter-spacing:-0.03em;line-height:1;font-variant-numeric:tabular-nums;`
const ALabel = styled.p`font-family:'Space Mono',monospace;font-size:0.6rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:${({theme})=>theme.colors.textFaint};`
const AnalyticsNote = styled.p`font-family:'Space Mono',monospace;font-size:0.65rem;color:${({theme})=>theme.colors.textFaint};padding:0 1.25rem 1rem;line-height:1.6;`
const GaLink = styled.a`color:${({theme})=>theme.colors.primary};text-decoration:none;&:hover{text-decoration:underline;}`
const ActionButton = styled.button`background:none;border:1px solid currentColor;padding:2px 8px;font-size:0.65rem;font-family:'Space Mono',monospace;font-weight:700;cursor:pointer;text-transform:uppercase;color:${({theme})=>theme.colors.text};transition:background 0.15s, transform 0.1s;&:hover{background:${({theme})=>theme.colors.surface};}&:active{transform:scale(0.97);}&:disabled{cursor:not-allowed;opacity:0.6;}`
const LiveIndicator = styled.span`display:inline-flex;align-items:center;gap:0.35rem;font-family:'Space Mono',monospace;font-size:0.65rem;font-weight:700;color:#00C853;text-transform:uppercase;letter-spacing:0.05em;span{width:7px;height:7px;border-radius:50%;background:#00C853;box-shadow:0 0 6px rgba(0,200,83,0.7);}`

export default function Overview() {
  const { projects, certificates, skillGroups, messages, journey, settings, sectionVisibility } = useAdmin()
  const unread = messages.filter(m => !m.read).length
  const totalSkills = skillGroups.reduce((a,g)=>a+g.skills.length, 0)
  const activeSectionsCount = Object.values(sectionVisibility).filter(Boolean).length
  const [gaReady, setGaReady] = useState(false)
  const [analyticsSummary, setAnalyticsSummary] = useState<AnalyticsSummary>(DEFAULT_ANALYTICS_SUMMARY)
  const [refreshingAnalytics, setRefreshingAnalytics] = useState(false)
  const [ghStats, setGhStats] = useState<GitHubStats>(
    () => getCachedGitHubStats(extractGitHubUsername(settings.githubUrl)) || DEFAULT_GITHUB_STATS,
  )
  const [syncingGh, setSyncingGh] = useState(false)

  useEffect(() => {
    analyticsPromise.then(a => setGaReady(!!a)).catch(() => setGaReady(false))
  }, [])

  useEffect(() => {
    const unsub = subscribeToAnalytics(summary => {
      setAnalyticsSummary(summary)
    })
    return () => unsub()
  }, [])

  const handleRefreshAnalytics = useCallback(async () => {
    setRefreshingAnalytics(true)
    const fresh = await getAnalyticsSummary()
    setAnalyticsSummary(fresh)
    setRefreshingAnalytics(false)
  }, [])

  useEffect(() => {
    let active = true
    const username = extractGitHubUsername(settings.githubUrl)

    getOrUpdateGitHubStats(username).then(stats => {
      if (active) setGhStats(stats)
    })

    const onStatsEvent = (e: Event) => {
      const detail = (e as CustomEvent<GitHubStats>).detail
      if (!detail || !active) return
      if (!detail.username || detail.username.toLowerCase() === username.toLowerCase()) {
        setGhStats(detail)
      }
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key !== GITHUB_STATS_STORAGE_KEY || !active) return
      const updated = getCachedGitHubStats(username)
      if (updated) setGhStats(updated)
    }

    window.addEventListener(GITHUB_STATS_EVENT, onStatsEvent)
    window.addEventListener('storage', onStorage)

    return () => {
      active = false
      window.removeEventListener(GITHUB_STATS_EVENT, onStatsEvent)
      window.removeEventListener('storage', onStorage)
    }
  }, [settings.githubUrl])

  const handleManualSync = async () => {
    setSyncingGh(true)
    try {
      const username = extractGitHubUsername(settings.githubUrl)
      const updated = await getOrUpdateGitHubStats(username, true)
      setGhStats(updated)
    } finally {
      setSyncingGh(false)
    }
  }

  const ghStatusText = syncingGh
    ? 'Syncing…'
    : ghStats.status === 'live'
      ? 'Live'
      : ghStats.status === 'cached'
        ? 'Cached'
        : ghStats.status === 'partial'
          ? 'Partial'
          : ghStats.status === 'rate-limited'
            ? 'Rate Limited'
            : 'Offline'

  const stats = [
    { label:'Sections Active', value:`${activeSectionsCount}/9`, icon:<FiSliders/>, color:'#FFE500', to:'/admin/sections' },
    { label:'Projects',        value:projects.length,            icon:<FiFolder/>,  color:'#FFE500', to:'/admin/projects' },
    { label:'Certificates',    value:certificates.length,        icon:<FiAward/>,   color:'#FF6B9D', to:'/admin/certificates' },
    { label:'Skill Groups',    value:skillGroups.length,         icon:<FiCode/>,    color:'#0047FF', to:'/admin/skills' },
    { label:'Total Skills',    value:totalSkills,                 icon:<FiTrendingUp/>, color:'#00C853', to:'/admin/skills' },
    { label:'Journey',         value:journey.length,             icon:<FiActivity/>,   color:'#FFA500', to:'/admin/journey' },
    { label:'Messages',        value:messages.length,            icon:<FiMail/>,       color:'#FF3C2F', to:'/admin/messages' },
  ]

  return (
    <div>
      <PageTitle>Welcome back.</PageTitle>
      <PageSub>Maqhawe Ngwenya — Portfolio Dashboard · {settings.location}</PageSub>

      {/* Stats */}
      <StatsGrid>
        {stats.map((s,i)=>(
          <StatCard key={s.label} to={s.to}
            initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:i*0.07,duration:0.5}}>
            <StatIcon $color={s.color}>{s.icon}</StatIcon>
            <StatValue>
              {s.value}
              {s.label==='Messages'&&unread>0&&<UnreadBadge>{unread} new</UnreadBadge>}
            </StatValue>
            <StatLabel>{s.label}</StatLabel>
          </StatCard>
        ))}
      </StatsGrid>

      {/* GitHub Sync Status */}
      <AnalyticsCard>
        <AnalyticsHead>
          <AnalyticsLabel>GitHub Live Sync (15m Auto)</AnalyticsLabel>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ActionButton
              onClick={handleManualSync}
              disabled={syncingGh}
            >
              {syncingGh ? 'Syncing…' : 'Sync Now'}
            </ActionButton>
            <FiGithub style={{ fontSize: '1.1rem' }} />
          </div>
        </AnalyticsHead>
        <AnalyticsBody>
          <AMetric>
            <AValue>{ghStats.projectCount}+</AValue>
            <ALabel>Public Repositories</ALabel>
          </AMetric>
          <AMetric>
            <AValue>{ghStats.commitCount}+</AValue>
            <ALabel>Authored Commits</ALabel>
          </AMetric>
          <AMetric>
            <AValue>{ghStatusText}</AValue>
            <ALabel>Sync Status</ALabel>
          </AMetric>
        </AnalyticsBody>
        <AnalyticsNote>
          Auto-synced from GitHub account <strong>@{extractGitHubUsername(settings.githubUrl)}</strong> every 15 minutes.{' '}
          {ghStats.error
            ? `${ghStats.error}.`
            : ghStats.lastUpdated > 0
              ? `${formatRelativeSyncTime(ghStats.lastUpdated)} (${new Date(ghStats.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}).`
              : 'Waiting for first live sync.'}
        </AnalyticsNote>
      </AnalyticsCard>

      {/* Live Telemetry & Analytics */}
      <AnalyticsCard>
        <AnalyticsHead>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <AnalyticsLabel>Live Telemetry & GA4 Analytics</AnalyticsLabel>
            <LiveIndicator>
              <span /> Live
            </LiveIndicator>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ActionButton
              onClick={handleRefreshAnalytics}
              disabled={refreshingAnalytics}
              title="Refresh live telemetry stats"
            >
              {refreshingAnalytics ? 'Refreshing…' : 'Refresh'}
            </ActionButton>
            <FiGlobe style={{ color: 'var(--primary)', fontSize: '1.1rem' }} />
          </div>
        </AnalyticsHead>
        <AnalyticsBody>
          <AMetric>
            <AValue>{analyticsSummary.pageViews}</AValue>
            <ALabel>Page Views</ALabel>
          </AMetric>
          <AMetric>
            <AValue>{analyticsSummary.uniqueVisitors}</AValue>
            <ALabel>Unique Visitors</ALabel>
          </AMetric>
          <AMetric>
            <AValue>{analyticsSummary.projectClicks}</AValue>
            <ALabel>Project Clicks</ALabel>
          </AMetric>
          <AMetric>
            <AValue>{analyticsSummary.cvDownloads}</AValue>
            <ALabel>CV Downloads</ALabel>
          </AMetric>
          <AMetric>
            <AValue>{analyticsSummary.contactSubmissions}</AValue>
            <ALabel>Inquiries Sent</ALabel>
          </AMetric>
          <AMetric>
            <AValue>{gaReady ? 'Active' : 'Connecting…'}</AValue>
            <ALabel>GA4 Telemetry</ALabel>
          </AMetric>
        </AnalyticsBody>
        <AnalyticsNote>
          Dual telemetry: real-time in-app visitor interactions recorded directly to Firestore and Google Analytics 4.
          {analyticsSummary.lastUpdated > 0 && ` Last event recorded: ${new Date(analyticsSummary.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`}
          {' '}View comprehensive traffic graphs in the{' '}
          <GaLink
            href={`https://analytics.google.com/analytics/web/#/p${import.meta.env.VITE_GA_PROPERTY_ID ?? ''}/reports/reportinghub`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Analytics Console
          </GaLink>{' '}
          using Measurement ID <strong>G-WYTDKSMD0G</strong>.
        </AnalyticsNote>
      </AnalyticsCard>


      {/* Recent messages */}
      <SectionTitle>Recent Messages</SectionTitle>
      <MsgList>
        {messages.length===0
          ? <EmptyState>No messages yet.</EmptyState>
          : messages.slice(0,5).map(m=>(
              <MsgRow key={m.id} $unread={!m.read}>
                <div>
                  <MsgName>{m.name} — <span style={{fontWeight:400,color:'#888',fontSize:'0.75rem'}}>{m.email}</span></MsgName>
                  <MsgSnippet>{m.message}</MsgSnippet>
                </div>
                <MsgDate>{new Date(m.date).toLocaleDateString()}</MsgDate>
              </MsgRow>
            ))
        }
      </MsgList>

      <QuickLinks>
        <QuickLink to="/admin/projects"     whileHover={{scale:1.03}}><FiFolder/>Projects</QuickLink>
        <QuickLink to="/admin/certificates" whileHover={{scale:1.03}}><FiAward/>Certificates</QuickLink>
        <QuickLink to="/admin/journey"      whileHover={{scale:1.03}}><FiActivity/>Journey</QuickLink>
        <QuickLink to="/admin/skills"       whileHover={{scale:1.03}}><FiCode/>Skills</QuickLink>
        <QuickLink to="/admin/hero"         whileHover={{scale:1.03}}><FiArrowRight/>Hero Content</QuickLink>
        <QuickLink to="/admin/messages"     whileHover={{scale:1.03}}><FiMail/>Messages</QuickLink>
      </QuickLinks>
    </div>
  )
}
