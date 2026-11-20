// A CV with every part "Fill from my CV" takes, for the unit tests and tests/e2e/cv-build.spec.ts. The person is
// invented: the demo's first name, example.com addresses and made-up companies.

/** The CV as a person would paste it. */
export const FULL_CV = `Hassaan
Backend developer
Example City
hassaan@example.com | Phone: +1 555 0100
github.com/example | linkedin.com/in/hassaan-example | https://example.social/@hassaan
Website: https://hassaan.example.com

Summary
Backend developer with 8 years of experience in payment systems. 30 projects shipped.

Experience
Northwind, Backend developer, 03.2021 to now
- Cut the checkout time by half.
Volunteer: Example Shelter, Website helper, 2019 to 2020

Education
Example University, BSc Computer Science, 2013 to 2017

Certificates
Cloud Foundations, Example Academy, 2022

Awards
Team Award, Northwind, 2023

Skills
Go, PostgreSQL
Languages: English, Urdu

Projects
Ledger Kit: a small accounting library. https://ledger.example.com
Night Shift: a pager schedule for small teams.

Open source
queue-lite (Go), a small job queue. https://github.com/example/queue-lite
tiny-cache (Go), a cache in one file.

Publications
Payments without tears, Example Conference, 2024

References
"Hassaan ships calm, careful work." Sam, Northwind

Services
API reviews: a written review of your API with the changes that matter most.`;

/**
 * What a model would reply for `FULL_CV`. Two things in it are not in the CV, as a model can get wrong: the link
 * of "Night Shift" and the repository of "tiny-cache". The fill must leave both out.
 */
export const FULL_REPLY = {
  profile: {
    name: 'Hassaan',
    headline: 'Backend developer',
    bio: ['Backend developer with 8 years of experience in payment systems.'],
    location: 'Example City',
    email: 'hassaan@example.com'
  },
  about: [{ icon: 'server', text: 'Backend developer at Northwind' }],
  experience: [
    {
      company: 'Northwind',
      current: true,
      side: false,
      positions: [
        { title: 'Backend developer', start: '03.2021', highlights: ['Cut the checkout time by half.'], skills: [] }
      ]
    },
    {
      company: 'Example Shelter',
      current: false,
      side: true,
      positions: [{ title: 'Website helper', start: '2019', end: '2020', highlights: [], skills: [] }]
    }
  ],
  education: [
    {
      school: 'Example University',
      degree: 'BSc Computer Science',
      start: '2013',
      end: '2017',
      open: false,
      skills: []
    }
  ],
  certifications: [
    { title: 'Cloud Foundations', by: 'Example Academy', date: '2022' },
    { title: 'Team Award', by: 'Northwind', date: '2023' }
  ],
  skills: [
    { name: 'Go', group: 'Backend' },
    { name: 'PostgreSQL', group: 'Backend' },
    { name: 'English', group: 'Languages' },
    { name: 'Urdu', group: 'Languages' }
  ],
  projects: [
    {
      title: 'Ledger Kit',
      role: 'Author',
      link: 'https://ledger.example.com',
      description: 'A small accounting library.',
      skills: [],
      client: false
    },
    {
      title: 'Night Shift',
      role: 'Author',
      link: 'https://night-shift.example.com',
      description: 'A pager schedule for small teams.',
      skills: [],
      client: false
    }
  ],
  testimonials: [{ name: 'Sam', company: 'Northwind', quote: 'Hassaan ships calm, careful work.' }],
  openSource: [
    {
      name: 'queue-lite',
      href: 'https://github.com/example/queue-lite',
      description: 'A small job queue.',
      language: 'Go'
    },
    {
      name: 'tiny-cache',
      href: 'https://github.com/example/tiny-cache',
      description: 'A cache in one file.',
      language: 'Go'
    }
  ],
  stats: [
    { label: 'Years of experience', number: 8, suffix: '' },
    { label: 'Projects shipped', number: 30, suffix: '' }
  ],
  services: [{ title: 'API reviews', description: 'A written review of your API with the changes that matter most.' }],
  publications: [{ title: 'Payments without tears', by: 'Example Conference', date: '2024' }]
};
