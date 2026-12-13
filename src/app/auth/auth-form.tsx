'use client';
import styles from '../showcase.module.css';
import { useState, type SubmitEvent } from 'react';
import Link from 'next/link';
import { IconCommand, IconEye, IconEyeOff, IconArrowRight } from '@tabler/icons-react';
import { Art, Showcase } from '../showcase';
const copy = {
  login: ['Welcome back', 'Sign in to your Shadcn Dashboard.', 'Sign in'],
  signup: ['Create your account', 'Set up your private dashboard.', 'Create account'],
  forgot: ['Forgot your password?', 'Enter your email to request a reset link.', 'Send reset link'],
  reset: ['Choose a password', 'Your other sessions will be signed out.', 'Reset password'],
  password: [
    'Password and security',
    'Changing your password signs out all other devices.',
    'Change password'
  ]
};
export function AuthForm({ mode }: { mode: keyof typeof copy }) {
  const [visible, show] = useState(false);
  const [busy, pending] = useState(false);
  const [error, fail] = useState('');
  const [notice, inform] = useState('');
  const [title, description, action] = copy[mode];
  const register = mode === 'signup',
    login = mode === 'login',
    change = mode === 'password';
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    fail('');
    inform('');
    if (data.confirm !== undefined && data.password !== data.confirm) {
      fail('The passwords do not match.');
      return;
    }
    delete data.confirm;
    if (mode === 'reset') data.code = window.location.hash.slice(1);
    pending(true);
    try {
      const res = await fetch('/api/auth/' + mode, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        fail(
          result.error ||
            (res.status === 429
              ? 'Too many attempts. Please try later.'
              : 'Unable to complete your request.')
        );
        return;
      }
      if (mode === 'forgot')
        inform('If an account exists, a reset link will arrive shortly. Check your inbox.');
      else if (change) {
        form.reset();
        inform('Password updated. Other sessions have ended.');
      } else window.location.replace(mode === 'reset' ? '/auth/sign-in' : '/dashboard/overview');
    } catch {
      fail('Unable to connect. Please try again.');
    } finally {
      pending(false);
    }
  }
  const form = (
    <form className={styles.credentials} onSubmit={submit} aria-busy={busy}>
      {!change && <IconCommand className={styles.mark} size={40} />}
      <h1>{title}</h1>
      <p>{description}</p>
      {register && (
        <label>
          Full name
          <input
            name='name'
            autoComplete='name'
            required
            minLength={2}
            maxLength={50}
            placeholder='Alex Morgan'
          />
        </label>
      )}
      {(register || login || mode === 'forgot') && (
        <label>
          Email address
          <input
            name='email'
            type='email'
            autoComplete='email'
            required
            maxLength={254}
            placeholder='you@example.com'
          />
        </label>
      )}
      {change && (
        <label>
          Current password
          <input name='current' type='password' autoComplete='current-password' required />
        </label>
      )}
      {mode !== 'forgot' && (
        <>
          <label>
            {login || register ? 'Password' : 'New password'}
            <span className={styles.secret}>
              <input
                name='password'
                type={visible ? 'text' : 'password'}
                required
                autoComplete={login ? 'current-password' : 'new-password'}
                minLength={12}
                maxLength={128}
                placeholder={login ? 'Enter your password' : 'At least 12 characters'}
              />
              <button
                type='button'
                aria-pressed={visible}
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => show(!visible)}
              >
                {visible ? <IconEyeOff size={18} /> : <IconEye size={18} />}
              </button>
            </span>
          </label>
          {!login && (
            <label>
              Confirm password
              <input
                name='confirm'
                autoComplete='new-password'
                required
                type={visible ? 'text' : 'password'}
                placeholder='Repeat your password'
              />
            </label>
          )}
        </>
      )}
      {login && (
        <Link href='/auth/forgot' className={styles.forgot}>
          Forgot password?
        </Link>
      )}
      {error && <div role='alert'>{error}</div>}
      {notice && <div role='status'>{notice}</div>}
      <button className={styles.solid} disabled={busy}>
        {busy ? 'Please wait…' : action}
        <IconArrowRight size={17} />
      </button>
      {!change && (
        <p className={styles.switch}>
          {login ? 'New here? ' : register ? 'Already have an account? ' : ''}
          <Link href={login ? '/auth/sign-up' : '/auth/sign-in'}>
            {login ? 'Create account' : 'Sign in'}
          </Link>
        </p>
      )}
    </form>
  );
  if (change) return form;
  return (
    <Showcase auth>
      <main className={[styles.wrap, styles['auth-shell']].join(' ')}>
        <Art />
        {form}
      </main>
    </Showcase>
  );
}
