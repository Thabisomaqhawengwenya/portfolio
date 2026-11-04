import styled from 'styled-components'

const Container = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: #0b1220;
`

const Frame = styled.iframe`
  width: 100%;
  height: 100%;
  border: none;
  display: block;
  background: transparent;
`

interface ParticlePortraitProps {
  className?: string
}

export default function ParticlePortrait({ className }: ParticlePortraitProps) {
  return (
    <Container className={className}>
      <Frame
        src="/particle-portrait.html"
        title="Particle Portrait"
        loading="eager"
      />
    </Container>
  )
}
