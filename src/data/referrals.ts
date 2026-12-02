export interface Referral {
  id:           string
  name:         string
  role:         string
  organization: string
  email:        string
  phone:        string
}

export const referrals: Referral[] = [
  {
    id:           'tonderai-kawere',
    name:         'Tonderai Kawere',
    role:         'Software Developer Instructor & Hub Lead',
    organization: 'Uncommon.org',
    email:        'tonderia@uncommon.org',
    phone:        '+263 78 252 8050',
  },
  {
    id:           'gracious-tshabangu',
    name:         'Gracious Tshabangu',
    role:         'Teacher Training Coordinator',
    organization: 'Uncommon.org',
    email:        'gracious@uncommon.org',
    phone:        '+263 71 575 1664',
  },
  {
    id:           'daniel-mudimba',
    name:         'Daniel Mudimba',
    role:         'Product Designer Instructor',
    organization: 'Uncommon.org',
    email:        'daniel@uncommon.org',
    phone:        '+263 77 914 0212',
  },
]
