import styled from 'styled-components'
import { motion } from 'framer-motion'
import { FiArrowDown, FiArrowRight, FiDownload } from 'react-icons/fi'
import { heroContainer, heroItem, scaleIn } from '../../styles/animations'
import { popSpring } from '../UI'
import ParticlePortrait from '../ParticlePortrait'
import { usePublicData } from '../../styles/PublicDataContext'
import { recordCvDownload } from '../../services/analyticsService'

/* ─── Styled ─── */
const HeroSection = styled.section`
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-top: 96px; /* floating nav clearance */
  background: ${({ theme }) => theme.colors.background};
  border-bottom: 3px solid ${({ theme }) => theme.colors.border};
  position: relative;
  overflow: hidden;
`

const HeroInner = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.spacing['16']} ${({ theme }) => theme.spacing['8']};
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: ${({ theme }) => theme.spacing['12']};
  align-items: center;

  @media (max-width: ${({ theme }) => theme.breakpoints.xl}) {
    grid-template-columns: 1fr 350px;
  }
  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: 1fr;
    gap: ${({ theme }) => theme.spacing['10']};
  }
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing['10']} ${({ theme }) => theme.spacing['6']};
  }
`

const HeroContent = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing['6']};
`

const Greeting = styled(motion.p)`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: ${({ theme }) => theme.typography.sizes.sm};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.accentText ?? theme.colors.text};
  background: ${({ theme }) => theme.colors.primary};
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.75rem;
  border: 3px solid ${({ theme }) => theme.colors.border};
  width: fit-content;
  text-transform: uppercase;
  letter-spacing: 0.1em;
`

const HeroTitle = styled(motion.h1)`
  font-family: ${({ theme }) => theme.typography.fontDisplay};
  font-size: clamp(3.5rem, 8vw, 6.5rem);
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  line-height: 0.95;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.colors.text};

  em {
    font-style: normal;
    display: block;
    color: ${({ theme }) => theme.colors.text};
    text-decoration: underline;
    text-decoration-color: ${({ theme }) => theme.colors.primary};
    text-decoration-thickness: 6px;
    text-underline-offset: 6px;
  }
`

const HeroSubtitle = styled(motion.p)`
  font-size: clamp(1rem, 1.5vw, 1.125rem);
  color: ${({ theme }) => theme.colors.textMuted};
  max-width: 480px;
  line-height: ${({ theme }) => theme.typography.lineHeights.relaxed};
  font-weight: ${({ theme }) => theme.typography.weights.medium};
  border-left: 4px solid ${({ theme }) => theme.colors.primary};
  padding-left: ${({ theme }) => theme.spacing['4']};
`

const HeroActions = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing['3']};
  flex-wrap: wrap;
`

const PrimaryBtn = styled(motion.a)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.sizes.sm};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.accentText ?? theme.colors.text};
  background: ${({ theme }) => theme.colors.primary};
  padding: 0.8rem 1.75rem;
  border: 3px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
  box-shadow: ${({ theme }) => theme.shadows.md};
  transition: transform 0.1s ease, box-shadow 0.1s ease;

  svg { transition: transform 0.15s ease; }

  &:hover {
    transform: translate(-2px, -2px);
    box-shadow: ${({ theme }) => theme.shadows.hover};
    svg { transform: translateX(4px); }
  }
  &:active {
    transform: translate(1px, 1px);
    box-shadow: 2px 2px 0 ${({ theme }) => theme.colors.border};
  }
`

const SecondaryBtn = styled(motion.a)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.sizes.sm};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  padding: 0.8rem 1.75rem;
  border: 3px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
  box-shadow: ${({ theme }) => theme.shadows.md};
  transition: transform 0.1s ease, box-shadow 0.1s ease;

  &:hover {
    transform: translate(-2px, -2px);
    box-shadow: ${({ theme }) => theme.shadows.hover};
  }
  &:active {
    transform: translate(1px, 1px);
    box-shadow: 2px 2px 0 ${({ theme }) => theme.colors.border};
  }
`

/* ─── Visual / Avatar card ─── */
const HeroVisual = styled(motion.div)`
  position: relative;
  width: 100%;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    max-width: 380px;
    margin: 2rem auto 0;
  }
`

const AvatarCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.surface};
  border: 3px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.xl};
  overflow: hidden;
  position: relative;
  aspect-ratio: 3/4;
  max-height: 480px;
  display: flex;
  flex-direction: column;
`

const AvatarBody = styled.div`
  flex: 1;
  background: #0b1220;
  border-bottom: 3px solid #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
`

