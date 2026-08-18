import Link from 'next/link';
import { api } from '@/lib/api';
import { colors, eyebrowStyle, fonts, legendStyle, shell } from '@/lib/theme';
import { PhotoSlot } from '@/components/PhotoSlot';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact — Bluegrass Family Pharmacy',
  description: 'Phone, email, address, and opening hours for our Louisville, Kentucky pharmacy.',
};

export default async function ContactPage() {
  const [settings, hours] = await Promise.all([api.settings(), api.hours().catch(() => [])]);

  return (
    <>
      <section style={{ background: colors.surface, borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(44px,5.5vw,80px) ${shell.padX}`,
          }}
        >
          <span style={{ ...eyebrowStyle, color: colors.green }}>Contact</span>
          <h1
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 'clamp(2.1rem,4.2vw,3.2rem)',
              lineHeight: 1.08,
              letterSpacing: '-.025em',
              margin: '16px 0 0',
              maxWidth: '20ch',
            }}
          >
            Come see us, or just call
          </h1>
          <p style={{ margin: '20px 0 0', color: colors.body, maxWidth: '52ch', fontSize: '1.05rem' }}>
            We&apos;re happy to answer questions about a medication, a refill, or transferring your
            prescriptions.
          </p>
        </div>
      </section>

      <section style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(36px,4.5vw,64px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))',
            gap: 'clamp(24px,3vw,44px)',
            alignItems: 'start',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                background: colors.surface,
                border: `1px solid ${colors.line}`,
                borderRadius: 16,
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <span style={legendStyle}>Phone</span>
                <a
                  href={settings.callHref}
                  style={{
                    font: `700 clamp(1.35rem,2.4vw,1.75rem)/1.2 ${fonts.display}`,
                    textDecoration: 'none',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {settings.phoneLine}
                </a>
                <span style={{ fontSize: 15, color: colors.muted }}>Tap to call on mobile.</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                  paddingTop: 18,
                  borderTop: `1px solid ${colors.lineSoft}`,
                }}
              >
                <span style={legendStyle}>Email</span>
                <a
                  href={settings.emailHref}
                  style={{
                    font: `600 18px/1.4 ${fonts.display}`,
                    textDecoration: 'none',
                    wordBreak: 'break-word',
                  }}
                >
                  {settings.emailLine}
                </a>
                <span style={{ fontSize: 15, color: colors.muted }}>
                  Please don&apos;t include private health details in email.
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                  paddingTop: 18,
                  borderTop: `1px solid ${colors.lineSoft}`,
                }}
              >
                <span style={legendStyle}>Address</span>
                <span style={{ font: `600 18px/1.5 ${fonts.display}` }}>
                  {settings.addressDisplay}
                </span>
                <a
                  href={settings.directionsHref}
                  target="_blank"
                  rel="noopener"
                  className="bg-hover-primary"
                  style={{
                    alignSelf: 'flex-start',
                    marginTop: 8,
                    textDecoration: 'none',
                    font: `600 16px/1 ${fonts.display}`,
                    color: colors.surface,
                    background: colors.blue,
                    border: `1px solid ${colors.blue}`,
                    padding: '15px 22px',
                    borderRadius: 10,
                    display: 'inline-flex',
                    alignItems: 'center',
                    minHeight: 50,
                  }}
                >
                  Get Directions
                </a>
              </div>
            </div>

            <div
              style={{
                background: colors.surface,
                border: `1px solid ${colors.line}`,
                borderRadius: 16,
                padding: 26,
              }}
            >
              <h2 style={{ font: `600 19px/1.3 ${fonts.display}`, margin: '0 0 16px' }}>
                Opening hours
              </h2>
              {hours.length === 0 ? (
                <p style={{ margin: 0, color: colors.muted, fontSize: '15.5px' }}>
                  Opening hours have not been confirmed yet. Please call before visiting.
                </p>
              ) : (
                <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {hours.map((row) => (
                    <div
                      key={row.id}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px 16px',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '14px 0',
                        borderTop: `1px solid ${colors.lineSoft}`,
                      }}
                    >
                      <dt style={{ font: `600 16px/1.4 ${fonts.display}` }}>{row.days}</dt>
                      <dd
                        style={{
                          margin: 0,
                          color: colors.body,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {row.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {settings.holidayNote && (
                <p style={{ margin: '16px 0 0', fontSize: 15, color: colors.muted }}>
                  {settings.holidayNote}
                </p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                aspectRatio: '4 / 3',
                borderRadius: 18,
                overflow: 'hidden',
                border: `1px solid ${colors.line}`,
                minHeight: 260,
              }}
            >
              <PhotoSlot label="Map embed — Google Maps at confirmed address" />
            </div>

            <div
              style={{
                background: colors.ink,
                borderRadius: 16,
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <h2 style={{ font: `600 19px/1.3 ${fonts.display}`, margin: 0, color: colors.surface }}>
                Need a refill instead?
              </h2>
              <p style={{ margin: 0, fontSize: '15.5px', color: colors.onDark }}>
                Skip the call — send the prescription details and we&apos;ll get back to you.
              </p>
              <Link
                href="/refill"
                className="bg-hover-white"
                style={{
                  alignSelf: 'flex-start',
                  textDecoration: 'none',
                  font: `600 16px/1 ${fonts.display}`,
                  color: colors.ink,
                  background: colors.surface,
                  padding: '16px 22px',
                  borderRadius: 10,
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 52,
                }}
              >
                Request a Refill
              </Link>
            </div>

            <div
              style={{
                background: colors.page,
                border: `1px solid ${colors.line}`,
                borderRadius: 16,
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: 0 }}>Accessibility</h2>
              <p style={{ margin: 0, fontSize: '15.5px', color: colors.body }}>
                Tell us if you need large-print labels, help reading a label, or another
                accommodation — we&apos;ll sort it out. If anything on this site is hard to use, let
                us know and we&apos;ll fix it.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
