import Link from 'next/link';
import { api } from '@/lib/api';
import { colors, eyebrowStyle, fonts, shell } from '@/lib/theme';
import type { Resource, Service } from '@/lib/types';
import { PhotoSlot, PendingChip } from '@/components/PhotoSlot';
import { Reveal } from '@/components/Reveal';
import { EmptyState } from '@/components/States';

export const dynamic = 'force-dynamic';

const container: React.CSSProperties = {
  maxWidth: shell.maxWidth,
  margin: '0 auto',
};

export default async function HomePage() {
  const [settings, hours, services, featured] = await Promise.all([
    api.settings(),
    api.hours(),
    api.services().catch((): Service[] => []),
    api.resources({ featured: 'true' }).catch((): Resource[] => []),
  ]);

  // The hero highlights the core service; the grid shows everything after it.
  const coreService = services.find((service) => service.isCore) ?? services[0];
  const secondaryServices = services.filter((service) => service.id !== coreService?.id);

  const homeResources = [
    ...featured.slice(0, 2).map((resource) => ({
      key: `resource-${resource.id}`,
      category: resource.category,
      title: resource.title,
      blurb: resource.blurb,
      meta: `${resource.source} ↗`,
      href: resource.href,
      external: true,
    })),
    {
      key: 'faq',
      category: 'Pharmacy FAQs',
      title: 'Refills, insurance & pickup',
      blurb: 'The questions patients ask us most, answered without the runaround.',
      meta: 'On this site',
      href: '/faq',
      external: false,
    },
  ];

  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="bg-hero-h"
        style={{
          borderBottom: `1px solid ${colors.line}`,
          background: `linear-gradient(180deg,${colors.surface} 0%,${colors.page} 100%)`,
        }}
      >
        <div
          style={{
            ...container,
            padding: `clamp(40px,6vw,80px) ${shell.padX} clamp(48px,6vw,88px)`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(330px,1fr))',
            gap: 'clamp(32px,5vw,64px)',
            alignItems: 'center',
          }}
        >
          <Reveal>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 9,
                ...eyebrowStyle,
                color: colors.green,
                background: colors.greenTint,
                borderRadius: 999,
                padding: '9px 14px',
              }}
            >
              <span
                aria-hidden="true"
                style={{ width: 7, height: 7, borderRadius: '50%', background: colors.green }}
              />
              Independent neighborhood pharmacy
            </span>
            <h1
              id="bg-hero-h"
              style={{
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 'clamp(2.4rem,5.1vw,4.05rem)',
                lineHeight: 1.04,
                letterSpacing: '-.028em',
                margin: '22px 0 0',
                color: colors.ink,
              }}
            >
              Personal pharmacy care
              <br />
              for your family.
            </h1>
            <p
              style={{
                margin: '22px 0 0',
                fontSize: 'clamp(1.05rem,1.5vw,1.2rem)',
                lineHeight: 1.6,
                color: colors.body,
                maxWidth: '36ch',
              }}
            >
              {settings.pharmacyName} is a community pharmacy in {settings.locationLabel}. Send a
              refill request, ask a pharmacist a question, or stop by the counter — you&apos;ll talk
              to someone who knows you.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32 }}>
              <Link
                href="/refill"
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
                  boxShadow:
                    '0 1px 2px rgba(20,38,60,.12),0 10px 24px -14px rgba(31,93,140,.5)',
                }}
              >
                Request a Refill
              </Link>
              <Link
                href="/contact"
                className="bg-hover-card"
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
                Contact Our Pharmacy
              </Link>
            </div>
            <p
              style={{
                margin: '24px 0 0',
                fontSize: 15,
                color: colors.muted,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                alignItems: 'center',
              }}
            >
              Prefer to talk?{' '}
              <a href={settings.callHref} style={{ fontWeight: 600 }}>
                {settings.callLabel}
              </a>
              {!settings.phoneKnown && <PendingChip>To confirm</PendingChip>}
            </p>
          </Reveal>

          <Reveal
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gridTemplateRows: 'auto auto',
              gap: 14,
            }}
          >
            <div
              style={{
                gridColumn: '1 / -1',
                aspectRatio: '16 / 10',
                borderRadius: 18,
                overflow: 'hidden',
                border: `1px solid ${colors.line}`,
                boxShadow: '0 24px 50px -32px rgba(20,38,60,.35)',
              }}
            >
              <PhotoSlot label="Pharmacist talking with a patient at the counter" />
            </div>
            <div
              style={{
                aspectRatio: '4 / 3',
                borderRadius: 14,
                overflow: 'hidden',
                border: `1px solid ${colors.line}`,
              }}
            >
              <PhotoSlot label="Storefront on the street" />
            </div>
            <div
              style={{
                aspectRatio: '4 / 3',
                borderRadius: 14,
                overflow: 'hidden',
                border: `1px solid ${colors.line}`,
              }}
            >
              <PhotoSlot label="Warm pharmacy interior" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Patient shortcuts */}
      <section
        aria-labelledby="bg-quick-h"
        style={{ background: colors.surface, borderBottom: `1px solid ${colors.line}` }}
      >
        <div style={{ ...container, padding: `clamp(36px,4.5vw,56px) ${shell.padX}` }}>
          <h2
            id="bg-quick-h"
            style={{ ...eyebrowStyle, color: colors.muted, margin: '0 0 20px' }}
          >
            Patient shortcuts
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(216px,1fr))',
              gap: 14,
            }}
          >
            <Reveal delayIndex={0}>
              <Link
                href="/refill"
                className="bg-hover-dark"
                style={{
                  textDecoration: 'none',
                  color: colors.ink,
                  background: colors.ink,
                  border: `1px solid ${colors.ink}`,
                  borderRadius: 14,
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  minHeight: 132,
                  height: '100%',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 11,
                    border: '1px solid #3E5872',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span
                    style={{ width: 12, height: 12, background: colors.mint, borderRadius: 3 }}
                  />
                </span>
                <span
                  style={{
                    font: `600 18px/1.3 ${fonts.display}`,
                    color: colors.surface,
                    marginTop: 'auto',
                  }}
                >
                  Request a refill
                </span>
                <span style={{ fontSize: '14.5px', color: colors.onDarkSoft, lineHeight: 1.5 }}>
                  Send the details, we call you back
                </span>
              </Link>
            </Reveal>

            <Reveal delayIndex={1}>
              <a
                href={settings.callHref}
                className="bg-hover-card"
                style={{
                  textDecoration: 'none',
                  color: colors.ink,
                  background: colors.page,
                  border: `1px solid ${colors.line}`,
                  borderRadius: 14,
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  minHeight: 132,
                  height: '100%',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 11,
                    border: `1px solid ${colors.fieldStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: colors.surface,
                  }}
                >
                  <span
                    style={{ width: 12, height: 12, background: colors.blue, borderRadius: '50%' }}
                  />
                </span>
                <span style={{ font: `600 18px/1.3 ${fonts.display}`, marginTop: 'auto' }}>
                  Call the pharmacy
                </span>
                <span style={{ fontSize: '14.5px', color: colors.muted, lineHeight: 1.5 }}>
                  {settings.callSub}
                </span>
              </a>
            </Reveal>

            <Reveal delayIndex={2}>
              <Link
                href="/contact"
                className="bg-hover-card"
                style={{
                  textDecoration: 'none',
                  color: colors.ink,
                  background: colors.page,
                  border: `1px solid ${colors.line}`,
                  borderRadius: 14,
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  minHeight: 132,
                  height: '100%',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 11,
                    border: `1px solid ${colors.fieldStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: colors.surface,
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      background: colors.green,
                      transform: 'rotate(45deg)',
                    }}
                  />
                </span>
                <span style={{ font: `600 18px/1.3 ${fonts.display}`, marginTop: 'auto' }}>
                  View hours
                </span>
                <span style={{ fontSize: '14.5px', color: colors.muted, lineHeight: 1.5 }}>
                  Opening times and holidays
                </span>
              </Link>
            </Reveal>

            <Reveal delayIndex={3}>
              <a
                href={settings.directionsHref}
                target="_blank"
                rel="noopener"
                className="bg-hover-card"
                style={{
                  textDecoration: 'none',
                  color: colors.ink,
                  background: colors.page,
                  border: `1px solid ${colors.line}`,
                  borderRadius: 14,
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  minHeight: 132,
                  height: '100%',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 11,
                    border: `1px solid ${colors.fieldStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: colors.surface,
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50% 50% 50% 0',
                      background: colors.blue,
                      transform: 'rotate(-45deg)',
                    }}
                  />
                </span>
                <span style={{ font: `600 18px/1.3 ${fonts.display}`, marginTop: 'auto' }}>
                  Get directions
                </span>
                <span style={{ fontSize: '14.5px', color: colors.muted, lineHeight: 1.5 }}>
                  Opens in Google Maps
                </span>
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Services overview */}
      <section aria-labelledby="bg-svc-h" style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div style={{ ...container, padding: `clamp(56px,7vw,104px) ${shell.padX}` }}>
          <Reveal
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
              gap: 24,
              alignItems: 'end',
              marginBottom: 44,
            }}
          >
            <div>
              <span style={{ ...eyebrowStyle, color: colors.green }}>What we do</span>
              <h2
                id="bg-svc-h"
                style={{
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  fontSize: 'clamp(1.95rem,3.4vw,2.8rem)',
                  lineHeight: 1.1,
                  letterSpacing: '-.022em',
                  margin: '14px 0 0',
                }}
              >
                Pharmacy services,
                <br />
                explained plainly.
              </h2>
            </div>
            <p style={{ margin: 0, color: colors.body, maxWidth: '44ch', fontSize: '1.05rem' }}>
              These are the services the pharmacy has confirmed. Anything not listed here
              isn&apos;t offered yet — ask us and we&apos;ll tell you straight.
            </p>
          </Reveal>

          {services.length === 0 ? (
            <EmptyState
              title="Services are being confirmed"
              description="The pharmacy has not published its service list yet. Call us and we will tell you what we can help with today."
            />
          ) : (
            <>
              {coreService && (
                <Reveal
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))',
                    gap: 20,
                    marginBottom: 20,
                  }}
                >
                  <div
                    style={{
                      background: colors.surface,
                      border: `1px solid ${colors.line}`,
                      borderRadius: 18,
                      padding: 'clamp(24px,3vw,38px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 16,
                    }}
                  >
                    <span style={{ ...eyebrowStyle, color: colors.blue }}>Core service</span>
                    <h3
                      style={{
                        font: `700 clamp(1.5rem,2.4vw,2rem)/1.2 ${fonts.display}`,
                        margin: 0,
                        letterSpacing: '-.018em',
                      }}
                    >
                      {coreService.name}
                    </h3>
                    <p style={{ margin: 0, color: colors.body }}>{coreService.body}</p>
                    <Link
                      href="/services"
                      style={{
                        font: `600 16px/1 ${fonts.display}`,
                        marginTop: 'auto',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        minHeight: 44,
                      }}
                    >
                      Explore services <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                  <div
                    style={{
                      borderRadius: 18,
                      overflow: 'hidden',
                      border: `1px solid ${colors.line}`,
                      minHeight: 280,
                    }}
                  >
                    <PhotoSlot label={coreService.photoLabel || coreService.name} />
                  </div>
                </Reveal>
              )}

              <Reveal
                as="ul"
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit,minmax(258px,1fr))',
                  gap: 2,
                  background: colors.line,
                  border: `1px solid ${colors.line}`,
                  borderRadius: 16,
                  overflow: 'hidden',
                }}
              >
                {secondaryServices.map((service) => (
                  <li
                    key={service.id}
                    style={{
                      background: colors.page,
                      padding: '26px 24px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 11,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 9,
                        background: colors.surface,
                        border: '1px solid #DFE5EA',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          background: service.markColor,
                          borderRadius: service.markRadius,
                          transform: `rotate(${service.markRotate})`,
                        }}
                      />
                    </span>
                    <h3 style={{ font: `600 17.5px/1.3 ${fonts.display}`, margin: 0 }}>
                      {service.name}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '15.5px',
                        color: colors.body,
                        lineHeight: 1.55,
                      }}
                    >
                      {service.shortDescription}
                    </p>
                  </li>
                ))}
              </Reveal>
            </>
          )}
        </div>
      </section>

      {/* Why Bluegrass */}
      <section aria-labelledby="bg-why-h" style={{ background: colors.ink, color: colors.onDarkHeading }}>
        <div
          style={{
            ...container,
            padding: `clamp(56px,7vw,104px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))',
            gap: 'clamp(32px,5vw,64px)',
            alignItems: 'center',
          }}
        >
          <Reveal
            style={{
              borderRadius: 20,
              overflow: 'hidden',
              border: `1px solid ${colors.onDarkLine}`,
              minHeight: 340,
              order: 2,
            }}
          >
            <PhotoSlot label="Pharmacist and patient, unposed" />
          </Reveal>
          <Reveal style={{ order: 1 }}>
            <span style={{ ...eyebrowStyle, color: colors.mint }}>Why Bluegrass</span>
            <h2
              id="bg-why-h"
              style={{
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 'clamp(1.95rem,3.4vw,2.8rem)',
                lineHeight: 1.12,
                letterSpacing: '-.022em',
                margin: '14px 0 20px',
                color: colors.surface,
              }}
            >
              A pharmacy that treats you like a neighbor, not a number.
            </h2>
            <p
              style={{
                margin: '0 0 28px',
                color: colors.onDark,
                fontSize: '1.05rem',
                maxWidth: '48ch',
              }}
            >
              We&apos;re small on purpose. That means the person who fills your prescription is the
              person you can ask about it.
            </p>
            <dl
              style={{
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                background: colors.onDarkLine,
                borderRadius: 14,
                overflow: 'hidden',
                border: `1px solid ${colors.onDarkLine}`,
              }}
            >
              {[
                {
                  term: 'Personal attention',
                  detail: 'Questions get answered by a pharmacist, not a phone tree.',
                },
                {
                  term: 'Family-oriented care',
                  detail:
                    'One place to manage medications for everyone under your roof, including the people you care for.',
                },
                {
                  term: 'Clear communication',
                  detail:
                    'Plain language about what a medication does, how to take it, and what to watch for.',
                },
              ].map((item) => (
                <div
                  key={item.term}
                  style={{
                    background: colors.inkSoft,
                    padding: '20px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <dt style={{ font: `600 16.5px/1.3 ${fonts.display}`, color: colors.surface }}>
                    {item.term}
                  </dt>
                  <dd
                    style={{
                      margin: 0,
                      fontSize: '15.5px',
                      color: colors.onDarkSoft,
                      lineHeight: 1.55,
                    }}
                  >
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Our pharmacy */}
      <section
        aria-labelledby="bg-story-h"
        style={{ borderBottom: `1px solid ${colors.line}`, background: colors.surface }}
      >
        <div
          style={{
            ...container,
            padding: `clamp(56px,7vw,96px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
            gap: 'clamp(32px,5vw,56px)',
            alignItems: 'start',
          }}
        >
          <Reveal>
            <span style={{ ...eyebrowStyle, color: colors.green }}>Our pharmacy</span>
            <h2
              id="bg-story-h"
              style={{
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 'clamp(1.85rem,3.1vw,2.5rem)',
                lineHeight: 1.14,
                letterSpacing: '-.02em',
                margin: '14px 0 18px',
              }}
            >
              Local, independent, and here for the long run.
            </h2>
            <p style={{ margin: '0 0 18px', color: colors.body }}>
              {settings.pharmacyName} serves patients and families in {settings.locationLabel}. Our
              approach is simple: know our patients, take the time to explain, and make refills and
              questions easy to handle.
            </p>
            <div
              style={{
                borderLeft: `2px solid ${colors.line}`,
                padding: '4px 0 4px 18px',
                margin: '0 0 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <p style={{ margin: 0, fontSize: '15.5px', color: colors.muted }}>
                Founder story, opening year, and community involvement go here once confirmed with
                the pharmacy owner.
              </p>
              <PendingChip>To confirm</PendingChip>
            </div>
            <Link
              href="/about"
              style={{
                font: `600 16px/1 ${fonts.display}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 44,
              }}
            >
              Learn about our pharmacy <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
          <Reveal style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div
              style={{
                aspectRatio: '3 / 4',
                borderRadius: 16,
                overflow: 'hidden',
                border: `1px solid ${colors.line}`,
                gridRow: 'span 2',
              }}
            >
              <PhotoSlot label="Owner or lead pharmacist portrait" />
            </div>
            <div
              style={{
                aspectRatio: '1 / 1',
                borderRadius: 16,
                overflow: 'hidden',
                border: `1px solid ${colors.line}`,
              }}
            >
              <PhotoSlot label="Team at work" />
            </div>
            <div
              style={{
                aspectRatio: '1 / 1',
                borderRadius: 16,
                overflow: 'hidden',
                border: `1px solid ${colors.line}`,
              }}
            >
              <PhotoSlot label="Community moment in Louisville" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Refill CTA */}
      <section aria-labelledby="bg-refillcta-h" style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div style={{ ...container, padding: `clamp(48px,6vw,88px) ${shell.padX}` }}>
          <Reveal
            style={{
              background: colors.blueTint,
              border: `1px solid ${colors.blueTintLine}`,
              borderRadius: 20,
              padding: 'clamp(28px,4vw,56px)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
              gap: 32,
              alignItems: 'center',
            }}
          >
            <div>
              <h2
                id="bg-refillcta-h"
                style={{
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  fontSize: 'clamp(1.8rem,3vw,2.5rem)',
                  lineHeight: 1.14,
                  letterSpacing: '-.02em',
                  margin: '0 0 14px',
                }}
              >
                Need a prescription refill?
              </h2>
              <p style={{ margin: 0, color: '#3F5468', maxWidth: '46ch' }}>
                Send us the prescription name and how to reach you. A team member reviews the
                request and calls you back to confirm timing — no account needed.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
              <Link
                href="/refill"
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
                  width: '100%',
                  justifyContent: 'center',
                }}
              >
                Request a Refill
              </Link>
              <a
                href={settings.callHref}
                className="bg-hover-border"
                style={{
                  textDecoration: 'none',
                  font: `600 17px/1 ${fonts.display}`,
                  color: colors.ink,
                  background: colors.surface,
                  border: '1px solid #C4D3DF',
                  padding: '18px 26px',
                  borderRadius: 11,
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 56,
                  width: '100%',
                  justifyContent: 'center',
                }}
              >
                {settings.callLabel}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Health resources */}
      <section
        aria-labelledby="bg-res-h"
        style={{ borderBottom: `1px solid ${colors.line}`, background: colors.surface }}
      >
        <div style={{ ...container, padding: `clamp(56px,7vw,96px) ${shell.padX}` }}>
          <Reveal
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 20,
              alignItems: 'end',
              justifyContent: 'space-between',
              marginBottom: 36,
            }}
          >
            <div>
              <span style={{ ...eyebrowStyle, color: colors.green }}>Health resources</span>
              <h2
                id="bg-res-h"
                style={{
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  fontSize: 'clamp(1.85rem,3.1vw,2.5rem)',
                  lineHeight: 1.14,
                  letterSpacing: '-.02em',
                  margin: '14px 0 0',
                }}
              >
                Trustworthy places to start
              </h2>
            </div>
            <Link
              href="/resources"
              style={{
                font: `600 16px/1 ${fonts.display}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 44,
              }}
            >
              Explore health resources <span aria-hidden="true">→</span>
            </Link>
          </Reveal>

          <Reveal
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(262px,1fr))',
              gap: 16,
            }}
          >
            {homeResources.map((item) => {
              const style: React.CSSProperties = {
                textDecoration: 'none',
                color: colors.ink,
                background: colors.page,
                border: `1px solid ${colors.line}`,
                borderRadius: 16,
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                minHeight: 190,
              };
              const inner = (
                <>
                  <span style={{ ...eyebrowStyle, fontSize: '11.5px', color: colors.blue }}>
                    {item.category}
                  </span>
                  <h3
                    style={{
                      font: `600 19px/1.3 ${fonts.display}`,
                      margin: 0,
                      letterSpacing: '-.01em',
                    }}
                  >
                    {item.title}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '15.5px',
                      color: colors.body,
                      lineHeight: 1.55,
                    }}
                  >
                    {item.blurb}
                  </p>
                  <span style={{ marginTop: 'auto', fontSize: 14, color: colors.muted }}>
                    {item.meta}
                  </span>
                </>
              );

              return item.external ? (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener"
                  className="bg-hover-card"
                  style={style}
                >
                  {inner}
                </a>
              ) : (
                <Link key={item.key} href={item.href} className="bg-hover-card" style={style}>
                  {inner}
                </Link>
              );
            })}
          </Reveal>

          <p style={{ margin: '24px 0 0', fontSize: '14.5px', color: colors.muted, maxWidth: '70ch' }}>
            General health information is educational and is not a substitute for advice from your
            pharmacist, doctor, or other qualified health professional.
          </p>
        </div>
      </section>

      {/* Hours & location */}
      <section aria-labelledby="bg-hours-h" style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            ...container,
            padding: `clamp(56px,7vw,96px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
            gap: 'clamp(28px,4vw,48px)',
            alignItems: 'start',
          }}
        >
          <Reveal>
            <span style={{ ...eyebrowStyle, color: colors.green }}>Visit us</span>
            <h2
              id="bg-hours-h"
              style={{
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 'clamp(1.85rem,3.1vw,2.5rem)',
                lineHeight: 1.14,
                letterSpacing: '-.02em',
                margin: '14px 0 26px',
              }}
            >
              Hours &amp; location
            </h2>
            <dl style={{ margin: '0 0 26px', display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[
                { term: 'Address', value: settings.addressDisplay, numeric: false },
                { term: 'Phone', value: settings.phoneLine, numeric: true },
                { term: 'Email', value: settings.emailLine, numeric: false },
                {
                  term: 'Opening hours',
                  value: hours.length ? hours.map((row) => `${row.days}: ${row.time}`).join(' · ') : 'To confirm',
                  numeric: true,
                  last: true,
                },
              ].map((row) => (
                <div
                  key={row.term}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px 16px',
                    justifyContent: 'space-between',
                    padding: '15px 0',
                    borderTop: `1px solid ${colors.line}`,
                    ...(row.last ? { borderBottom: `1px solid ${colors.line}` } : {}),
                  }}
                >
                  <dt style={{ font: `600 16px/1.4 ${fonts.display}` }}>{row.term}</dt>
                  <dd
                    style={{
                      margin: 0,
                      color: colors.body,
                      textAlign: 'right',
                      ...(row.numeric ? { fontVariantNumeric: 'tabular-nums' } : {}),
                    }}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a
                href={settings.directionsHref}
                target="_blank"
                rel="noopener"
                className="bg-hover-primary"
                style={{
                  textDecoration: 'none',
                  font: `600 16px/1 ${fonts.display}`,
                  color: colors.surface,
                  background: colors.blue,
                  border: `1px solid ${colors.blue}`,
                  padding: '16px 24px',
                  borderRadius: 11,
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 52,
                }}
              >
                Get Directions
              </a>
              <Link
                href="/contact"
                className="bg-hover-border"
                style={{
                  textDecoration: 'none',
                  font: `600 16px/1 ${fonts.display}`,
                  color: colors.ink,
                  background: colors.surface,
                  border: `1px solid ${colors.fieldStrong}`,
                  padding: '16px 22px',
                  borderRadius: 11,
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 52,
                }}
              >
                All contact details
              </Link>
            </div>
          </Reveal>
          <Reveal
            style={{
              aspectRatio: '4 / 3',
              borderRadius: 18,
              overflow: 'hidden',
              border: `1px solid ${colors.line}`,
              minHeight: 260,
            }}
          >
            <PhotoSlot label="Map embed — Google Maps at confirmed address" />
          </Reveal>
        </div>
      </section>

      {/* Closing CTA */}
      <section
        aria-labelledby="bg-final-h"
        style={{ background: colors.surface, borderBottom: `1px solid ${colors.line}` }}
      >
        <Reveal
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(56px,7vw,104px) ${shell.padX}`,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <h2
            id="bg-final-h"
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 'clamp(1.9rem,3.4vw,2.75rem)',
              lineHeight: 1.12,
              letterSpacing: '-.022em',
              margin: 0,
              maxWidth: '24ch',
            }}
          >
            Let&apos;s make your prescriptions easier to manage.
          </h2>
          <p style={{ margin: 0, color: colors.body, maxWidth: '52ch', fontSize: '1.05rem' }}>
            Start a refill request in under a minute, or reach out with a question — a pharmacist
            will get back to you.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 8 }}>
            <Link
              href="/refill"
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
              Request a Refill
            </Link>
            <Link
              href="/contact"
              className="bg-hover-border"
              style={{
                textDecoration: 'none',
                font: `600 17px/1 ${fonts.display}`,
                color: colors.ink,
                background: colors.page,
                border: `1px solid ${colors.fieldStrong}`,
                padding: '18px 26px',
                borderRadius: 11,
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 56,
              }}
            >
              Contact Our Pharmacy
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
