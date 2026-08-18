import Link from 'next/link';
import { colors, fonts, shell } from '@/lib/theme';

export default function NotFound() {
  return (
    <section style={{ borderBottom: `1px solid ${colors.line}` }}>
      <div
        style={{
          maxWidth: shell.maxWidth,
          margin: '0 auto',
          padding: `clamp(56px,7vw,104px) ${shell.padX}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          alignItems: 'flex-start',
        }}
      >
        <h1
          style={{
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 'clamp(2rem,4vw,3rem)',
            lineHeight: 1.1,
            letterSpacing: '-.025em',
            margin: 0,
          }}
        >
          That page isn&apos;t here
        </h1>
        <p style={{ margin: 0, color: colors.body, maxWidth: '52ch', fontSize: '1.05rem' }}>
          The link may be out of date. Head back to the home page, or request a refill directly.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link
            href="/"
            className="bg-hover-primary"
            style={{
              textDecoration: 'none',
              font: `600 17px/1 ${fonts.display}`,
              color: colors.surface,
              background: colors.blue,
              border: `1px solid ${colors.blue}`,
              padding: '18px 28px',
              borderRadius: 11,
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 56,
            }}
          >
            Back to home
          </Link>
          <Link
            href="/refill"
            className="bg-hover-border"
            style={{
              textDecoration: 'none',
              font: `600 17px/1 ${fonts.display}`,
              color: colors.ink,
              background: colors.surface,
              border: `1px solid ${colors.fieldStrong}`,
              padding: '18px 26px',
              borderRadius: 11,
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 56,
            }}
          >
            Request a Refill
          </Link>
        </div>
      </div>
    </section>
  );
}
