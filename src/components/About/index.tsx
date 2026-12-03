import { useRef, useState, useEffect, type ReactNode } from 'react'
import styled, { keyframes } from 'styled-components'
import { FiRefreshCw } from 'react-icons/fi'
import {
  motion,
  useInView,
  useMotionValue,
  useTransform,
  useScroll,
  useSpring,
  useReducedMotion,
  animate,
  type MotionValue,
} from 'framer-motion'
import { Container, Section, SectionHeader, SectionEyebrow, SectionTitle } from '../UI'
import { SectionDoodles } from '../SectionsBackdrop'
import { fadeUp, staggerContainer, staggerItem } from '../../styles/animations'
import { usePublicData } from '../../styles/PublicDataContext'
import { extractGitHubUsername, formatRelativeSyncTime } from '../../services/githubService'

/* ─── Highlight Palette (Matches Reference Image 1) ─── */
type HighlightTone = 'yellow' | 'pink' | 'cyan' | 'mint'

const HIGHLIGHT_COLORS: Record<HighlightTone, string> = {
  yellow: '#FFDC26',
  pink:   '#FF689B',
  cyan:   '#62D8F9',
  mint:   '#A6ECD3',
}

/* ─── Styled ─── */
const AboutGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
  border: 3px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.lg};

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: 1fr;
  }
`

const AboutLeft = styled.div`
  padding: ${({ theme }) => theme.spacing['10']};
  border-right: 3px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    border-right: none;
    border-bottom: 3px solid ${({ theme }) => theme.colors.border};
    padding: ${({ theme }) => theme.spacing['8']};
  }
`

const AboutRight = styled.div`
  background: ${({ theme }) => theme.colors.background};
  display: flex;
  flex-direction: column;
`

const Paragraph = styled(motion.p)`
  font-size: ${({ theme }) => theme.typography.sizes.md};
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 2;
  font-weight: ${({ theme }) => theme.typography.weights.medium};
  margin-bottom: ${({ theme }) => theme.spacing['6']};

  &:last-child { margin-bottom: 0; }

  strong {
    color: ${({ theme }) => theme.colors.text};
    font-weight: ${({ theme }) => theme.typography.weights.bold};
  }
`

const HighlightWrap = styled.span`
  position: relative;
  display: inline-block;
  padding: 0.06em 0.42em;
  margin: 0 0.12em;
  border-radius: 4px;
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.text};
  vertical-align: baseline;
  isolation: isolate;
`

const HighlightFill = styled(motion.span)<{ $bg: string; $origin: 'left' | 'right' }>`
  position: absolute;
  top: 0.08em;
  bottom: 0.08em;
  ${({ $origin }) => ($origin === 'left' ? 'left: 0;' : 'right: 0;')}
  background: ${({ $bg }) => $bg};
  border-radius: 4px;
  z-index: -1;
  pointer-events: none;
  will-change: width;
`

const HighlightText = styled.span<{ $activeInk: boolean }>`
  position: relative;
  z-index: 1;
  color: ${({ $activeInk, theme }) => ($activeInk ? '#0D0D0D' : theme.colors.text)};
  transition: color 150ms ease;
`

const StatsGrid = styled(motion.div)`
  display: grid;
  grid-template-columns: 1fr 1fr;
  flex: 1;
`

const StatCell = styled(motion.div)`
  padding: ${({ theme }) => theme.spacing['8']};
  border-bottom: 3px solid ${({ theme }) => theme.colors.border};
  border-right: 3px solid ${({ theme }) => theme.colors.border};

  &:nth-child(even) { border-right: none; }
  &:nth-child(3), &:nth-child(4) { border-bottom: none; }

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    &:nth-child(3), &:nth-child(4) { border-bottom: 3px solid ${({ theme }) => theme.colors.border}; }
    &:last-child { border-bottom: none; }
  }
`

const StatValue = styled.p`
  font-family: ${({ theme }) => theme.typography.fontDisplay};
  font-size: clamp(1.25rem, 3vw, 3.5rem);
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.text};
  letter-spacing: -0.03em;
  line-height: 1;
  margin-bottom: ${({ theme }) => theme.spacing['1']};
  font-variant-numeric: tabular-nums;
  word-break: break-word;
