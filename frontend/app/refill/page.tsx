import { api } from '@/lib/api';
import { colors, eyebrowStyle, fonts, shell } from '@/lib/theme';
import type { ContactMethod } from '@/lib/types';
import { RefillForm } from '@/components/RefillForm';
import { PendingChip } from '@/components/PhotoSlot';
import { ErrorState } from '@/components/States';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Request a refill — Bluegrass Family Pharmacy',
  description:
    'Send a prescription refill request. We review it during pharmacy hours and call you back to confirm timing.',
};

export default async function RefillPage() {
  const settings = await api.settings();
  let contactMethods: ContactMethod[] = [];
  let methodsFailed = false;

  try {
    contactMethods = await api.contactMethods();
  } catch {
    methodsFailed = true;
  }

  return (
    <>
      <section style={{ background: colors.surface, borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(40px,5vw,72px) ${shell.padX}`,
          }}
        >
          <span style={{ ...eyebrowStyle, color: colors.green }}>Refills</span>
          <h1
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 'clamp(2.1rem,4.2vw,3.1rem)',
              lineHeight: 1.08,
              letterSpacing: '-.025em',
              margin: '16px 0 0',
              maxWidth: '24ch',
            }}
          >
            Request a prescription refill
          </h1>
          <p
            style={{
              margin: '20px 0 0',
              color: colors.body,
              maxWidth: '58ch',
              fontSize: '1.05rem',
            }}
          >
            Tell us what you need and how to reach you. We&apos;ll review the request during
            pharmacy hours and call you back to confirm.
          </p>
        </div>
      </section>

      <section>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(32px,4vw,64px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))',
            gap: 'clamp(24px,3vw,44px)',
            alignItems: 'start',
          }}
        >
          <div>
            {settings.hasPortal ? (
              <div
                style={{
                  background: colors.blueTint,
                  border: `1px solid ${colors.blueTintLine}`,
                  borderRadius: 16,
                  padding: 22,
                  marginBottom: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: 0 }}>
                  Already have a pharmacy account?
                </h2>
                <p style={{ margin: 0, fontSize: '15.5px', color: '#3F5468' }}>
                  Sign in to the pharmacy&apos;s secure prescription system to see your medication
                  list and request refills directly.
                </p>
                <a
                  href={settings.portalUrl}
                  target="_blank"
                  rel="noopener"
                  className="bg-hover-primary"
                  style={{
                    alignSelf: 'flex-start',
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
                  Open the secure refill portal
                </a>
              </div>
            ) : (
              <div
                style={{
                  background: colors.page,
                  border: `1px dashed ${colors.dashed}`,
                  borderRadius: 16,
                  padding: 22,
                  marginBottom: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: 0 }}>
                  Secure portal link
                </h2>
                <p style={{ margin: 0, fontSize: '15.5px', color: colors.body }}>
                  Account holders will sign in to the pharmacy&apos;s secure prescription system
                  here. Add the portal URL and this panel becomes a live button.
                </p>
                <PendingChip>To confirm — portal URL</PendingChip>
              </div>
            )}

            {methodsFailed ? (
              <ErrorState description="The refill form could not be loaded. Please call the pharmacy and we will take your request over the phone." />
            ) : (
              <RefillForm settings={settings} contactMethods={contactMethods} />
            )}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                background: colors.surface,
                border: `1px solid ${colors.line}`,
                borderRadius: 16,
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: 0 }}>
                What happens next
              </h2>
              <ol
                style={{
                  margin: 0,
                  padding: 0,
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {[
                  'We receive your request and check it against your record.',
                  'If a refill needs prescriber approval, we contact their office.',
                  'We reach out your preferred way to confirm when it\u2019s ready.',
                ].map((text, index) => (
                  <li key={index} style={{ display: 'flex', gap: 13, alignItems: 'flex-start' }}>
                    <span
                      aria-hidden="true"
                      style={{
                        flexShrink: 0,
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: colors.blueTint,
                        border: `1px solid ${colors.blueTintLine}`,
                        color: colors.blue,
                        font: `600 14px/1 ${fonts.display}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {index + 1}
                    </span>
                    <span style={{ fontSize: '15.5px', color: colors.body }}>{text}</span>
                  </li>
                ))}
              </ol>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  paddingTop: 14,
                  borderTop: `1px solid ${colors.lineSoft}`,
                }}
              >
                <span style={{ fontSize: 15, color: colors.muted }}>Typical turnaround time</span>
                <PendingChip>To confirm</PendingChip>
              </div>
            </div>

            <div
              style={{
                background: colors.page,
                border: `1px solid ${colors.line}`,
                borderRadius: 16,
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: 0 }}>
                Urgent or out of medication?
              </h2>
              <p style={{ margin: 0, fontSize: '15.5px', color: colors.body }}>
                Call us instead of using the form so we can help right away. For a medical
                emergency, call 911.
              </p>
              <a
                href={settings.callHref}
                className="bg-hover-border"
                style={{
                  alignSelf: 'flex-start',
                  textDecoration: 'none',
                  font: `600 16px/1 ${fonts.display}`,
                  color: colors.ink,
                  background: colors.surface,
                  border: `1px solid ${colors.fieldStrong}`,
                  padding: '15px 20px',
                  borderRadius: 10,
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 50,
                }}
              >
                {settings.callLabel}
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
