import Link from 'next/link';
import { colors, fonts, shell } from '@/lib/theme';

export const metadata = {
  title: 'Admin — Bluegrass Family Pharmacy',
  robots: { index: false, follow: false },
};

const TABS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/requests', label: 'Refill requests' },
  { href: '/admin/content', label: 'Content' },
  { href: '/admin/settings', label: 'Pharmacy details' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: colors.page, minHeight: '60vh' }}>
      <div
        style={{
          borderBottom: `1px solid ${colors.line}`,
          background: colors.surface,
        }}
      >
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `24px ${shell.padX} 0`,
          }}
        >
          <h1
            style={{
              font: `700 clamp(1.6rem,2.6vw,2.1rem)/1.2 ${fonts.display}`,
              margin: '0 0 4px',
              letterSpacing: '-.02em',
            }}
          >
            Pharmacy admin
          </h1>
          <p style={{ margin: '0 0 20px', color: colors.muted, fontSize: '15.5px' }}>
            Manage refill requests and everything the public site displays.
          </p>
          <nav
            aria-label="Admin sections"
            style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}
          >
            {TABS.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className="bg-hover-nav"
                style={{
                  textDecoration: 'none',
                  padding: '12px 16px',
                  borderRadius: '8px 8px 0 0',
                  fontFamily: fonts.display,
                  fontSize: '15.5px',
                  fontWeight: 500,
                  color: colors.body,
                }}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div
        style={{
          maxWidth: shell.maxWidth,
          margin: '0 auto',
          padding: `clamp(24px,3vw,40px) ${shell.padX} clamp(48px,6vw,72px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
