import { repo } from './repository';
import styles from './showcase.module.css';
import { OverviewSummary } from '@/features/overview/components/overview-summary';
import { AreaGraph } from '@/features/overview/components/area-graph';
import { IconArrowUpRight } from '@tabler/icons-react';
import Link from 'next/link';
import {
  IconAdjustmentsHorizontal,
  IconClipboardText,
  IconUsers,
  IconLock,
  IconLayoutDashboard,
  IconPalette,
  IconCup
} from '@tabler/icons-react';
import { Showcase, Actions, Brand, Art, CloneCommand } from './showcase';
const features = [
  [
    IconAdjustmentsHorizontal,
    'Data tables that really filter',
    'Server prefetch, client-side React Query cache, and URL-synced search, filtering, sorting and pagination via nuqs. Share any view with a link.'
  ],
  [
    IconClipboardText,
    'Advanced form patterns',
    'Try multi-step forms, dialogs and side sheets with inline validation and clear feedback.'
  ],
  [
    IconUsers,
    'A private directory',
    'Create and edit team records with roles, contact information and status in your own workspace.'
  ],
  [
    IconLock,
    'Account security',
    'Sign in with email and password, change your password and revoke older sessions.'
  ],
  [
    IconLayoutDashboard,
    'Real app pages included',
    'Move cards on a Kanban board, manage products, read notifications and explore analytics.'
  ],
  [
    IconPalette,
    'A theme for every taste',
    'Switch between light and dark mode and explore the dashboard’s built-in color themes.'
  ]
] as const;
const pages = [
  ['Dashboard overview', 'Explore sample metrics and interactive charts.'],
  ['Product list table', 'Search, sort and filter your catalog.'],
  ['Product form', 'Create products and update prices.'],
  ['Users table', 'Manage contact details, roles and status.'],
  ['Kanban board', 'Drag tasks between columns and assign priorities.'],
  ['Chat', 'Explore conversations with simulated replies.'],
  ['AI chat', 'Watch a scripted response stream into the conversation.'],
  ['Notifications', 'Review updates and mark them as read.'],
  ['Account', 'Choose a language, time zone and date format.'],
  ['Appearance', 'Customize your dashboard theme.'],
  ['Security', 'Update your password and end other sessions.'],
  ['Auth pages', 'Create an account or sign in with your email.'],
  ['Profile', 'Edit your name, bio and website.'],
  ['React Query demo', 'Inspect server prefetching and client hydration.'],
  ['Error & not-found pages', 'Preview missing pages and empty states.']
];
const reasons = [
  [
    'Your own data',
    'An Express API keeps products and directory entries separate for each account.'
  ],
  [
    'Familiar tools',
    'React renders the interface, TanStack Query keeps tables up to date and Zod checks input.'
  ],
  [
    'Minimal by design',
    'Start with a clean dashboard, choose your colors and add the features your team needs.'
  ]
];
const faq = [
  [
    'Is it production ready?',
    'Before deploying, connect a private MongoDB database, configure HTTPS and set up Mailtrap for password recovery.'
  ],
  [
    'How do I reset my password?',
    'Choose Forgot password on the sign-in page. The email contains a one-time link that expires after 15 minutes.'
  ],
  [
    'Does it support Next.js 16, React 19, and Tailwind CSS v4?',
    'Yes. The dashboard uses the App Router, React 19 and Tailwind CSS v4 with shadcn/ui.'
  ],
  [
    'Can I use npm instead of Bun?',
    'Yes. Bun is the default package manager and its lockfile pins the dependency versions.'
  ],
  [
    'What data fetching pattern does it use?',
    'Next.js fetches initial records on the server. TanStack Query keeps the browser cache in sync after edits.'
  ],
  [
    'How do I deploy it?',
    'Run Next.js and Express together behind HTTPS. The deployment guide in the repository lists all required environment variables.'
  ],
  [
    'How do I open the live demo?',
    'Create a free account or sign in. You’ll get a private dashboard with an empty catalog and directory.'
  ],
  [
    'Is it free for commercial use?',
    'Yes. The MIT license allows commercial use with the original copyright and license notice.'
  ],
  [
    'Where is my data stored?',
    'The Node.js API uses MongoDB in production. Local development uses MongoDB through Docker Compose.'
  ],
  [
    'Can I customize the theme?',
    'Open the theme selector in the dashboard header or change your appearance settings.'
  ]
];
export default function Page() {
  return (
    <Showcase>
      <main>
        <div className={[styles.hero, styles.wrap].join(' ')}>
          <Art />
          <h1>The Next.js admin dashboard starter where every feature actually works</h1>
          <p>
            Free and MIT licensed. Built on Next.js 16, shadcn/ui with Base UI, Tailwind CSS v4, and
            TypeScript, with searchable tables, validated forms, and email sign-in backed by Express
            and MongoDB.
          </p>
          <Actions />
        </div>
        <div className={styles.wrap}>
          <div className={styles.preview}>
            <div className={styles.previewBar}>
              <span>
                <IconLayoutDashboard size={18} /> Dashboard overview
              </span>
              <Link href='/dashboard/overview'>
                Open dashboard <IconArrowUpRight size={16} />
              </Link>
            </div>
            <OverviewSummary revenue={<AreaGraph />} />
          </div>
        </div>
        <section id='features'>
          <div className={styles.wrap}>
            <small>src/features</small>
            <h2>Everything a real admin app needs, already wired</h2>
            <p>
              Each feature includes the components and data flow you need to build it into your own
              app.
            </p>
            <div className={styles.grid3}>
              {features.map(([Icon, title, copy]) => (
                <article key={title}>
                  <Icon />
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section>
          <div className={styles.wrap}>
            <small>src/app/dashboard</small>
            <h2>Fifteen working pages out of the box</h2>
            <p>
              Explore the tables, forms and account settings in the live demo. Your changes stay in
              your dashboard.
            </p>
            <div className={[styles.grid3, styles.list].join(' ')}>
              {pages.map(([title, copy]) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id='why'>
          <div className={styles.wrap}>
            <h2>Most dashboard templates are static screens</h2>
            <p>Here you can start with your own records from day one.</p>
            <div className={[styles.grid3, styles.list].join(' ')}>
              {reasons.map(([title, copy], i) => (
                <div key={title}>
                  <small>0{i + 1}</small>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section>
          <div className={[styles.wrap, styles.quick].join(' ')}>
            <div>
              <small>package.json</small>
              <h2>Start locally with one command</h2>
              <p>
                After installing dependencies and starting MongoDB, run the dashboard and Express
                API together. One development command starts both services.
              </p>
              <ul>
                <li>React pages with live updates</li>
                <li>Express API on a private port</li>
                <li>Local MongoDB storage through Docker Compose</li>
              </ul>
            </div>
            <div className={styles.terminal}>
              <div>
                $ <b>bun run dev</b>
              </div>
              <div>Starting Next.js and Express…</div>
              <div>✓ Dashboard API ready</div>
              <div>✓ Next.js ready</div>
              <div>Open localhost:3000 to sign in.</div>
            </div>
          </div>
        </section>
        <section>
          <small>package.json</small>
          <h2>Built on tools you already know</h2>
          <div className={styles.tags}>
            {'Next.js 16|React 19|TypeScript|Tailwind CSS v4|shadcn/ui|Base UI|TanStack Query|TanStack Form|TanStack Table|Zod|MongoDB|Express|Node.js|Zustand|Recharts|Sentry'
              .split('|')
              .map((t) => (
                <span key={t}>{t}</span>
              ))}
          </div>
        </section>
        <section id='faq'>
          <h2>Frequently asked questions</h2>
          {faq.map(([title, copy]) => (
            <details key={title}>
              <summary>{title}</summary>
              <p>{copy}</p>
            </details>
          ))}
        </section>
        <section>
          <div className={[styles.wrap, styles.final].join(' ')}>
            <h2>Clone it, strip what you don’t need, ship</h2>
            <p>
              Free and MIT licensed. Your next SaaS dashboard, internal tool, or admin panel starts
              from working code.
            </p>
            <CloneCommand />
            <Actions final />
          </div>
          <a className={styles.credit} href='https://buymeacoffee.com/kiranism'>
            <span className={styles.coffee}>
              <IconCup size={76} />
            </span>
            <div>
              <h3>Saved you a few days of setup?</h3>
              <p>
                One developer maintains the original template and keeps it free. A coffee helps keep
                the upgrades coming.
              </p>
              <u>buymeacoffee.com/kiranism ↗</u>
            </div>
          </a>
        </section>
      </main>
      <footer className={styles.wrap}>
        <Brand />
        <p>
          Free, open source admin dashboard starter built with Next.js 16, shadcn/ui, Tailwind CSS,
          and TypeScript. MIT licensed. Original template by{' '}
          <a href='https://github.com/Kiranism'>Kiranism</a>.
        </p>
        <nav>
          <a href={repo}>GitHub</a>
          <a href={repo + '/tree/main/docs'}>Docs</a>
          <a href={repo + '/releases'}>Releases</a>
          <a href={repo + '/blob/main/docs/deployment.md'}>Deployment</a>
          <a href={repo + '/issues'}>Issues</a>
          <a href='#faq'>FAQ</a>
          <a href={repo + '/blob/main/LICENSE'}>MIT License</a>
          <Link href='/privacy-policy'>Privacy Policy</Link>
          <Link href='/terms-of-service'>Terms of Service</Link>
          <Link href='/auth/sign-up'>Create account</Link>
        </nav>
      </footer>
    </Showcase>
  );
}