/* AvatarFooter background is theme.primary so text uses accentText for contrast */
const AvatarFooter = styled.div`
  padding: 0.9rem 1.15rem;
  background: ${({ theme }) => theme.colors.primary};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border-top: 3px solid #000000;
`

const AvatarIdentity = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
`

const AvatarMetaLabel = styled.span`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: 0.62rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.accentText ?? '#000000'};
  opacity: 0.72;
`

const AvatarNameText = styled.p`
  font-family: ${({ theme }) => theme.typography.fontDisplay};
  font-size: clamp(0.95rem, 1.15vw, 1.08rem);
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.accentText ?? '#000000'};
  letter-spacing: -0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const AvailableDot = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: 0.68rem;
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: #FFFFFF;
  background: #000000;
  padding: 0.3rem 0.65rem;
  border: 2px solid #000000;
  border-radius: 999px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  flex-shrink: 0;

  span {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #00E676;
    box-shadow: 0 0 6px #00E676;
    animation: pulse 2s infinite;

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0.35; }
    }
  }
`

/* ─── Component ─── */
export default function Hero() {
  const scrollToProjects = () =>
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
  const scrollToContact = () =>
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })

  const { heroContent, settings, sectionVisibility } = usePublicData()

  /* Use admin-managed content with sensible fallbacks */
  const greeting  = heroContent.greeting  || 'Hello, World'
  const role      = heroContent.role      || 'Front-End Developer | Junior Software Developer building responsive web interfaces and user-friendly applications with HTML, CSS, JavaScript, and React.js.'
  const cvUrl     = heroContent.cvUrl     || '/Maqhawe-Ngwenya-CV.pdf'
  const available = heroContent.available !== false

  return (
    <HeroSection id="home">
      <HeroInner>
        {/* Content */}
        <HeroContent variants={heroContainer} initial="hidden" animate="visible">
          <Greeting variants={heroItem}>
            👋 {greeting}
          </Greeting>

          <HeroTitle variants={heroItem} aria-label="Maqhawe Thabiso Ngwenya">
            Maqhawe<br />
            <em>Ngwenya.</em>
          </HeroTitle>

          <HeroSubtitle variants={heroItem}>
            {role}
          </HeroSubtitle>

          <HeroActions variants={heroItem}>
            {sectionVisibility.contact ? (
              <PrimaryBtn
                href="#contact"
                onClick={e => { e.preventDefault(); scrollToContact() }}
                whileHover={{ scale: 1.06, y: -4 }}
                whileTap={{ scale: 0.94 }}
                transition={popSpring}>
                Get in Touch <FiArrowRight />
              </PrimaryBtn>
            ) : (
              <PrimaryBtn
                as="a"
                href={`mailto:${settings.email}`}
                whileHover={{ scale: 1.06, y: -4 }}
                whileTap={{ scale: 0.94 }}
                transition={popSpring}>
                Email Me <FiArrowRight />
              </PrimaryBtn>
            )}
            {sectionVisibility.projects && (
              <SecondaryBtn
                href="#projects"
                onClick={e => { e.preventDefault(); scrollToProjects() }}
                whileHover={{ scale: 1.06, y: -4 }}
                whileTap={{ scale: 0.94 }}
                transition={popSpring}>
                View Projects <FiArrowDown />
              </SecondaryBtn>
            )}
            <SecondaryBtn
              as="a"
              href={cvUrl}
              download="Maqhawe-Ngwenya-CV.pdf"
              onClick={() => recordCvDownload(cvUrl)}
              whileHover={{ scale: 1.06, y: -4 }}
              whileTap={{ scale: 0.94 }}
              transition={popSpring}
              style={{ cursor: 'pointer' }}>
              <FiDownload /> Download CV
            </SecondaryBtn>
          </HeroActions>
        </HeroContent>

        {/* Visual */}
        <HeroVisual
          variants={scaleIn}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.4, duration: 0.6 }}>

          <AvatarCard>
            <AvatarBody>
              <ParticlePortrait />
            </AvatarBody>
            <AvatarFooter>
              <AvatarIdentity>
                <AvatarMetaLabel>Front-End | Junior Software Dev</AvatarMetaLabel>
                <AvatarNameText>Maqhawe T Ngwenya</AvatarNameText>
              </AvatarIdentity>
              {available && (
                <AvailableDot>
                  <span />
                  Open
                </AvailableDot>
              )}
            </AvatarFooter>
          </AvatarCard>
        </HeroVisual>
      </HeroInner>
    </HeroSection>
  )
}
