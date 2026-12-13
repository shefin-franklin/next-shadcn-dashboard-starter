'use client';
import styles from './showcase.module.css';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import {
  IconBrandGithub,
  IconCommand,
  IconArrowRight,
  IconPalette,
  IconBrandReact,
  IconBrandNextjs,
  IconBrandTypescript,
  IconBrandTailwind,
  IconBrandMongodb,
  IconBrandNodejs,
  IconBrandDocker,
  IconSlashes
} from '@tabler/icons-react';

import { repo } from './repository';
export function Brand() {
  return (
    <Link className={styles.brand} href='/'>
      <b>
        <IconCommand size={20} />
      </b>
      Shadcn Dashboard <small>by Kiranism</small>
    </Link>
  );
}
export function Art() {
  return (
    <div className={styles.orbit} aria-hidden>
      {[
        IconBrandReact,
        IconSlashes,
        IconBrandNextjs,
        IconBrandTypescript,
        IconBrandTailwind,
        IconBrandMongodb,
        IconBrandDocker,
        IconBrandNodejs
      ].map((Icon, i) => (
        <i key={i}>
          <Icon size={38} stroke={1.65} />
        </i>
      ))}
    </div>
  );
}
export function Actions() {
  return (
    <div className={styles.actions}>
      <Link className={styles.solid} href='/dashboard/overview'>
        Live demo <IconArrowRight size={18} />
      </Link>
      <a className={styles['outline-btn']} href={repo}>
        <IconBrandGithub size={17} />
        Star on GitHub
      </a>
    </div>
  );
}
export function Showcase({ children, auth = false }: { children: ReactNode; auth?: boolean }) {
  const [palette, set] = useState('zen');
  return (
    <div className={styles.showcase} data-palette={palette}>
      <header>
        <div className={styles.wrap}>
          <Brand />
          {!auth && (
            <nav>
              <a href='#features'>Features</a>
              <a href='#why'>Why this template</a>
              <a href='#faq'>FAQ</a>
            </nav>
          )}
          <div className={styles.links}>
            {auth ? (
              <Link href='/'>← Home</Link>
            ) : (
              <>
                <a className={styles['outline-btn']} href={repo}>
                  <IconBrandGithub size={17} /> GitHub
                </a>
                <Link href='/auth/sign-in'>Sign in</Link>
                <Link className={styles.solid} href='/auth/sign-up'>
                  Sign up <IconArrowRight size={17} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      {children}
      <button
        className={styles.palette}
        title='Switch color palette'
        aria-label='Switch color palette'
        onClick={() => set(palette === 'zen' ? 'mint' : palette === 'mint' ? 'violet' : 'zen')}
      >
        <IconPalette />
      </button>
    </div>
  );
}
