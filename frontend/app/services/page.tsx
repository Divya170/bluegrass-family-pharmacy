import Link from 'next/link';
import { api } from '@/lib/api';
import { colors, eyebrowStyle, fonts, shell } from '@/lib/theme';
import type { Service } from '@/lib/types';
import { ServiceCard } from '@/components/ServiceCard';
import { EmptyState, ErrorState } from '@/components/States';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Services — Bluegrass Family Pharmacy',
  description:
    'Prescription filling and transfers, refills, medication consultations, local delivery, med sync, and insurance help.',
};

export default async function ServicesPage() {
  let services: Service[] = [];
  let loadFailed = false;

  try {
    services = await api.services();
  } catch {
    loadFailed = true;
  }

  const settings = await api.settings().catch(() => null);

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
          <span style={{ ...eyebrowStyle, color: colors.green }}>Services</span>
          <h1
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 'clamp(2.1rem,4.2vw,3.3rem)',
              lineHeight: 1.08,
              letterSpacing: '-.025em',
              margin: '16px 0 0',
              maxWidth: '22ch',
            }}
          >
            What we can help you with
          </h1>
          <p
            style={{
              margin: '20px 0 0',
              color: colors.body,
              maxWidth: '56ch',
              fontSize: '1.05rem',
            }}
          >
            Every service below has been confirmed by the pharmacy. Where a detail depends on your
            medication or insurance, we&apos;ve said so rather than guessed.
          </p>
        </div>
      </section>

      <section style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(40px,5vw,72px) ${shell.padX}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {loadFailed && (
            <ErrorState description="The service list could not be loaded. Refresh the page, or call the pharmacy and we will talk you through what we offer." />
          )}

          {!loadFailed && services.length === 0 && (
            <EmptyState
              title="No services published yet"
              description="The pharmacy is still confirming its service list. Call us and we will tell you exactly what we can help with today."
            />
          )}

          {services.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} />
          ))}

          <div
            style={{
              background: colors.ink,
              borderRadius: 18,
              padding: 'clamp(26px,3.5vw,44px)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
              gap: 26,
              alignItems: 'center',
            }}
          >
            <div>
              <h2
                style={{
                  font: `700 clamp(1.5rem,2.4vw,2rem)/1.2 ${fonts.display}`,
                  margin: '0 0 12px',
                  color: colors.surface,
                  letterSpacing: '-.018em',
                }}
              >
                Have a question about a service?
              </h2>
              <p style={{ margin: 0, color: colors.onDark }}>
                Not sure whether something is right for you or your family member? Ask us —
                we&apos;d rather answer than have you guess.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Link
                href="/contact"
                className="bg-hover-white"
                style={{
                  textDecoration: 'none',
                  font: `600 16px/1 ${fonts.display}`,
                  color: colors.ink,
                  background: colors.surface,
                  padding: '17px 24px',
                  borderRadius: 11,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 54,
                }}
              >
                Contact Our Pharmacy
              </Link>
              <a
                href={settings?.callHref ?? '/contact'}
                className="bg-hover-mint"
                style={{
                  textDecoration: 'none',
                  font: `600 16px/1 ${fonts.display}`,
                  color: colors.surface,
                  border: `1px solid ${colors.onDarkBorder}`,
                  padding: '17px 24px',
                  borderRadius: 11,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 54,
                }}
              >
                {settings?.callLabel ?? 'Call the pharmacy'}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