`

const StatLabel = styled.p`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: ${({ theme }) => theme.typography.sizes.xs};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.textFaint};
  text-transform: uppercase;
  letter-spacing: 0.1em;
`

const QuoteBlock = styled(motion.div)`
  padding: ${({ theme }) => theme.spacing['8']};
  background: ${({ theme }) => theme.colors.primary};
  border-top: 3px solid ${({ theme }) => theme.colors.border};
`

const Quote = styled.blockquote`
  font-family: ${({ theme }) => theme.typography.fontDisplay};
  font-size: ${({ theme }) => theme.typography.sizes.lg};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.accentText ?? theme.colors.text};
  line-height: 1.3;
  letter-spacing: -0.01em;
`

/* ─── Scroll-linked Highlight Span ─── */
interface ScrollHighlightProps {
  children: ReactNode
  tone: HighlightTone
  index: number
  total: number
  progress: MotionValue<number>
  origin?: 'left' | 'right'
  reducedMotion: boolean
}

function ScrollHighlight({
  children,
  tone,
  index,
  total,
  progress,
  origin = 'left',
  reducedMotion,
}: ScrollHighlightProps) {
  // Stagger each phrase window across the scroll range so phrases sweep sequentially as you scroll
  const step = 0.72 / Math.max(total - 1, 1)
  const start = index * step
  const end = Math.min(start + 0.28, 1)

  const width = useTransform(
    progress,
    [start, end],
    reducedMotion ? ['100%', '100%'] : ['2px', '100%']
  )

  const [isFilled, setIsFilled] = useState(reducedMotion)

  useEffect(() => {
    if (reducedMotion) return
    const unsub = progress.on('change', v => {
      const ratio = (v - start) / (end - start)
      setIsFilled(ratio > 0.35)
    })
    return () => unsub()
  }, [progress, start, end, reducedMotion])

  return (
    <HighlightWrap>
      <HighlightFill
        $bg={HIGHLIGHT_COLORS[tone]}
        $origin={origin}
        style={{ width }}
      />
      <HighlightText $activeInk={isFilled}>{children}</HighlightText>
    </HighlightWrap>
  )
}

/* ─── Count-up hook ─── */
function useCountUp(target: number, duration: number, active: boolean, reducedMotion: boolean) {
  const motionVal = useMotionValue(0)
  const rounded   = useTransform(motionVal, v => Math.round(v))
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (reducedMotion || !active) return
    const controls = animate(motionVal, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
    })
    const unsub = rounded.on('change', v => setDisplay(v))
    return () => { controls.stop(); unsub() }
  }, [active, target, duration, motionVal, rounded, reducedMotion])

  return reducedMotion ? target : display
}

/* ─── Animated stat cell ─── */
interface StatProps {
  label:         string
  value:         string | number   // string = static (location, ∞), number = animates
  suffix?:       string
  active:        boolean
  reducedMotion: boolean
}

function AnimatedStat({ label, value, suffix = '', active, reducedMotion }: StatProps) {
  const isNumber = typeof value === 'number'
  const count = useCountUp(isNumber ? value : 0, 2, active && isNumber, reducedMotion)

  return (
    <StatCell variants={staggerItem}>
      <StatValue>
        {isNumber ? `${count}${suffix}` : value}
      </StatValue>
      <StatLabel>{label}</StatLabel>
    </StatCell>
  )
}

const pulseDot = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50%      { transform: scale(1.25); opacity: 0.65; }
`

const spinIcon = keyframes`
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
`

const SyncMeta = styled(motion.div)`
  padding: 0.75rem 1.25rem;
  background: ${({ theme }) => theme.colors.surface};
  border-top: 2px solid ${({ theme }) => theme.colors.borderSubtle};
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.65rem;
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: 0.68rem;
  color: ${({ theme }) => theme.colors.textFaint};
  text-transform: uppercase;
  letter-spacing: 0.08em;
`

const SyncGroup = styled.div`
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
`

