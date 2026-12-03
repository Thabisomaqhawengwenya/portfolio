import { useRef } from 'react'
import styled from 'styled-components'
import { motion, useInView } from 'framer-motion'
import { FiMapPin } from 'react-icons/fi'
import { Container, Section, SectionHeader, SectionEyebrow, SectionTitle, SectionSubtitle, Tag } from '../UI'
import { SectionDoodles } from '../SectionsBackdrop'
import { fadeUp, slideLeft } from '../../styles/animations'
import { experience as staticExperience } from '../../data/experience'
import { useAccent }     from '../../styles/ThemeContext'
import { usePublicData } from '../../styles/PublicDataContext'
import type { ExperienceItem } from '../../types'

/* Per-type accent colours unified to Pop Neo-Brutalist palette */
const TYPE_ACCENT: Record<ExperienceItem['type'], string> = {
  education: '#FFDC26',
  work:      '#62D8F9',
  project:   '#FF689B',
  milestone: '#A6ECD3',
}
const TYPE_TEXT: Record<ExperienceItem['type'], string> = {
  education: '#000000',
  work:      '#000000',
  project:   '#000000',
  milestone: '#000000',
}

/* ─── Styled ─── */
const TimelineWrapper = styled.div`
  display: flex;
  flex-direction: column;
  border: 3px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.lg};
`

const Item = styled(motion.div)`
  display: grid;
  grid-template-columns: 200px 1fr;
  border-bottom: 3px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  transition: background 0.2s ease;

  &:last-child { border-bottom: none; }
  &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; }

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
  }
`

const ItemSide = styled.div<{ $bg: string }>`
  padding: ${({ theme }) => theme.spacing['6']};
  border-right: 3px solid ${({ theme }) => theme.colors.border};
  background: ${({ $bg }) => $bg};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing['3']};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    border-right: none;
    border-bottom: 3px solid ${({ theme }) => theme.colors.border};
  }
`

const ItemDate = styled.span<{ $color: string }>`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: ${({ theme }) => theme.typography.sizes.xs};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ $color }) => $color};
  text-transform: uppercase;
  letter-spacing: 0.08em;
  line-height: 1.4;
`

const TypePill = styled.span<{ $isMono?: boolean }>`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 0.25rem 0.6rem;
  border: 2px solid ${({ theme }) => theme.colors.border};
  background: ${({ $isMono }) => ($isMono ? '#ffffff' : '#000000')};
  color: ${({ $isMono }) => ($isMono ? '#000000' : '#ffffff')} !important;
  display: inline-block;
  line-height: 1.2;
  width: fit-content;
  box-shadow: 2px 2px 0px ${({ theme }) => theme.colors.border};
`

const ItemBody = styled.div`
  padding: ${({ theme }) => theme.spacing['6']};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing['3']};
`

const ItemTitle = styled.h3`
  font-family: ${({ theme }) => theme.typography.fontDisplay};
  font-size: ${({ theme }) => theme.typography.sizes.xl};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.text};
  letter-spacing: -0.02em;
  line-height: 1.15;
`

const ItemOrg = styled.p`
  font-size: ${({ theme }) => theme.typography.sizes.sm};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`

const ItemDesc = styled.p`
  font-size: ${({ theme }) => theme.typography.sizes.base};
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: ${({ theme }) => theme.typography.lineHeights.relaxed};
  font-weight: ${({ theme }) => theme.typography.weights.medium};
`

const Highlights = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing['1']};
`

const HL = styled.li`
  font-size: ${({ theme }) => theme.typography.sizes.sm};
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.55;
  display: flex;
  gap: 0.75rem;
  font-weight: ${({ theme }) => theme.typography.weights.medium};

  &::before {
    content: '→';
    font-weight: 700;
    color: ${({ theme }) => theme.colors.text};
    flex-shrink: 0;
  }
`

const TechRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing['2']};
  padding-top: ${({ theme }) => theme.spacing['2']};
  border-top: 2px solid ${({ theme }) => theme.colors.border};
`

/* ─── Section ─── */
export default function Journey() {
  const headerRef  = useRef(null)
  const headerView = useInView(headerRef, { once: true })
  const { journey: adminJourney } = usePublicData()
  const experience = adminJourney.length ? adminJourney : staticExperience

  return (
    <Section id="journey">
      <Container>
        <SectionDoodles variant="journey" />
        <motion.div ref={headerRef}
          variants={fadeUp} initial="hidden" animate={headerView ? 'visible' : 'hidden'}>
          <SectionHeader>
            <SectionEyebrow>02 / Journey</SectionEyebrow>
            <SectionTitle>Experience &amp; Training</SectionTitle>
            <SectionSubtitle>
              Work experience, volunteer teaching, and software engineering training.
            </SectionSubtitle>
          </SectionHeader>
        </motion.div>

        <TimelineWrapper>
          {experience.map((item, index) => (
            <TimelineItem key={item.id} item={item} index={index} />
          ))}
        </TimelineWrapper>
      </Container>
    </Section>
  )
}

function formatJourneyDate(startDate?: string, endDate?: string): string {
  const start = (startDate || '').trim()
  const end = (endDate || '').trim()
  const isPresent = !end || /^present$/i.test(end)

  if (start === '2025' && isPresent) return 'Nov 2025 - Nov 2026'
  if (start === '2026' && isPresent) return 'Feb 2026 - Nov 2026'

  if (start && end) return `${start} - ${end}`
  if (start) return `${start} - Present`
  return end
}

function TimelineItem({ item, index }: { item: ExperienceItem; index: number }) {
  const ref          = useRef(null)
  const inView       = useInView(ref, { once: true, margin: '-60px' })
  const { isMonoTheme, accent } = useAccent()

  /* In mono: use theme primary (white) + accentText (#000)
     Otherwise: use the per-type colour palette */
  const sideBg    = isMonoTheme ? accent.primary   : TYPE_ACCENT[item.type]
  const dateColor = isMonoTheme ? accent.textColor : TYPE_TEXT[item.type]
  const dateLabel = formatJourneyDate(item.startDate, item.endDate)

  return (
    <Item ref={ref}
      variants={slideLeft} initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ delay: index * 0.06 }}>

      <ItemSide $bg={sideBg}>
        <ItemDate $color={dateColor}>{dateLabel}</ItemDate>
        <div>
          <TypePill $isMono={isMonoTheme}>
            {item.type}
          </TypePill>
          {item.location && (
            <ItemDate
              $color={dateColor}
              style={{ marginTop: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.7rem' }}
            >
              <FiMapPin size={11} aria-hidden="true" />
              {item.location}
            </ItemDate>
          )}
        </div>
      </ItemSide>

      <ItemBody>
        <ItemTitle>{item.title}</ItemTitle>
        <ItemOrg>{item.organization}</ItemOrg>
        <ItemDesc>{item.description}</ItemDesc>

        {item.highlights && item.highlights.length > 0 && (
          <Highlights>
            {item.highlights.map((h, i) => <HL key={i}>{h}</HL>)}
          </Highlights>
        )}

        {item.technologies && item.technologies.length > 0 && (
          <TechRow>
            {item.technologies.map(t => <Tag key={t}>{t}</Tag>)}
          </TechRow>
        )}
      </ItemBody>
    </Item>
  )
}
