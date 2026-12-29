'use client'

import { LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { authClient } from '@/lib/auth-client'

type Mode = 'sign-in' | 'sign-up'

type AuthError = { code?: string; message?: string; status?: number }

const SIGN_UP_ERROR_MESSAGES: Record<string, string> = {
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'An account already exists for this email. Sign in instead.',
  USER_ALREADY_EXISTS: 'An account already exists for this email. Sign in instead.',
  PASSWORD_TOO_SHORT: 'Passwords need at least 8 characters.',
  PASSWORD_TOO_LONG: 'That password is too long. Use 128 characters or fewer.',
  INVALID_EMAIL: 'Enter a valid email address.',
}

function describeAuthError(mode: Mode, error: AuthError): string {
  const code = error.code?.toUpperCase() ?? ''
  const message = error.message?.toLowerCase() ?? ''

  if (mode === 'sign-up') {
    if (code in SIGN_UP_ERROR_MESSAGES) return SIGN_UP_ERROR_MESSAGES[code]
    if (message.includes('already exists')) return SIGN_UP_ERROR_MESSAGES.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL
    if (message.includes('password')) return 'That password cannot be used. Use 8 or more characters.'
    return 'We could not create your account. Try again in a moment.'
  }

  return 'Those details did not match an account. Check your email and password and try again.'
}

const COPY: Record<
  Mode,
  { title: string; subtitle: string; submit: string; busy: string; swap: string; swapHref: string }
> = {
  'sign-in': {
    title: 'Welcome back',
    subtitle: 'Sign in to pick up your saved holding, scenario toggles and leaf scans.',
    submit: 'Sign in',
    busy: 'Signing in…',
    swap: 'New to Bhoomi Setu?',
    swapHref: '/sign-up',
  },
  'sign-up': {
    title: 'Create your account',
    subtitle: 'Save the farmer profiles you follow, your market scenarios and every CropVision scan.',
    submit: 'Create account',
    busy: 'Creating account…',
    swap: 'Already have an account?',
    swapHref: '/sign-in',
  },
}

export function AuthForm({ mode }: { mode: Mode }) {
  const copy = COPY[mode]
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const trimmedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.')
      return
    }
    if (mode === 'sign-up' && name.trim().length < 2) {
      setError('Enter your name so we know who the holding belongs to.')
      return
    }
    if (password.length < 8) {
      setError('Passwords need at least 8 characters.')
      return
    }

    setPending(true)
    try {
      const result =
        mode === 'sign-up'
          ? await authClient.signUp.email({ name: name.trim(), email: trimmedEmail, password })
          : await authClient.signIn.email({ email: trimmedEmail, password })

      if (result.error) {
        console.error('[v0] auth request failed', result.error.status, result.error.code, result.error.message)
        setError(describeAuthError(mode, result.error))
        setPending(false)
        return
      }

      // A full document navigation guarantees the request for the protected
      // page carries the brand-new session cookie (the preview runs in a
      // cross-site iframe, where the client router can race the Set-Cookie).
      window.location.assign('/dashboard')
    } catch (caught) {
      console.error('[v0] auth request threw', caught)
      setError('We could not reach the sign-in service. Check your connection and try again.')
      setPending(false)
    }
  }

  return (
    <div className="w-full">
      <p className="eyebrow">{mode === 'sign-up' ? 'Join Bhoomi Setu' : 'Bhoomi Setu account'}</p>
      <h1 className="mt-3 text-pretty text-3xl font-semibold tracking-tight md:text-4xl">
        {copy.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy.subtitle}</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {mode === 'sign-up' ? (
          <div>
            <label htmlFor="auth-name" className="mb-2 block text-xs font-semibold text-foreground">
              Your name
            </label>
            <input
              id="auth-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Ramesh Yadav"
              aria-invalid={error ? true : undefined}
              className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
        ) : null}

        <div>
          <label htmlFor="auth-email" className="mb-2 block text-xs font-semibold text-foreground">
            Email address
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            aria-invalid={error ? true : undefined}
            className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="auth-password" className="mb-2 block text-xs font-semibold text-foreground">
            Password
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={mode === 'sign-up' ? 'At least 8 characters' : 'Your password'}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'auth-error' : undefined}
            className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
          {mode === 'sign-up' ? (
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Use 8 or more characters. Your password is hashed before it is stored.
            </p>
          ) : null}
        </div>

        {error ? (
          <p
            id="auth-error"
            role="alert"
            className="rounded-xl border border-risk-high/25 bg-risk-high/10 px-3.5 py-3 text-xs leading-relaxed text-risk-high"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              {copy.busy}
            </>
          ) : (
            copy.submit
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {copy.swap}{' '}
        <Link
          href={copy.swapHref}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {mode === 'sign-up' ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </div>
  )
}