const SyncDot = styled.span<{ $color: string; $pulse?: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: inline-block;
  flex-shrink: 0;
  animation: ${({ $pulse }) => ($pulse ? pulseDot : 'none')} 1.8s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const SyncAccountLink = styled.a`
  color: ${({ theme }) => theme.colors.textMuted};
  text-decoration: none;
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  border-bottom: 1px dashed ${({ theme }) => theme.colors.borderSubtle};
  transition: color 0.15s ease, border-color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    border-bottom-color: ${({ theme }) => theme.colors.text};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 2px;
  }
`

const SyncRight = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
`

const SyncButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 2px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  padding: 0.22rem 0.55rem;
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: 0.65rem;
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  transition: transform 0.12s ease, background 0.15s ease, color 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.accentText ?? theme.colors.text};
  }

  &:active:not(:disabled) {
    transform: scale(0.96);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`

const SpinWrap = styled.span<{ $spinning: boolean }>`
  display: inline-flex;
  align-items: center;
  animation: ${({ $spinning }) => ($spinning ? spinIcon : 'none')} 0.85s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

/* ─── Component ─── */
export default function About() {
  const ref    = useRef<HTMLDivElement>(null)
  const bioRef = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [nowTick, setNowTick] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  const { scrollYProgress } = useScroll({
    target: bioRef,
    offset: ['start 85%', 'end 40%'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  })

  const { settings, githubStats, syncingGitHub, refreshGitHubStats } = usePublicData()
  const userLocation = settings.location || 'Zimbabwe'
  const projectCount = githubStats?.projectCount || 102
  const commitCount  = githubStats?.commitCount || 544
  const ghUsername   = githubStats?.username || extractGitHubUsername(settings.githubUrl)

  const syncStatus = githubStats?.status ?? 'offline'
  const syncLabel = syncingGitHub
    ? 'Syncing GitHub…'
    : syncStatus === 'live'
      ? 'Live GitHub Sync'
      : syncStatus === 'cached' || syncStatus === 'partial'
        ? 'GitHub Synced'
        : syncStatus === 'rate-limited'
          ? 'GitHub Rate Limited'
          : 'GitHub Offline'
  const syncDotColor = syncingGitHub
    ? '#FFDC26'
    : syncStatus === 'live' || syncStatus === 'cached' || syncStatus === 'partial'
      ? '#00C853'
      : syncStatus === 'rate-limited'
        ? '#FF9800'
        : '#EF4444'
  const shouldPulse = syncingGitHub || syncStatus === 'live' || syncStatus === 'cached' || syncStatus === 'partial'

  const totalHighlights = 11

  return (
    <Section id="about">
      <Container>
        <SectionDoodles variant="about" />
        <motion.div ref={ref}
          variants={fadeUp} initial="hidden" animate={inView ? 'visible' : 'hidden'}>
          <SectionHeader>
            <SectionEyebrow>01 / About</SectionEyebrow>
            <SectionTitle>Front-end engineer based in Bulawayo</SectionTitle>
          </SectionHeader>
        </motion.div>

        <AboutGrid>
          {/* Left: bio with scroll-linked marker highlights */}
          <AboutLeft ref={bioRef}>
            <motion.div variants={staggerContainer} initial="hidden"
              animate={inView ? 'visible' : 'hidden'}>
              <Paragraph variants={staggerItem}>
                I'm{' '}
                <ScrollHighlight
                  index={0}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="yellow"
                  origin="left"
                  reducedMotion={prefersReducedMotion}
                >
                  Maqhawe T Ngwenya
                </ScrollHighlight>
                , a{' '}
                <ScrollHighlight
                  index={1}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="pink"
                  origin="right"
                  reducedMotion={prefersReducedMotion}
                >
                  Front-End Developer
                </ScrollHighlight>{' '}
                and{' '}
                <ScrollHighlight
                  index={2}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="cyan"
                  origin="left"
                  reducedMotion={prefersReducedMotion}
                >
                  Junior Software Developer
                </ScrollHighlight>{' '}
                with practical experience building responsive web interfaces and web applications using{' '}
                <ScrollHighlight
                  index={3}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="mint"
                  origin="right"
                  reducedMotion={prefersReducedMotion}
                >
                  HTML, CSS, JavaScript, and React.js
                </ScrollHighlight>
                .
              </Paragraph>

              <Paragraph variants={staggerItem}>
                I enjoy turning ideas and designs into{' '}
                <ScrollHighlight
                  index={4}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="yellow"
                  origin="left"
                  reducedMotion={prefersReducedMotion}
                >
                  functional, user-friendly experiences
                </ScrollHighlight>{' '}
                and solving problems through{' '}
                <ScrollHighlight
                  index={5}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="pink"
                  origin="right"
                  reducedMotion={prefersReducedMotion}
                >
                  hands-on development
                </ScrollHighlight>
                . Through personal projects and software development training at{' '}
                <ScrollHighlight
                  index={6}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="cyan"
                  origin="left"
                  reducedMotion={prefersReducedMotion}
                >
                  Uncommon.org
                </ScrollHighlight>
                , I have developed experience working with{' '}
                <ScrollHighlight
                  index={7}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="mint"
                  origin="right"
                  reducedMotion={prefersReducedMotion}
                >
                  reusable components, APIs, and modern web technologies
                </ScrollHighlight>
                .
              </Paragraph>

              <Paragraph variants={staggerItem}>
                I am eager to{' '}
                <ScrollHighlight
                  index={8}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="yellow"
                  origin="left"
                  reducedMotion={prefersReducedMotion}
                >
                  contribute to real-world projects
                </ScrollHighlight>
                ,{' '}
                <ScrollHighlight
                  index={9}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="pink"
                  origin="right"
                  reducedMotion={prefersReducedMotion}
                >
                  learn from experienced developers
                </ScrollHighlight>
                , and continue improving my{' '}
                <ScrollHighlight
                  index={10}
                  total={totalHighlights}
                  progress={smoothProgress}
                  tone="cyan"
                  origin="left"
                  reducedMotion={prefersReducedMotion}
                >
                  technical skills
                </ScrollHighlight>
                .
              </Paragraph>
            </motion.div>
          </AboutLeft>

          {/* Right: stats + quote */}
          <AboutRight>
            <StatsGrid variants={staggerContainer} initial="hidden"
              animate={inView ? 'visible' : 'hidden'}>

              {/* Projects — count up to real number of GitHub projects */}
              <AnimatedStat
                label="Projects"
                value={projectCount}
                suffix="+"
                active={inView}
                reducedMotion={prefersReducedMotion}
              />

              {/* Location — static string */}
              <AnimatedStat
                label="Location"
                value={userLocation}
                active={inView}
                reducedMotion={prefersReducedMotion}
              />

              {/* Commits — count up to real number of GitHub commits */}
              <AnimatedStat
                label="Commits"
                value={commitCount}
                suffix="+"
                active={inView}
                reducedMotion={prefersReducedMotion}
              />

              {/* Started — count up to 2025 */}
              <AnimatedStat
                label="Started"
                value={2025}
                active={inView}
                reducedMotion={prefersReducedMotion}
              />
            </StatsGrid>

            <QuoteBlock variants={fadeUp} initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
              transition={{ delay: 0.3 }}>
              <Quote>
                "Clean interfaces, real users, zero shortcuts."
              </Quote>
            </QuoteBlock>

            <SyncMeta variants={fadeUp} initial="hidden" animate={inView ? 'visible' : 'hidden'}>
              <SyncGroup>
                <SyncDot $color={syncDotColor} $pulse={shouldPulse} aria-hidden="true" />
                <span aria-live="polite">{syncLabel}</span>
                <SyncAccountLink
                  href={settings.githubUrl || `https://github.com/${ghUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @{ghUsername}
                </SyncAccountLink>
              </SyncGroup>

              <SyncRight>
                <span>
                  {githubStats?.error
                    ? githubStats.error
                    : formatRelativeSyncTime(githubStats?.lastUpdated ?? 0, nowTick)}
                </span>
                <SyncButton
                  type="button"
                  onClick={refreshGitHubStats}
                  disabled={syncingGitHub}
                  aria-label="Refresh live GitHub stats"
                >
                  <SpinWrap $spinning={syncingGitHub} aria-hidden="true">
                    <FiRefreshCw size={11} />
                  </SpinWrap>
                  {syncingGitHub ? 'Syncing' : 'Sync'}
                </SyncButton>
              </SyncRight>
            </SyncMeta>
          </AboutRight>
        </AboutGrid>
      </Container>
    </Section>
  )
}
