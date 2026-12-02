import type { SkillGroup } from '../types'

export const skillGroups: SkillGroup[] = [
  {
    category: 'Frontend',
    skills: [
      { name: 'HTML5',      category: 'Frontend' },
      { name: 'CSS3',       category: 'Frontend' },
      { name: 'JavaScript', category: 'Frontend' },
      { name: 'jQuery',     category: 'Frontend' },
      { name: 'React.js',   category: 'Frontend' },
      { name: 'TypeScript', category: 'Frontend' },
    ],
  },
  {
    category: 'Backend',
    skills: [
      { name: 'Node.js',   category: 'Backend' },
      { name: 'Python',    category: 'Backend' },
      { name: 'REST APIs', category: 'Backend' },
    ],
  },
  {
    category: 'Tools',
    skills: [
      { name: 'Git', category: 'Tools' },
    ],
  },
  {
    category: 'Design',
    skills: [
      { name: 'Figma', category: 'Design' },
    ],
  },
  {
    category: 'Other',
    skills: [
      { name: 'Creativity',           category: 'Other' },
      { name: 'Strong Communication', category: 'Other' },
      { name: 'Team Collaboration',   category: 'Other' },
      { name: 'Problem Solving',      category: 'Other' },
      { name: 'Adaptability',         category: 'Other' },
    ],
  },
]
