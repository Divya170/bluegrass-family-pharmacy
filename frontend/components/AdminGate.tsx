'use client';

import { useEffect, useState } from 'react';
import { clientFetch, getToken, setToken, clearToken, ApiError } from '@/lib/client-api';
import { colors, fonts } from '@/lib/theme';

/**
 * Wraps every admin screen. Verifies a stored token on mount and shows the sign-in
 * form when there isn't a valid one, so protected views never flash their contents.
 */
export function AdminGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<'checking' | 'signed-out' | 'signed-in'>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      setState('signed-out');
      return;
    }
    clientFetch('/auth/me', { auth: true })
      .then(() => setState('signed-in'))
      .catch(() => {
        clearToken();
        setState('signed-out');
      });
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const result = await clientFetch<{ accessToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(result.accessToken);
      setState('signed-in');
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause.message : 'Could not sign in. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (state === 'checking') {
    return (
      <p role="status" style={{ color: colors.muted, fontSize: '15.5px' }}>
        Checking your session…
      </p>
    );
  }

  if (state === 'signed-out') {
    return (
      <form
        onSubmit={handleSubmit}
        style={{
          background: colors.surface,
          border: `1px solid ${colors.line}`,
          borderRadius: 16,
          padding: 'clamp(22px,3vw,32px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          maxWidth: 420,
        }}
      >
        <h2 style={{ font: `700 20px/1.25 ${fonts.display}`, margin: 0 }}>Sign in</h2>
        <p style={{ margin: 0, fontSize: '15.5px', color: colors.muted }}>
          Staff access only. Patient information is visible once you sign in.
        </p>

        {error && (
          <div
            role="alert"
            style={{
              background: colors.dangerTint,
              border: `1px solid ${colors.dangerLine}`,
              borderRadius: 10,
              padding: '12px 14px',
              color: colors.dangerDeep,
              fontSize: 15,
            }}
          >
            {error}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <label htmlFor="admin-email" style={{ font: `600 15.5px/1.3 ${fonts.display}` }}>
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            className="bg-input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <label htmlFor="admin-password" style={{ font: `600 15.5px/1.3 ${fonts.display}` }}>
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            className="bg-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            style={inputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-hover-primary"
          style={{
            font: `600 16px/1 ${fonts.display}`,
            color: colors.surface,
            background: colors.blue,
            border: `1px solid ${colors.blue}`,
            padding: '16px 24px',
            borderRadius: 10,
            cursor: submitting ? 'progress' : 'pointer',
            minHeight: 52,
            opacity: submitting ? 0.75 : 1,
          }}
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => {
            clearToken();
            setState('signed-out');
          }}
          className="bg-hover-border"
          style={{
            font: `600 14.5px/1 ${fonts.display}`,
            color: colors.ink,
            background: colors.surface,
            border: `1px solid ${colors.fieldStrong}`,
            padding: '10px 16px',
            borderRadius: 8,
            cursor: 'pointer',
            minHeight: 40,
          }}
        >
          Sign out
        </button>
      </div>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  minHeight: 50,
  padding: '13px 15px',
  borderRadius: 10,
  border: `1px solid ${colors.field}`,
  background: colors.surfaceSoft,
  fontSize: 16,
  color: colors.ink,
};
