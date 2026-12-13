import { repo } from './repository';
import styles from './showcase.module.css';
import Image from 'next/image';
import Link from 'next/link';
import {
  IconAdjustmentsHorizontal,
  IconClipboardText,
  IconUsers,
  IconLock,
  IconLayoutDashboard,
  IconPalette,
  IconCoffee
} from '@tabler/icons-react';
import { Showcase, Actions, Brand, Art } from './showcase';
const features = [
  [
    IconAdjustmentsHorizontal,
    'Data tables that really filter',
    'Search your catalog, sort by price and filter by category. Share the resulting view with a link.'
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
          <h1>
            The Next.js admin
            <br />
            dashboard starter where
            <br />
            every feature actually works
          </h1>
          <p>
            Free and MIT licensed. Built on Next.js 16, shadcn/ui, Tailwind CSS v4, and TypeScript,
            with searchable tables, validated forms, and email sign-in backed by Express and MongoDB.
          </p>
          <Actions />
        </div>
        <div className={[styles.preview, styles.wrap].join(' ')}>
          <div>
            <span>● ● ●</span>
            <code>/dashboard/overview</code>
          </div>
          <Link href='/dashboard/overview'>
            <Image
              src='/dashboard-preview.png'
              width={1440}
              height={850}
              priority
              unoptimized
              alt='Explore the dashboard overview'
            />
          </Link>
        </div>
        <section id='features'>
          <div className={styles.wrap}>
            <small>src/features</small>
            <h2>
              Everything a real admin
              <br />
              app needs, already wired
            </h2>
            <p>Explore the components, forms and data behind the dashboard.</p>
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
            <h2>Fifteen pages out of the box</h2>
            <p>Explore the dashboard one feature at a time.</p>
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
            <h2>
              Most dashboard templates
              <br />
              are static screens
            </h2>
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
              <h2>Start with one command</h2>
              <p>After installing dependencies, run the web app and API together.</p>
            </div>
            <pre>$ bun run dev</pre>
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
            <h2>Make the dashboard yours</h2>
            <code>git clone {repo}.git</code>
            <Actions />
          </div>
          <a className={styles.credit} href='https://buymeacoffee.com/kiranism'>
            <IconCoffee size={48} />
            <div>
              <h3>Saved you a few days of setup?</h3>
              <p>Support Kiranism, the original template creator. ↗</p>
            </div>
          </a>
        </section>
      </main>
      <footer className={styles.wrap}>
        <Brand />
        <nav>
          <a href={repo}>GitHub</a>
          <a href={repo + '/tree/main/docs'}>Docs</a>
          <a href={repo + '/blob/main/LICENSE'}>MIT License</a>
          <Link href='/auth/sign-up'>Create account</Link>
        </nav>
      </footer>
    </Showcase>
  );
}
