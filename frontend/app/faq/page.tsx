import Link from 'next/link';
import { api } from '@/lib/api';
import { colors, eyebrowStyle, fonts, shell } from '@/lib/theme';
import type { Faq } from '@/lib/types';
import { FaqList } from '@/components/FaqList';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'FAQ — Bluegrass Family Pharmacy',
  description: 'Answers to the questions patients ask us most about refills, insurance, and pickup.',
};

export default async function FaqPage() {
  const [faqs, categories, settings] = await Promise.all([
    api.faqs().catch((): Faq[] => []),
    api.faqCategories().catch(() => ['All']),
    api.settings(),
  ]);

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
          <span style={{ ...eyebrowStyle, color: colors.green }}>FAQ</span>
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
            Questions patients ask us
          </h1>
          <p style={{ margin: '20px 0 0', color: colors.body, maxWidth: '56ch', fontSize: '1.05rem' }}>
            If your question isn&apos;t here, call or send us a message — we&apos;d rather answer it
            directly.
          </p>
        </div>
      </section>

      <section>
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
          <FaqList initialFaqs={faqs} categories={categories} />

          <aside
            style={{
              background: colors.surface,
              border: `1px solid ${colors.line}`,
              borderRadius: 16,
              padding: 26,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              position: 'sticky',
              top: 110,
            }}
          >
            <h2 style={{ font: `600 19px/1.3 ${fonts.display}`, margin: 0 }}>
              Still have a question?
            </h2>
            <p style={{ margin: 0, fontSize: '15.5px', color: colors.body }}>
              A pharmacist can answer things a FAQ can&apos;t — especially anything about your own
              medications.
            </p>
            <Link
              href="/contact"
              className="bg-hover-primary"
              style={{
                textDecoration: 'none',
                font: `600 16px/1 ${fonts.display}`,
                color: colors.surface,
                background: colors.blue,
                border: `1px solid ${colors.blue}`,
                padding: '16px 22px',
                borderRadius: 10,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 52,
              }}
            >
              Contact Our Pharmacy
            </Link>
            <a
              href={settings.callHref}
              className="bg-hover-border"
              style={{
                textDecoration: 'none',
                font: `600 16px/1 ${fonts.display}`,
                color: colors.ink,
                background: colors.page,
                border: `1px solid ${colors.fieldStrong}`,
                padding: '16px 22px',
                borderRadius: 10,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 52,
              }}
            >
              {settings.callLabel}
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}
