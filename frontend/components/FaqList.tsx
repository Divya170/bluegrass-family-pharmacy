'use client';

import { useEffect, useState } from 'react';
import { clientFetch } from '@/lib/client-api';
import { colors, fonts } from '@/lib/theme';
import type { Faq } from '@/lib/types';
import { FilterChips } from './FilterChips';
import { PendingChip } from './PhotoSlot';
import { EmptyState, ErrorState, SkeletonCard } from './States';

/**
 * Category filtering re-queries the API rather than slicing a local array, so the
 * list always reflects what is actually published.
 */
export function FaqList({
  initialFaqs,
  categories,
}: {
  initialFaqs: Faq[];
  categories: string[];
}) {
  const [faqs, setFaqs] = useState<Faq[]>(initialFaqs);
  const [category, setCategory] = useState('All');
  const [openIds, setOpenIds] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (category === 'All') {
      setFaqs(initialFaqs);
      setError('');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    clientFetch<Faq[]>(`/faqs?category=${encodeURIComponent(category)}`)
      .then((data) => {
        if (!cancelled) setFaqs(data);
      })
      .catch((cause) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : 'Could not load those questions.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, initialFaqs]);

  function toggle(id: number) {
    setOpenIds((previous) => ({ ...previous, [id]: !previous[id] }));
  }

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <FilterChips
          categories={categories}
          active={category}
          onChange={setCategory}
          label="Filter questions by topic"
        />
      </div>

      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <SkeletonCard height={64} />
          <SkeletonCard height={64} />
          <SkeletonCard height={64} />
        </div>
      )}

      {!loading && error && (
        <ErrorState description={error} onRetry={() => setCategory((value) => value)} />
      )}

      {!loading && !error && faqs.length === 0 && (
        <EmptyState
          title="No questions in this topic yet"
          description="Try another topic, or ask us directly — we would rather answer your question than leave you guessing."
        />
      )}

      {!loading && !error && faqs.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            background: colors.line,
            border: `1px solid ${colors.line}`,
            borderRadius: 16,
            overflow: 'hidden',
          }}
        >
          {faqs.map((faq) => {
            const open = Boolean(openIds[faq.id]);
            const panelId = `bg-faq-panel-${faq.id}`;
            const buttonId = `bg-faq-btn-${faq.id}`;

            return (
              <div key={faq.id} style={{ background: colors.surface }}>
                <h2 style={{ margin: 0 }}>
                  <button
                    type="button"
                    id={buttonId}
                    onClick={() => toggle(faq.id)}
                    aria-expanded={open}
                    aria-controls={panelId}
                    className="bg-hover-row"
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 0,
                      padding: '22px 24px',
                      display: 'flex',
                      gap: 16,
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      font: `600 17.5px/1.4 ${fonts.display}`,
                      color: colors.ink,
                      minHeight: 64,
                    }}
                  >
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      style={{
                        flexShrink: 0,
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        border: `1px solid ${colors.field}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 14,
                        color: colors.blue,
                        transform: `rotate(${open ? '180deg' : '0deg'})`,
                        transition: 'transform .22s ease-out',
                      }}
                    >
                      ▾
                    </span>
                  </button>
                </h2>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!open}
                  style={{
                    padding: '0 24px 24px',
                    display: open ? 'flex' : 'none',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <p style={{ margin: 0, color: colors.body, maxWidth: '64ch' }}>{faq.answer}</p>
                  {faq.pendingNote && <PendingChip>{faq.pendingNote}</PendingChip>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
