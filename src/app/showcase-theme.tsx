'use client';
import { buttonVariants } from '@/components/ui/button';

import { useEffect, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { IconCheck, IconDeviceLaptop, IconMoon, IconPalette, IconSun } from '@tabler/icons-react';
import { THEMES } from '@/components/themes/theme.config';
import { startThemeTransition } from '@/lib/theme-transition';
import styles from './showcase.module.css';

const modes = [
  { label: 'Light', Icon: IconSun },
  { label: 'Dark', Icon: IconMoon },
  { label: 'Auto', Icon: IconDeviceLaptop }
] as const;
type Mode = (typeof modes)[number]['label'];
type Choice = { palette: string; mode: Mode };
const storageKey = 'showcase-theme';

export function useShowcaseTheme() {
  const [choice, setChoice] = useState<Choice>({ palette: 'zen', mode: 'Dark' });
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemDark(media.matches);
    sync();
    media.addEventListener('change', sync);
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      if (
        THEMES.some((t) => t.value === saved?.palette) &&
        modes.some((m) => m.label === saved?.mode)
      )
        setChoice(saved);
    } catch {
      /* Storage may be disabled. */
    }
    return () => media.removeEventListener('change', sync);
  }, []);
  function choose(event: MouseEvent<HTMLButtonElement>, patch: Partial<Choice>) {
    const next = { ...choice, ...patch };
    if (next.palette === choice.palette && next.mode === choice.mode) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const origin = event.detail
      ? event
      : { clientX: rect.x + rect.width / 2, clientY: rect.y + rect.height / 2 };
    startThemeTransition(() => flushSync(() => setChoice(next)), origin);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Keep the in-memory choice. */
    }
  }
  return { ...choice, choose, dark: choice.mode === 'Auto' ? systemDark : choice.mode === 'Dark' };
}

export function ThemePicker({ palette, mode, choose }: ReturnType<typeof useShowcaseTheme>) {
  return (
    <>
      <button
        className={buttonVariants({
          variant: 'outline',
          size: 'icon-lg',
          className: styles.palette
        })}
        popoverTarget='theme-picker'
        aria-label='Switch color palette'
      >
        <IconPalette size={22} />
      </button>
      <div
        className={styles.picker}
        popover='auto'
        id='theme-picker'
        role='group'
        aria-label='Appearance'
      >
        <strong>Make it yours</strong>
        <p>Every theme re-skins this page live. Pick one.</p>
        <div className={styles.choices}>
          {THEMES.map(({ value, name }) => (
            <button
              key={value}
              className={buttonVariants({
                variant: palette === value ? 'secondary' : 'outline',
                size: 'sm'
              })}
              aria-pressed={palette === value}
              onClick={(e) => choose(e, { palette: value })}
            >
              <span data-theme={value} aria-hidden />
              {name}
              {palette === value && <IconCheck size={14} aria-hidden />}
            </button>
          ))}
        </div>
        <div className={styles.modes}>
          {modes.map(({ label, Icon }) => (
            <button
              key={label}
              className={buttonVariants({
                variant: mode === label ? 'outline' : 'ghost',
                size: 'sm'
              })}
              aria-pressed={mode === label}
              onClick={(e) => choose(e, { mode: label })}
            >
              <Icon size={15} aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
