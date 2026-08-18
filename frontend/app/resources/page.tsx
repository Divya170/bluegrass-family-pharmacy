import { api } from '@/lib/api';
import { colors, eyebrowStyle, fonts, shell } from '@/lib/theme';
import type { Article, Resource } from '@/lib/types';
import { ResourceGrid } from '@/components/ResourceGrid';
import { EmptyState } from '@/components/States';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Health resources — Bluegrass Family Pharmacy',
  description:
    'Vetted links to federal health sources, plus guides written and reviewed by our pharmacists.',
};

export default async function ResourcesPage() {
  const [resources, categories, articles] = await Promise.all([
    api.resources().catch((): Resource[] => []),
    api.resourceCategories().catch(() => ['All']),
    api.articles().catch((): Article[] => []),
  ]);

  const published = articles.filter((article) => article.status === 'published');
  const upcoming = articles.filter((article) => article.status !== 'published');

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
          <span style={{ ...eyebrowStyle, color: colors.green }}>Health resources</span>
          <h1
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 'clamp(2.1rem,4.2vw,3.2rem)',
              lineHeight: 1.08,
              letterSpacing: '-.025em',
              margin: '16px 0 0',
              maxWidth: '22ch',
            }}
          >
            Health information you can trust
          </h1>
          <p style={{ margin: '20px 0 0', color: colors.body, maxWidth: '60ch', fontSize: '1.05rem' }}>
            Two kinds of resources live here: short guides written and reviewed by our pharmacists,
            and direct links to established public health sources. Nothing here replaces a
            conversation with your pharmacist or doctor.
          </p>
        </div>
      </section>

      <section style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(36px,4.5vw,64px) ${shell.padX}`,
          }}
        >
          <h2
            style={{
              font: `700 clamp(1.5rem,2.4vw,1.95rem)/1.2 ${fonts.display}`,
              margin: '0 0 8px',
              letterSpacing: '-.018em',
            }}
          >
            Vetted external sources
          </h2>
          <p style={{ margin: '0 0 24px', color: colors.body, maxWidth: '56ch' }}>
            Public, non-commercial health information from U.S. federal health agencies. Links open
            in a new tab.
          </p>
          <ResourceGrid initialResources={resources} categories={categories} />
        </div>
      </section>

      <section style={{ background: colors.surface, borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(40px,5vw,72px) ${shell.padX}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginBottom: 10,
            }}
          >
            <h2
              style={{
                font: `700 clamp(1.5rem,2.4vw,1.95rem)/1.2 ${fonts.display}`,
                margin: 0,
                letterSpacing: '-.018em',
              }}
            >
              From our pharmacists
            </h2>
            {upcoming.length > 0 && (
              <span
                style={{
                  font: `500 11px/1 ${fonts.mono}`,
                  letterSpacing: '.07em',
                  textTransform: 'uppercase',
                  color: colors.amber,
                  background: colors.amberTint,
                  border: `1px solid ${colors.amberLine}`,
                  borderRadius: 999,
                  padding: '6px 10px',
                }}
              >
                Drafts — pharmacist review required
              </span>
            )}
          </div>

          <p style={{ margin: '0 0 26px', color: colors.body, maxWidth: '58ch' }}>
            These are the article slots we&apos;ve reserved. Each needs to be written and signed off
            by a licensed pharmacist before it goes live — no health content publishes unreviewed.
          </p>

          {articles.length === 0 ? (
            <EmptyState
              title="No pharmacist guides yet"
              description="Our pharmacists are still writing these. In the meantime, the vetted links above are a reliable place to start."
            />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
                gap: 16,
              }}
            >
              {published.map((article) => (
                <article
                  key={article.id}
                  style={{
                    background: colors.surface,
                    border: `1px solid ${colors.line}`,
                    borderRadius: 16,
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 11,
                    minHeight: 200,
                  }}
                >
                  <span style={{ ...eyebrowStyle, fontSize: '11.5px', color: colors.blue }}>
                    {article.category}
                  </span>
                  <h3
                    style={{
                      font: `600 19px/1.3 ${fonts.display}`,
                      margin: 0,
                      letterSpacing: '-.01em',
                    }}
                  >
                    {article.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '15.5px', color: colors.body, lineHeight: 1.55 }}>
                    {article.blurb}
                  </p>
                  {article.reviewedBy && (
                    <span style={{ marginTop: 'auto', fontSize: 14, color: colors.greenDeep }}>
                      Reviewed by {article.reviewedBy}
                    </span>
                  )}
                </article>
              ))}

              {upcoming.map((article) => (
                <article
                  key={article.id}
                  style={{
                    background: colors.page,
                    border: `1px dashed ${colors.dashed}`,
                    borderRadius: 16,
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 11,
                    minHeight: 200,
                  }}
                >
                  <span style={{ ...eyebrowStyle, fontSize: '11.5px', color: colors.muted }}>
                    {article.category}
                  </span>
                  <h3
                    style={{
                      font: `600 19px/1.3 ${fonts.display}`,
                      margin: 0,
                      letterSpacing: '-.01em',
                    }}
                  >
                    {article.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '15.5px', color: colors.body, lineHeight: 1.55 }}>
                    {article.blurb}
                  </p>
                  <span style={{ marginTop: 'auto', fontSize: 14, color: colors.amber }}>
                    {article.statusNote}
                  </span>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section style={{ borderBottom: `1px solid ${colors.line}` }}>
        <div
          style={{
            maxWidth: shell.maxWidth,
            margin: '0 auto',
            padding: `clamp(36px,4.5vw,64px) ${shell.padX}`,
          }}
        >
          <div
            style={{
              background: colors.blueTint,
              border: `1px solid ${colors.blueTintLine}`,
              borderRadius: 16,
              padding: 'clamp(22px,3vw,32px)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              maxWidth: '78ch',
            }}
          >
            <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: 0 }}>
              A note on medical advice
            </h2>
            <p style={{ margin: 0, color: '#3F5468', fontSize: '15.5px' }}>
              Everything in this section is general education. It can&apos;t account for your
              medications, conditions, or history. Talk to our pharmacists, your doctor, or another
              qualified professional before making a change. In an emergency, call 911.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
