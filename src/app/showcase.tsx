'use client';
import { buttonVariants } from '@/components/ui/button';

import styles from './showcase.module.css';
import Link from 'next/link';
import { ThemePicker, useShowcaseTheme } from './showcase-theme';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  IconBrandGithub,
  IconCommand,
  IconArrowRight,
  IconStar,
  IconCopy,
  IconCheck,
  IconBrandReact,
  IconBrandNextjs,
  IconBrandTypescript,
  IconBrandTailwind,
  IconBeach,
  IconUserCircle,
  IconDiamond,
  IconSlashes
} from '@tabler/icons-react';

import { repo } from './repository';
export function Brand() {
  return (
    <Link className={styles.brand} href='/' aria-label='Shadcn Dashboard home'>
      <b>
        <IconCommand size={20} />
      </b>
      <span>
        Shadcn Dashboard <small>by Kiranism</small>
      </span>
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
        IconBeach,
        IconDiamond,
        IconUserCircle
      ].map((Icon, i) => (
        <i key={i}>
          {i === 3 ? <strong>TS</strong> : <Icon size={36} stroke={i === 1 ? 2.5 : 1.5} />}
        </i>
      ))}
    </div>
  );
}
export function CloneCommand() {
  const [copied, setCopied] = useState(false);
  const command = 'git clone ' + repo + '.git';
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Copy this command', command);
    }
  }
  return (
    <button
      type='button'
      className={buttonVariants({ variant: 'secondary', className: styles.clone })}
      onClick={copy}
      aria-label={copied ? 'Copied' : 'Copy clone command'}
    >
      <code>{command}</code>
      {copied ? <IconCheck size={17} /> : <IconCopy size={17} />}
    </button>
  );
}
export function Actions({ final = false }: { final?: boolean }) {
  if (final)
    return (
      <div className={styles.actions}>
        <a className={buttonVariants({ size: 'lg', className: styles.solid })} href={repo}>
          <IconBrandGithub size={17} />
          View on GitHub
        </a>
        <Link
          className={buttonVariants({ variant: 'outline', size: 'lg' })}
          href='/dashboard/overview'
        >
          Live demo <IconArrowRight size={17} />
        </Link>
      </div>
    );

  return (
    <div className={styles.actions}>
      <Link
        className={buttonVariants({ size: 'lg', className: styles.solid })}
        href='/dashboard/overview'
      >
        Live demo <IconArrowRight size={18} />
      </Link>
      <a className={buttonVariants({ variant: 'outline', size: 'lg' })} href={repo}>
        <IconBrandGithub size={17} />
        Star on GitHub
      </a>
    </div>
  );
}
function CursorLight() {
  const light = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = light.current!;
    const media = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    );
    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType === 'touch') return;
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      el.style.opacity = '1';
    }
    function hide() {
      el.style.opacity = '0';
    }
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    media.addEventListener('change', hide);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      media.removeEventListener('change', hide);
    };
  }, []);
  return <div ref={light} className={styles.cursorLight} aria-hidden />;
}

export function Showcase({ children, auth = false }: { children: ReactNode; auth?: boolean }) {
  const theme = useShowcaseTheme();
  return (
    <div
      className={theme.dark ? styles.showcase + ' dark' : styles.showcase}
      data-theme={theme.palette}
      data-mode={theme.dark ? 'dark' : 'light'}
      data-auth={auth}
    >
      {!auth && <CursorLight />}
      <header>
        <div className={styles.wrap}>
          {auth ? (
            <Link className={buttonVariants({ variant: 'ghost', className: styles.back })} href='/'>
              ← Back to home
            </Link>
          ) : (
            <Brand />
          )}
          {!auth && (
            <nav>
              <a href='#features'>Features</a>
              <a href='#why'>Why this template</a>
              <a href='#faq'>FAQ</a>
            </nav>
          )}
          {!auth && (
            <div className={styles.links}>
              <a
                className={buttonVariants({
                  variant: 'outline',
                  size: 'sm',
                  className: styles.github
                })}
                href='https://github.com/Kiranism/next-shadcn-dashboard-starter'
              >
                <IconBrandGithub size={16} /> GitHub{' '}
                <span className={styles.stars}>
                  <IconStar size={16} />
                  7.4K
                </span>
              </a>
              <Link
                className={buttonVariants({ variant: 'ghost', className: styles.signIn })}
                href='/auth/sign-in'
              >
                Sign in
              </Link>
              <Link
                className={buttonVariants({ className: styles.solid })}
                href='/dashboard/overview'
              >
                Live demo <IconArrowRight size={17} />
              </Link>
            </div>
          )}
        </div>
      </header>
      {children}
      <ThemePicker {...theme} />
    </div>
  );
}
