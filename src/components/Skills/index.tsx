import { useRef, useState } from 'react'
import styled from 'styled-components'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { Container, Section, SectionHeader, SectionEyebrow, SectionTitle, SectionSubtitle, popSpring } from '../UI'
import { SectionDoodles } from '../SectionsBackdrop'
import { fadeUp } from '../../styles/animations'
import { skillGroups as staticSkills } from '../../data/skills'
import { useAccent }     from '../../styles/ThemeContext'
import { usePublicData } from '../../styles/PublicDataContext'
import { getSkillIcon }  from './skillIcons'
import type { SkillCategory } from '../../types'

/* Category colour palette unified to Pop Neo-Brutalist palette */
const CAT_COLORS: Record<string, string> = {
  Frontend:     '#FFDC26',
  Backend:      '#62D8F9',
  Database:     '#A6ECD3',
  Tools:        '#FF689B',
  Design:       '#FFDC26',
  Other:        '#62D8F9',
  All:          '#FFDC26',
}
const CAT_TEXT: Record<string, string> = {
  Frontend:     '#000000',
  Backend:      '#000000',
  Database:     '#000000',
  Tools:        '#000000',
  Design:       '#000000',
  Other:        '#000000',
  All:          '#000000',
}

/* ─── Styled ─── */
const FilterRow = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 0;
  flex-wrap: wrap;
  margin-bottom: ${({ theme }) => theme.spacing['8']};
  border: 3px solid ${({ theme }) => theme.colors.border};
  width: fit-content;
  box-shadow: ${({ theme }) => theme.shadows.sm};
`

const FilterBtn = styled(motion.button)<{ $active: boolean }>`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: ${({ theme }) => theme.typography.sizes.xs};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.5rem 1rem;
  border: none;
  border-right: 3px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  position: relative;
  z-index: 1;

  &:last-child { border-right: none; }
  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`

const GroupsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 0;
  border: 3px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.lg};
`

const GroupCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border-right: 3px solid ${({ theme }) => theme.colors.border};
  border-bottom: 3px solid ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing['6']};
  transition: background 0.15s ease;

  &:hover { background: ${({ theme }) => theme.colors.surfaceAlt}; }
`

const GroupLabel = styled.div<{ $bg: string; $fg: string }>`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: ${({ theme }) => theme.typography.sizes.xs};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ $fg }) => $fg};
  background: ${({ $bg }) => $bg};
  padding: 0.2rem 0.5rem;
  border: 2px solid ${({ theme }) => theme.colors.border};
  display: inline-block;
  margin-bottom: ${({ theme }) => theme.spacing['4']};
`

const SkillsWrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing['2']};
`

const SkillIcon = styled.span<{ $color: string; $isMono: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1rem;
  line-height: 1;
  color: ${({ $color, $isMono }) => ($isMono ? 'currentColor' : $color)};
  transition: color 0.1s ease;
`

const SkillPill = styled(motion.span)`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.sizes.sm};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.background};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: 0;
  padding: 0.35rem 0.75rem;
  cursor: default;
  /* shadow + colour transitions via CSS; scale/y via Framer */
  transition: background 0.1s ease, color 0.1s ease, box-shadow 0.1s ease;
  box-shadow: 2px 2px 0 ${({ theme }) => theme.colors.border};

  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.accentText ?? theme.colors.text};
    box-shadow: 4px 4px 0 ${({ theme }) => theme.colors.border};

    ${SkillIcon} {
      color: inherit;
    }
  }
`

const ALL = 'All' as const
type Filter = typeof ALL | SkillCategory

export default function Skills() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [active, setActive] = useState<Filter>(ALL)
  const { isMonoTheme, accent } = useAccent()
  const { skillGroups: adminSkills } = usePublicData()
  const skillGroups = adminSkills.length ? adminSkills : staticSkills

  const categories: Filter[] = [ALL, ...skillGroups.map(g => g.category)]
  const filtered = active === ALL ? skillGroups : skillGroups.filter(g => g.category === active)

  /* Resolve label colour for a given category */
  const labelBg = (cat: string) => isMonoTheme ? accent.primary    : (CAT_COLORS[cat] ?? accent.primary)
  const labelFg = (cat: string) => isMonoTheme ? accent.textColor  : (CAT_TEXT[cat]   ?? accent.textColor)

  return (
    <Section id="skills">
      <Container>
        <SectionDoodles variant="skills" />
        <motion.div ref={ref}
          variants={fadeUp} initial="hidden" animate={inView ? 'visible' : 'hidden'}>
          <SectionHeader>
            <SectionEyebrow>03 / Skills</SectionEyebrow>
            <SectionTitle>Tools &amp; Stack</SectionTitle>
            <SectionSubtitle>
              Day-to-day languages, frameworks, and design tools.
            </SectionSubtitle>
          </SectionHeader>
        </motion.div>

        {/* Filter tabs */}
        <FilterRow initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ delay: 0.15 }}>
          {categories.map(cat => {
            const isCatActive = active === cat
            return (
              <FilterBtn key={cat} $active={isCatActive}
                data-active={isCatActive ? 'true' : 'false'}
                onClick={() => setActive(cat)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                transition={popSpring}>
                {isCatActive && (
                  <motion.div
                    layoutId="activeSkillCategoryPill"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: labelBg(cat),
                      zIndex: 0,
                    }}
                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1, color: isCatActive ? labelFg(cat) : undefined }}>
                  {cat}
                </span>
              </FilterBtn>
            )
          })}
        </FilterRow>

        {/* Cards */}
        <AnimatePresence mode="wait">
          <GroupsGrid key={active}>
            {filtered.map((group, gi) => (
              <GroupCard key={group.category}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, delay: gi * 0.05 }}>
                <GroupLabel $bg={labelBg(group.category)} $fg={labelFg(group.category)}>
                  {group.category}
                </GroupLabel>
                <SkillsWrap>
                  {group.skills.map((skill, si) => {
                    const { Icon, color } = getSkillIcon(skill.name)
                    return (
                      <SkillPill key={skill.name}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: si * 0.04 }}
                        whileHover={{ scale: 1.12, y: -5 }}
                        whileTap={{ scale: 0.93 }}>
                        <SkillIcon $color={color} $isMono={isMonoTheme} aria-hidden="true">
                          <Icon />
                        </SkillIcon>
                        <span>{skill.name}</span>
                      </SkillPill>
                    )
                  })}
                </SkillsWrap>
              </GroupCard>
            ))}
          </GroupsGrid>
        </AnimatePresence>
      </Container>
    </Section>
  )
}
