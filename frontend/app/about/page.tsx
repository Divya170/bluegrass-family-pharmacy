import Link from 'next/link';
import { api } from '@/lib/api';
import { colors, eyebrowStyle, fonts, shell } from '@/lib/theme';
import type { TeamMember } from '@/lib/types';
import { PhotoSlot, PendingChip } from '@/components/PhotoSlot';
import { Reveal } from '@/components/Reveal';
import { EmptyState } from '@/components/States';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About — Bluegrass Family Pharmacy',
  description:
    'An independent community pharmacy serving Louisville, Kentucky. Meet the team and learn how we care for patients.',
};

const CARE_PRINCIPLES = [
  {
    term: 'We take the time',
    detail:
      'A few extra minutes at the counter is often the difference between a medication working and a patient giving up on it.',
  },
  {
    term: 'We speak plainly',
    detail:
      'No jargon unless you want it. Just what the medication does, how to take it, and what to watch for.',
  },
  {
    term: 'We plan around your life',
    detail:
      'Medication synchronization, delivery, and refill reminders exist so the pharmacy fits your week instead of interrupting it.',
  },
  {
    term: 'We treat families as families',
    detail:
      'Caring for a parent, a partner, or a child? We\u2019ll work with you the way you actually manage it.',
  },
];

export default async function AboutPage() {
  const [settings, team] = await Promise.all([
    api.settings(),
    api.team().catch((): TeamMember[] => []),
  ]);

  const allConfirmed = team.length > 0 && team.every((member) => member.isConfirmed);

  return (
    <>
      <section style={{ background: colors.surface, borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(44px,5.5vw,80px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
            gap: 'clamp(28px,4vw,52px)',
            alignItems: 'center',
          }}
        >
          <div>
            <span style={{ ...eyebrowStyle, color: colors.green }}>About us</span>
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
              The pharmacy on your side of town
            </h1>
            <p
              style={{
                margin: '20px 0 0',
                color: colors.body,
                maxWidth: '52ch',
                fontSize: '1.05rem',
              }}
            >
              {settings.pharmacyName} is an independent community pharmacy serving{' '}
              {settings.locationLabel}.
            </p>
          </div>
          <div
            style={{
              aspectRatio: '5 / 4',
              borderRadius: 20,
              overflow: 'hidden',
              border: `1px solid ${colors.line}`,
            }}
          >
            <PhotoSlot label="Wide shot of the pharmacy and team" />
          </div>
        </div>
      </section>

      <section style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(48px,6vw,88px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))',
            gap: 'clamp(28px,4vw,56px)',
          }}
        >
          <Reveal style={{ maxWidth: '60ch' }}>
            <h2
              style={{
                font: `700 clamp(1.6rem,2.6vw,2.1rem)/1.2 ${fonts.display}`,
                margin: '0 0 16px',
                letterSpacing: '-.02em',
              }}
            >
              Our story
            </h2>
            <p style={{ margin: '0 0 16px', color: colors.body }}>
              We opened {settings.pharmacyName} to give {settings.locationLabel} families a pharmacy
              where the staff knows them by name, refills don&apos;t take three phone calls, and
              questions get real answers.
            </p>
            <div
              style={{
                background: colors.surface,
                border: `1px dashed ${colors.dashed}`,
                borderRadius: 14,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <p style={{ margin: 0, fontSize: '15.5px', color: colors.body }}>
                Space reserved for the founder&apos;s story: how the pharmacy started, the year it
                opened, and what the owner wants it to be for the neighborhood. Two or three short
                paragraphs in their own words.
              </p>
              <PendingChip>To confirm</PendingChip>
            </div>
          </Reveal>

          <Reveal>
            <h2
              style={{
                font: `700 clamp(1.6rem,2.6vw,2.1rem)/1.2 ${fonts.display}`,
                margin: '0 0 16px',
                letterSpacing: '-.02em',
              }}
            >
              How we care for patients
            </h2>
            <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 0 }}>
              {CARE_PRINCIPLES.map((item, index) => (
                <div
                  key={item.term}
                  style={{
                    padding: '18px 0',
                    borderTop: `1px solid ${colors.line}`,
                    ...(index === CARE_PRINCIPLES.length - 1
                      ? { borderBottom: `1px solid ${colors.line}` }
                      : {}),
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <dt style={{ font: `600 17px/1.3 ${fonts.display}` }}>{item.term}</dt>
                  <dd style={{ margin: 0, fontSize: '15.5px', color: colors.body }}>
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section style={{ background: colors.surface, borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(48px,6vw,88px) ${shell.padX}`,
          }}
        >
          <Reveal
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginBottom: 32,
            }}
          >
            <h2
              style={{
                font: `700 clamp(1.6rem,2.6vw,2.1rem)/1.2 ${fonts.display}`,
                margin: 0,
                letterSpacing: '-.02em',
              }}
            >
              Meet the team
            </h2>
            {!allConfirmed && team.length > 0 && (
              <PendingChip>Names, roles &amp; photos to confirm</PendingChip>
            )}
          </Reveal>

          {team.length === 0 ? (
            <EmptyState
              title="Team profiles coming soon"
              description="We are collecting names, roles, and photos. Stop by the counter and meet everyone in person in the meantime."
            />
          ) : (
            <Reveal
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
                gap: 18,
              }}
            >
              {team.map((member) => (
                <div
                  key={member.id}
                  style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  <div
                    style={{
                      aspectRatio: '4 / 5',
                      borderRadius: 16,
                      overflow: 'hidden',
                      border: `1px solid ${colors.line}`,
                    }}
                  >
                    <PhotoSlot label={member.photoLabel || member.name} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span
                      style={{
                        font: `600 17px/1.3 ${fonts.display}`,
                        // Unconfirmed slots stay muted, as in the approved design.
                        color: member.isConfirmed ? colors.ink : colors.mutedLight,
                      }}
                    >
                      {member.name}
                    </span>
                    <span style={{ fontSize: 15, color: colors.muted }}>{member.role}</span>
                  </div>
                </div>
              ))}
            </Reveal>
          )}
        </div>
      </section>

      <section style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(48px,6vw,88px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
            gap: 'clamp(28px,4vw,52px)',
            alignItems: 'center',
          }}
        >
          <Reveal
            style={{
              aspectRatio: '16 / 11',
              borderRadius: 20,
              overflow: 'hidden',
              border: `1px solid ${colors.line}`,
            }}
          >
            <PhotoSlot label="Community event or neighborhood partnership" />
          </Reveal>
          <Reveal>
            <h2
              style={{
                font: `700 clamp(1.6rem,2.6vw,2.1rem)/1.2 ${fonts.display}`,
                margin: '0 0 16px',
                letterSpacing: '-.02em',
              }}
            >
              In the community
            </h2>
            <p style={{ margin: '0 0 18px', color: colors.body, maxWidth: '48ch' }}>
              Being independent means we can show up for the neighborhood in ways a chain
              can&apos;t.
            </p>
            <div
              style={{
                background: colors.surface,
                border: `1px dashed ${colors.dashed}`,
                borderRadius: 14,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <p style={{ margin: 0, fontSize: '15.5px', color: colors.body }}>
                List confirmed community activities here — health fairs, school or church
                partnerships, local sponsorships. Only items the pharmacy has actually done.
              </p>
              <PendingChip>To confirm</PendingChip>
            </div>
          </Reveal>
        </div>
      </section>

      <section style={{ background: colors.ink }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(48px,6vw,80px) ${shell.padX}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
            gap: 26,
            alignItems: 'center',
          }}
        >
          <h2
            style={{
              font: `700 clamp(1.6rem,2.6vw,2.1rem)/1.2 ${fonts.display}`,
              margin: 0,
              color: colors.surface,
              letterSpacing: '-.02em',
            }}
          >
            Ready to make us your pharmacy?
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link
              href="/refill"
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
                minHeight: 54,
              }}
            >
              Request a Refill
            </Link>
            <Link
              href="/contact"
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
                minHeight: 54,
              }}
            >
              Contact Our Pharmacy
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
