/**
 * The dummy demo person. Every value is invented: first name only, example.com addresses,
 * fake companies. Never add real people, companies, handles or photos here.
 */
import { defaultChrome, defaultLook, safeDecor, SCHEMA_VERSION, type PortfolioConfig } from '@portfolioforge/schema';

export const demoProfile = {
  name: 'Hassaan',
  headline: 'Full-stack developer',
  flipHeadlines: ['Full-stack developer', 'Interface tinkerer', 'Coffee-powered debugger'],
  bio: [
    'I build **fast, friendly web apps** from the database to the last pixel.',
    'Right now I help small teams at *Acme Labs* ship features without the drama.'
  ],
  avatar: { asset: 'builtin:pixel-scene-alpine-lake' },
  location: 'Somewhere, Earth',
  email: 'hassaan@example.com',
  availability: 'Open to new projects',
  timeZone: 'Etc/UTC',
  socials: [
    // `github.com/example` is a placeholder like `example.com`: the person's own links replace it.
    { kind: 'github', handle: 'example', href: 'https://github.com/example' },
    { kind: 'linkedin', handle: 'hassaan-example', href: 'https://example.com/linkedin' },
    { kind: 'x', handle: '@example', href: 'https://example.com/x' },
    { kind: 'website', handle: 'example.com', href: 'https://example.com' },
    { kind: 'email', handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' }
  ]
} satisfies PortfolioConfig['profile'];

/** Invented companies. Clearly fake names; their logos are abstract SVG marks drawn in-repo. */
export const demoCompanies = ['Acme Labs', 'Northwind', 'Globex Works', 'Initech Studio'] as const;

export const demoHero = {
  showAvatar: true,
  showAvailability: true,
  ctas: [
    { label: 'See my work', href: '#projects' },
    { label: 'Email me', href: 'mailto:hassaan@example.com' }
  ]
};

const demoAbout = {
  items: [
    { icon: 'code', text: 'Senior full-stack developer', at: { label: 'Acme Labs', href: '#experience-acme-labs' } },
    { icon: 'idea', text: 'Founder', at: { label: 'Initech Studio', href: '#experience-initech-studio' } },
    { icon: 'study', text: 'Computer Science', at: { label: 'Example University', href: '#education' } }
  ],
  showLocation: true,
  showEmail: false,
  showAvailability: true
};

const demoExperience = {
  items: [
    {
      id: 'acme-labs',
      company: 'Acme Labs',
      href: 'https://example.com/acme-labs',

      current: true,
      side: false,
      positions: [
        {
          title: 'Senior Full-stack Developer',
          start: '03.2023',
          where: 'Remote',
          description: 'I lead the web team for the dashboard that the support staff use every day.',
          highlights: [
            'Cut the time to first paint of the dashboard from 4 seconds to 1.',
            'Moved 60 screens to one shared component library.'
          ],
          skills: ['TypeScript', 'React', 'Next.js', 'PostgreSQL']
        },
        {
          title: 'Full-stack Developer',
          start: '06.2021',
          end: '02.2023',
          description: 'Built the billing pages and the public API.',
          highlights: [],
          skills: ['Node.js', 'GraphQL', 'Docker']
        }
      ]
    },
    {
      id: 'northwind',
      company: 'Northwind',
      href: 'https://example.com/northwind',

      current: false,
      side: false,
      positions: [
        {
          title: 'Frontend Developer',
          start: '01.2019',
          end: '05.2021',
          where: 'On site',
          description: 'Online shop for a furniture maker: product pages, basket and checkout.',
          highlights: ['Made the checkout usable with a keyboard alone.'],
          skills: ['JavaScript', 'React', 'CSS']
        }
      ]
    },
    {
      id: 'globex-works',
      company: 'Globex Works',

      current: false,
      side: false,
      positions: [
        {
          title: 'Junior Developer',
          start: '2017',
          end: '2018',
          description: 'Internal tools for the warehouse team.',
          highlights: [],
          skills: ['Python', 'HTML']
        }
      ]
    },
    {
      id: 'example-agency',
      company: 'Example Agency',
      current: false,
      side: false,
      positions: [
        {
          title: 'Intern',
          start: '06.2016',
          end: '09.2016',
          highlights: [],
          skills: ['HTML', 'CSS']
        }
      ]
    },
    {
      id: 'initech-studio',
      company: 'Initech Studio',
      href: 'https://example.com/initech-studio',

      current: true,
      side: true,
      positions: [
        {
          title: 'Founder',
          start: '2022',
          description: 'A two-person studio that makes small websites for local shops.',
          highlights: [],
          skills: ['Design', 'Next.js']
        }
      ]
    }
  ]
};

const demoClients = {
  home: { label: 'Somewhere', lat: 12, lon: 20 },
  places: [
    { name: 'Northwind Bay', lat: 48, lon: 10, description: 'A shop and a booking page for two small studios.' },
    { name: 'Acme Valley', lat: 40, lon: -100, description: 'The dashboard for a support team of forty.' },
    { name: 'Globex Harbour', lat: -25, lon: 135, description: 'A careers site, built in three weeks.' },
    { name: 'Initech Hills', lat: 35, lon: 105, description: 'Checkout speed work for an online store.' },
    { name: 'Example Coast', lat: -10, lon: -55, description: 'A status page and its alert emails.' },
    { name: 'Sample Island', lat: 0, lon: 115, zoom: 2, description: 'A menu site for a small cafe.' },
    { name: 'Demo Plains', lat: 55, lon: 60, description: 'Reports for a delivery company.' },
    { name: 'Placeholder Peak', lat: 5, lon: 25, description: 'A sign-up flow for a sports club.' }
  ]
};

const project = (id: string) => `https://example.com/projects/${id}`;

const demoProjects = {
  items: [
    {
      id: 'pulse-board',
      title: 'Pulse Board',
      role: 'Design and build',
      link: project('pulse-board'),

      cover: { asset: 'builtin:pixel-scene-rainy-city' },
      description: 'A live dashboard that shows a team how its support queue is doing, minute by minute.',
      skills: ['Next.js', 'TypeScript', 'PostgreSQL'],
      client: false
    },
    {
      id: 'paper-trail',
      title: 'Paper Trail',
      role: 'Full-stack',
      link: project('paper-trail'),

      cover: { asset: 'builtin:pixel-scene-alpine-lake' },
      description: 'Invoices for freelancers: write one, send it, and see when it is paid.',
      skills: ['React', 'Node.js', 'Redis'],
      client: false
    },
    {
      id: 'corner-shop',
      title: 'Corner Shop',
      role: 'Frontend',
      link: project('corner-shop'),

      cover: { asset: 'builtin:scene-coastal-lighthouse' },
      description: 'A small online shop template with a basket that works without JavaScript.',
      skills: ['HTML', 'CSS', 'JavaScript'],
      client: false
    },
    {
      id: 'tiny-crm',
      title: 'Tiny CRM',
      role: 'Full-stack',
      description: 'Contacts, notes and reminders for a team of five. Not on the web any more.',
      skills: ['Python', 'PostgreSQL'],
      client: false
    },
    {
      id: 'route-planner',
      title: 'Route Planner',
      role: 'Frontend',
      link: project('route-planner'),
      cover: { asset: 'builtin:pixel-scene-rainy-city' },
      description: 'Plans the stops of a delivery van and shows them on a map.',
      skills: ['TypeScript', 'React'],
      client: false
    },
    {
      id: 'status-page',
      title: 'Status Page',
      role: 'Design and build',
      link: project('status-page'),
      cover: { asset: 'builtin:pixel-scene-alpine-lake' },
      description: 'Tells customers in plain words what works and what does not.',
      skills: ['Next.js', 'Tailwind CSS'],
      client: false
    },
    {
      id: 'northwind-site',
      title: 'Northwind',
      role: 'Website for a furniture maker',
      link: project('northwind-site'),

      cover: { asset: 'builtin:scene-coastal-lighthouse' },
      description: 'Product pages with large photos and a short checkout.',
      skills: ['Next.js', 'CSS'],
      client: true
    },
    {
      id: 'globex-careers',
      title: 'Globex Works careers',
      role: 'Website for a hiring team',
      link: project('globex-careers'),

      cover: { asset: 'builtin:pixel-scene-alpine-lake' },
      description: 'Open roles, a clear form and no account needed to apply.',
      skills: ['React', 'TypeScript'],
      client: true
    }
  ]
};

const demoOpenSource = {
  items: [
    {
      name: 'pocket-router',
      href: 'https://github.com/example/pocket-router',
      description: 'A tiny router for single-page apps, in 200 lines.',
      language: 'TypeScript',
      page: 'https://example.com/pocket-router'
    },
    {
      name: 'plain-forms',
      href: 'https://github.com/example/plain-forms',
      description: 'Form helpers that keep the native validation of the browser.',
      language: 'JavaScript'
    },
    {
      name: 'csv-tidy',
      href: 'https://github.com/example/csv-tidy',
      description: 'Cleans messy CSV files from the command line.',
      language: 'Python'
    }
  ]
};

const demo = (id: string) => `https://example.com/demos/${id}`;

const demoShowcase = {
  items: [
    {
      name: 'Caption Maker',
      href: demo('caption-maker'),
      kind: 'app',
      meta: 'Demo app · image to text',
      description: 'Give it a photo and it writes alt text you can edit.',
      tags: ['Vision', 'Accessibility']
    },
    {
      name: 'Tone Check',
      href: demo('tone-check'),
      kind: 'model',
      meta: 'Model · text classification',
      description: 'Sorts support messages into calm, worried and angry.',
      tags: ['NLP', 'Fine-tuning']
    },
    {
      name: 'Recipe Search',
      href: demo('recipe-search'),
      kind: 'app',
      meta: 'Demo app · search',
      description: 'Finds recipes by what is in your fridge.',
      tags: ['Embeddings', 'Search']
    },
    {
      name: 'Sketch to Icon',
      href: demo('sketch-to-icon'),
      kind: 'app',
      meta: 'Demo app · image to image',
      description: 'Turns a rough drawing into a clean icon.',
      tags: ['Vision']
    }
  ]
};

const skill = (group: string, ...names: string[]) => names.map((name) => ({ name, group }));

const demoSkills = {
  items: [
    ...skill('Languages', 'TypeScript', 'JavaScript', 'Python', 'HTML', 'CSS'),
    ...skill('Frontend', 'React', 'Next.js', 'Tailwind CSS', 'Figma'),
    ...skill('Backend', 'Node.js', 'PostgreSQL', 'Redis', 'GraphQL'),
    ...skill('Tools', 'Git', 'Docker', 'Vitest')
  ]
};

const demoEducation = {
  items: [
    {
      school: 'Example University',

      start: '2013',
      end: '2017',
      degree: 'BSc Computer Science',
      description: 'Final project: a timetable app that 300 students used in its first term.',
      open: true,
      skills: ['Algorithms', 'Databases', 'Human-computer interaction']
    },
    {
      school: 'Sample High School',
      start: '2011',
      end: '2013',
      degree: 'Science and mathematics',
      open: false,
      skills: []
    }
  ],
  certifications: [
    { title: 'Certified Example Developer', by: 'Example Institute', date: '2022' },
    { title: 'Cloud Basics', by: 'Sample Academy', date: '2020' }
  ]
};

const demoTestimonials = {
  items: [
    {
      name: 'Sam Example',
      company: 'Acme Labs',
      quote: 'Hassaan took a slow, confusing dashboard and gave us one the whole team likes to open.'
    },
    {
      name: 'Alex Sample',
      company: 'Northwind',
      quote: 'Clear updates every week, and the shop was ready two days early.'
    },
    {
      name: 'Jo Placeholder',
      company: 'Globex Works',
      quote: 'We asked for a careers page. We got one that people can use with a keyboard, on any phone.'
    },
    {
      name: 'Pat Demo',
      company: 'Initech Studio',
      quote: 'Easy to work with, and the code was simple enough for us to keep going on our own.'
    }
  ]
};

const section = (
  id: string,
  kind: PortfolioConfig['sections'][number]['kind'],
  content: unknown,
  title?: string,
  variant = 'classic'
) => ({ id, kind, variant, enabled: true, ...(title ? { title } : {}), content });

/** The full Classic page, in its own order. */
export const demoConfig: PortfolioConfig = {
  schemaVersion: SCHEMA_VERSION,
  profile: demoProfile,
  site: {
    title: 'Hassaan - Full-stack developer',
    description: 'Portfolio of Hassaan, a full-stack developer. Demo content.',
    language: 'en'
  },
  look: { ...defaultLook, theme: 'classic' },
  decor: { ...safeDecor, frame: { variant: 'rails', intensity: 50, color: 'accent' } },
  chrome: { ...defaultChrome, separator: 'hatch', dock: 'themed' },
  sections: [
    section('hero', 'hero', demoHero),
    section('socials', 'socials', { showPalette: true }),
    section('about', 'about', demoAbout),
    // The graph is drawn from the seed. It is not anyone's real activity.
    section('activity', 'activity', { seed: 7, end: '2026-01-31', source: { label: 'made-up demo data' } }),
    section('experience', 'experience', demoExperience),
    section('clients', 'clients', demoClients),
    section('projects', 'projects', demoProjects, 'Live sites'),
    section('open-source', 'open-source', demoOpenSource),
    section('ai-demos', 'showcase', demoShowcase, 'AI demos'),
    section('stack', 'skills', demoSkills, 'Stack'),
    section('education', 'education', demoEducation),
    section('testimonials', 'testimonials', demoTestimonials),
    section('contact', 'contact', { showForm: true })
  ],
  assets: {}
};

/**
 * Demo content the shipped site (apps/site/portfolio.config.json) shows on top of `demoConfig`: the numbers, the
 * certificates, the blog, the "Book a call" button and the CV file. "Remove the sample content" (the CV fill) takes
 * these off too; `index.test.ts` checks they match the site file.
 */
export const demoSiteExtras = {
  sections: [
    {
      id: 'stats',
      kind: 'stats',
      variant: 'classic',
      enabled: true,
      content: {
        items: [
          { label: 'Years of work', number: 8 },
          { label: 'Projects shipped', number: 40, suffix: '+' },
          { label: 'Happy clients', number: 25 },
          { label: 'Repeat clients', number: 90, suffix: '%' }
        ]
      }
    },
    {
      id: 'certificates',
      kind: 'certificates',
      variant: 'classic',
      enabled: true,
      content: {
        items: [
          {
            name: 'Web Accessibility Specialist',
            issuer: 'Northwind Academy',
            date: '2025',
            link: 'https://example.com/certificates/accessibility'
          },
          { name: 'Cloud Foundations', issuer: 'Acme Labs', date: '2024' }
        ]
      }
    },
    {
      id: 'blog',
      kind: 'blog',
      variant: 'classic',
      enabled: true,
      content: {
        items: [
          {
            title: 'What I check before I ship',
            slug: 'before-i-ship',
            date: '2026-04-02',
            summary: 'A short list that has saved me from most bad Fridays.',
            cover: { asset: 'builtin:pixel-scene-rainy-city' },
            tags: ['Process', 'Quality'],
            body: [
              'Shipping is a habit, not an event. This is the list I run before every release at **Acme Labs**.',
              '## The list',
              '- The change does one thing\n- The tests say what broke, not only that something broke\n- Someone else has read it',
              '> If it is hard to roll back, it is not ready.',
              '### One command',
              'The whole check is one line, so nobody skips it:',
              '```\npnpm lint && pnpm test && pnpm build\n```',
              'More notes are on [example.com](https://example.com/notes).'
            ]
          },
          {
            title: 'Small pages load fast',
            slug: 'small-pages',
            date: '2025-12',
            summary: 'Three habits that keep a page light without a rewrite.',
            tags: ['Performance'],
            body: [
              'Most slow pages are slow for ==plain reasons==. Start with these.',
              '1. Send less JavaScript\n2. Size every picture\n3. Load the rest when it is needed',
              'None of this needs a new framework.'
            ]
          }
        ]
      }
    }
  ],
  cta: { label: 'Book a call', href: 'https://example.com/book' },
  cv: { path: 'uploads/hassaan-cv.pdf' }
} satisfies {
  sections: PortfolioConfig['sections'];
  cta: { label: string; href: string };
  cv: NonNullable<PortfolioConfig['site']['cv']>;
};
