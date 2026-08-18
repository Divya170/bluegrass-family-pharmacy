import Link from 'next/link';
import { colors, fonts, shell } from '@/lib/theme';
import type { NavItem, OpeningHour, SiteSettings } from '@/lib/types';

export function Footer({
  nav,
  hours,
  settings,
}: {
  nav: NavItem[];
  hours: OpeningHour[];
  settings: SiteSettings;
}) {
  const columnStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  };

  const headingStyle: React.CSSProperties = {
    font: `600 11.5px/1 ${fonts.body}`,
    letterSpacing: '.11em',
    textTransform: 'uppercase',
    color: colors.footerLabel,
    margin: '0 0 4px',
  };

  const linkStyle: React.CSSProperties = {
    textDecoration: 'none',
    color: colors.footerLink,
    fontSize: '15.5px',
  };

  return (
    <footer style={{ background: colors.ink, color: colors.onDark }}>
      <div
        style={{
          maxWidth: shell.maxWidth,
          margin: '0 auto',
          padding: `clamp(44px,5.5vw,72px) ${shell.padX} 32px`,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))',
          gap: 'clamp(28px,4vw,48px)',
        }}
      >
        <div style={{ ...columnStyle, gap: 14 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <span
              aria-hidden="true"
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: '#1F3B57',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  width: 13,
                  height: 13,
                  borderRadius: '50%',
                  border: `3px solid ${colors.mint}`,
                  borderTopColor: colors.sky,
                }}
              />
            </span>
            <span style={{ font: `700 16px/1.2 ${fonts.display}`, color: colors.surface }}>
              {settings.pharmacyName}
            </span>
          </span>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>{settings.footerTagline}</p>
          <Link
            href="/refill"
            className="bg-hover-white"
            style={{
              alignSelf: 'flex-start',
              textDecoration: 'none',
              font: `600 15.5px/1 ${fonts.display}`,
              color: colors.ink,
              background: colors.surface,
              padding: '15px 20px',
              borderRadius: 10,
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 50,
            }}
          >
            Request a Refill
          </Link>
        </div>

        <div style={columnStyle}>
          <h2 style={headingStyle}>Pages</h2>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="bg-hover-footer-link" style={linkStyle}>
              {item.label}
            </Link>
          ))}
        </div>

        <div style={columnStyle}>
          <h2 style={headingStyle}>Reach us</h2>
          <a
            href={settings.callHref}
            className="bg-hover-footer-link"
            style={{ ...linkStyle, fontVariantNumeric: 'tabular-nums' }}
          >
            {settings.phoneLine}
          </a>
          <a
            href={settings.emailHref}
            className="bg-hover-footer-link"
            style={{ ...linkStyle, wordBreak: 'break-word' }}
          >
            {settings.emailLine}
          </a>
          <span style={{ fontSize: '15.5px', lineHeight: 1.6 }}>{settings.addressDisplay}</span>
          <a
            href={settings.directionsHref}
            target="_blank"
            rel="noopener"
            className="bg-hover-footer-link"
            style={linkStyle}
          >
            Get directions
          </a>
        </div>

        <div style={columnStyle}>
          <h2 style={headingStyle}>Hours</h2>
          {hours.length === 0 ? (
            <span style={{ fontSize: '15.5px', color: colors.onDarkFaint }}>
              Opening hours to confirm
            </span>
          ) : (
            hours.map((row) => (
              <span
                key={row.id}
                style={{
                  fontSize: '15.5px',
                  display: 'flex',
                  gap: 10,
                  justifyContent: 'space-between',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <span>{row.days}</span>
                <span style={{ color: colors.onDarkFaint }}>{row.time}</span>
              </span>
            ))
          )}
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${colors.onDarkLineSoft}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `20px ${shell.padX} clamp(24px,4vw,32px)`,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px 24px',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '14.5px',
          }}
        >
          <span>{settings.copyrightLine}</span>
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 22px' }}>
            {['Privacy notice', 'Terms', 'Accessibility'].map((label) => (
              <Link
                key={label}
                href="/contact"
                className="bg-hover-footer-link"
                style={{ textDecoration: 'none', color: colors.onDarkFaint }}
              >
                {label}
              </Link>
            ))}
          </span>
        </div>
      </div>

      <div aria-hidden="true" className="bg-sticky-spacer" style={{ height: 82 }} />
    </footer>
  );
}
