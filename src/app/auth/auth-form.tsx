'use client';
import { buttonVariants } from '@/components/ui/button';

import styles from './auth.module.css';
import { useId, useState, type ComponentProps, type SubmitEvent } from 'react';
import Link from 'next/link';
import { IconCommand, IconEye, IconEyeOff } from '@tabler/icons-react';
import { Showcase } from '../showcase';
const copy = {
  login: ['Welcome back', 'Sign in to Shefin Dashboard.', 'Sign in'],
  signup: ['Create your account', 'Get started with Shefin Dashboard.', 'Create account'],
  forgot: ['Forgot your password?', 'Enter your email to request a reset link.', 'Send reset link'],
  reset: ['Choose a password', 'Your other sessions will be signed out.', 'Reset password'],
  password: [
    'Password and security',
    'Changing your password signs out all other devices.',
    'Change password'
  ]
};
type FieldProps = ComponentProps<'input'> & { label: string; recovery?: boolean };
function Field({ label, recovery, type = 'text', ...props }: FieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const secret = type === 'password';
  return (
    <div className={styles.field}>
      <div className={styles.row}>
        <label htmlFor={id}>{label}</label>
        {recovery && <Link href='/auth/forgot'>Forgot password?</Link>}
      </div>
      <div className={styles.control}>
        <input {...props} id={id} required type={secret && visible ? 'text' : type} />
        {secret && (
          <button
            type='button'
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            aria-controls={id}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <IconEyeOff size={18} /> : <IconEye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}

export function AuthForm({ mode }: { mode: keyof typeof copy }) {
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
    <form className={styles.form} onSubmit={submit} aria-busy={busy}>
      {!change && (
        <div className={styles.mark}>
          <IconCommand size={25} aria-hidden />
        </div>
      )}
      <h1>{title}</h1>
      <p>{description}</p>
      {register && (
        <Field
          label='Full name'
          name='name'
          autoComplete='name'
          minLength={2}
          maxLength={50}
          placeholder='Alex Morgan'
        />
      )}
      {(register || login || mode === 'forgot') && (
        <Field
          label='Email address'
          name='email'
          type='email'
          autoComplete='email'
          maxLength={254}
          placeholder='you@example.com'
        />
      )}
      {change && (
        <Field
          label='Current password'
          name='current'
          type='password'
          autoComplete='current-password'
        />
      )}
      {mode !== 'forgot' && (
        <Field
          label={login || register ? 'Password' : 'New password'}
          name='password'
          type='password'
          recovery={login}
          autoComplete={login ? 'current-password' : 'new-password'}
          minLength={12}
          maxLength={128}
          placeholder={login ? 'Enter your password' : 'At least 12 characters'}
        />
      )}
      {!login && mode !== 'forgot' && (
        <Field
          label='Confirm password'
          name='confirm'
          type='password'
          autoComplete='new-password'
          maxLength={128}
          placeholder='Repeat your password'
        />
      )}
      {error && <div role='alert'>{error}</div>}
      {notice && <div role='status'>{notice}</div>}
      <button className={buttonVariants({ size: 'lg', className: styles.submit })} disabled={busy}>
        {busy ? 'Please wait…' : action}
      </button>
      {(login || register) && (
        <p className={styles.agreement}>
          By {login ? 'signing in' : 'creating an account'}, you agree to our{' '}
          <Link href='/terms-of-service' target='_blank' rel='noopener'>
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href='/privacy-policy' target='_blank' rel='noopener'>
            Privacy Policy
          </Link>
          .
        </p>
      )}
      {!change && (
        <p className={styles.switch}>
          {login ? 'Don’t have an account? ' : register ? 'Already have an account? ' : ''}
          <Link href={login ? '/auth/sign-up' : '/auth/sign-in'}>
            {login ? 'Sign up' : 'Sign in'}
          </Link>
        </p>
      )}
    </form>
  );
  if (change) return form;
  return (
    <Showcase auth>
      <main className={styles.shell}>{form}</main>
    </Showcase>
  );
}
