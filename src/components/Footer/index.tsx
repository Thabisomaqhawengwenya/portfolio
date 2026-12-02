import styled from 'styled-components'
import { popSpring } from '../UI'
import { motion } from 'framer-motion'
import { FiArrowUp, FiLock } from 'react-icons/fi'
import { Link } from 'react-router-dom'

/* ─── Styled Components ─── */
const FooterEl = styled.footer`
  background: ${({ theme }) => theme.colors.surfaceAlt};
  border-top: 4px solid ${({ theme }) => theme.colors.border};
  width: 100%;
`

const FooterContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`

/* Bottom bar */
const FooterBottom = styled.div`
  background: ${({ theme }) => theme.colors.surfaceAlt};
  padding: ${({ theme }) => theme.spacing['4']} ${({ theme }) => theme.spacing['8']};
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing['3']};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing['4']} ${({ theme }) => theme.spacing['6']};
    flex-direction: column;
    align-items: flex-start;
  }
`

const Copyright = styled.p`
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: ${({ theme }) => theme.typography.sizes.xs};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.06em;
`

const ActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
`

const BackTop = styled(motion.button)`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: ${({ theme }) => theme.typography.sizes.xs};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  border: 2px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  padding: 0.45rem 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  transition: transform 0.1s ease, box-shadow 0.1s ease, background 0.1s ease, color 0.1s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.accentText ?? theme.colors.text};
    transform: translate(-2px, -2px);
    box-shadow: ${({ theme }) => theme.shadows.md};
  }
`

const AdminBtn = styled(motion(Link))`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: ${({ theme }) => theme.typography.fontMono};
  font-size: ${({ theme }) => theme.typography.sizes.xs};
  font-weight: ${({ theme }) => theme.typography.weights.bold};
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  border: 2px solid ${({ theme }) => theme.colors.border};
  text-decoration: none;
  padding: 0.45rem 0.85rem;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  transition: transform 0.1s ease, box-shadow 0.1s ease, background 0.1s ease, color 0.1s ease;

  svg {
    opacity: 0.8;
  }

  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.accentText ?? theme.colors.text};
    transform: translate(-2px, -2px);
    box-shadow: ${({ theme }) => theme.shadows.md};
  }
`

const scrollTo = (id: string) =>
  document.getElementById(id.toLowerCase())?.scrollIntoView({ behavior: 'smooth' })

/* ─── Component ─── */
export default function Footer() {
  return (
    <FooterEl>
      <FooterContainer>
        <FooterBottom>
          <Copyright>
            © {new Date().getFullYear()} Maqhawe Ngwenya. All rights reserved.
          </Copyright>
          <ActionGroup>
            <AdminBtn
              to="/admin"
              whileTap={{ scale: 0.95 }}
              transition={popSpring}>
              <FiLock /> Admin
            </AdminBtn>
            <BackTop
              onClick={() => scrollTo('home')}
              aria-label="Back to top"
              whileTap={{ scale: 0.95 }}
              transition={popSpring}>
              <FiArrowUp /> Back to top
            </BackTop>
          </ActionGroup>
        </FooterBottom>
      </FooterContainer>
    </FooterEl>
  )
}
