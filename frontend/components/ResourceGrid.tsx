'use client';

import { useEffect, useState } from 'react';
import { clientFetch } from '@/lib/client-api';
import { colors, eyebrowStyle, fonts } from '@/lib/theme';
import type { Resource } from '@/lib/types';
import { FilterChips } from './FilterChips';
import { EmptyState, ErrorState, SkeletonCard } from './States';

export function ResourceGrid({
  initialResources,
  categories,
}: {
  initialResources: Resource[];
  categories: string[];
}) {
  const [resources, setResources] = useState<Resource[]>(initialResources);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (category === 'All') {
      setResources(initialResources);
      setError('');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    clientFetch<Resource[]>(`/resources?category=${encodeURIComponent(category)}`)
      .then((data) => {
        if (!cancelled) setResources(data);
      })
      .catch((cause) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : 'Could not load those resources.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, initialResources]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <FilterChips
          categories={categories}
          active={category}
          onChange={setCategory}
          label="Filter resources by category"
        />
      </div>

      {loading && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(272px,1fr))',
            gap: 16,
          }}
        >
          <SkeletonCard height={200} />
          <SkeletonCard height={200} />
          <SkeletonCard height={200} />
        </div>
      )}

      {!loading && error && (
        <ErrorState description={error} onRetry={() => setCategory((value) => value)} />
      )}

      {!loading && !error && resources.length === 0 && (
        <EmptyState
          title="No resources in this category yet"
          description="Choose another category, or ask a pharmacist to point you toward something reliable."
        />
      )}

      {!loading && !error && resources.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(272px,1fr))',
            gap: 16,
          }}
        >
          {resources.map((resource) => (
            <a
              key={resource.id}
              href={resource.href}
              target="_blank"
              rel="noopener"
              className="bg-hover-card-light"
              style={{
                textDecoration: 'none',
                color: colors.ink,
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
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <span style={{ ...eyebrowStyle, fontSize: '11.5px', color: colors.blue }}>
                  {resource.category}
                </span>
                <span aria-hidden="true" style={{ fontSize: 15, color: colors.muted }}>
                  ↗
                </span>
              </span>
              <h3
                style={{
                  font: `600 19px/1.3 ${fonts.display}`,
                  margin: 0,
                  letterSpacing: '-.01em',
                }}
              >
                {resource.title}
              </h3>
              <p style={{ margin: 0, fontSize: '15.5px', color: colors.body, lineHeight: 1.55 }}>
                {resource.blurb}
              </p>
              <span style={{ marginTop: 'auto', fontSize: 14, color: colors.muted }}>
                {resource.source}
                <span className="bg-sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
