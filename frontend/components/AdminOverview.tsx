'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { clientFetch } from '@/lib/client-api';
import { colors, fonts, legendStyle } from '@/lib/theme';
import type { StatsOverview } from '@/lib/types';
import { ErrorState, SkeletonCard } from './States';

const STATUS_LABELS: Record<string, string> = {
  received: 'Received',
  in_review: 'In review',
  awaiting_prescriber: 'Awaiting prescriber',
  ready: 'Ready for pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function AdminOverview() {
  const [stats, setStats] = useState<StatsOverview | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    setError('');
    clientFetch<StatsOverview>('/stats', { auth: true })
      .then(setStats)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : 'Could not load the overview.'),
      )
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14 }}>
        <SkeletonCard height={110} />
        <SkeletonCard height={110} />
        <SkeletonCard height={110} />
        <SkeletonCard height={110} />
      </div>
    );
  }

  if (error) return <ErrorState description={error} onRetry={load} />;
  if (!stats) return null;

  const tiles = [
    { label: 'Needs attention', value: stats.refillRequests.needsAttention, accent: colors.blue },
    { label: 'Received today', value: stats.refillRequests.today, accent: colors.green },
    { label: 'Flagged for review', value: stats.refillRequests.flagged, accent: colors.amber },
    { label: 'Total requests', value: stats.refillRequests.total, accent: colors.ink },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14 }}>
        {tiles.map((tile) => (
          <div
            key={tile.label}
            style={{
              background: colors.surface,
              border: `1px solid ${colors.line}`,
              borderRadius: 14,
              padding: 22,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span style={legendStyle}>{tile.label}</span>
            <span
              style={{
                font: `700 34px/1 ${fonts.display}`,
                color: tile.accent,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {tile.value}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          background: colors.surface,
          border: `1px solid ${colors.line}`,
          borderRadius: 14,
          padding: 22,
        }}
      >
        <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: '0 0 16px' }}>
          Requests by status
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 12 }}>
          {Object.entries(stats.refillRequests.byStatus).map(([status, count]) => (
            <Link
              key={status}
              href={`/admin/requests?status=${status}`}
              className="bg-hover-card"
              style={{
                textDecoration: 'none',
                color: colors.ink,
                border: `1px solid ${colors.line}`,
                borderRadius: 10,
                padding: '14px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: '15px' }}>{STATUS_LABELS[status] ?? status}</span>
              <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{count}</strong>
            </Link>
          ))}
        </div>
      </div>

      <div
        style={{
          background: colors.surface,
          border: `1px solid ${colors.line}`,
          borderRadius: 14,
          padding: 22,
        }}
      >
        <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: '0 0 16px' }}>
          Published content
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 12 }}>
          {[
            { label: 'Active services', value: `${stats.content.activeServices} / ${stats.content.services}` },
            { label: 'Published FAQs', value: `${stats.content.publishedFaqs} / ${stats.content.faqs}` },
            { label: 'External resources', value: stats.content.resources },
            {
              label: 'Published guides',
              value: `${stats.content.publishedArticles} / ${stats.content.articles}`,
            },
            {
              label: 'Team slots to confirm',
              value: stats.content.unconfirmedTeamMembers,
            },
          ].map((row) => (
            <div
              key={row.label}
              style={{
                border: `1px solid ${colors.line}`,
                borderRadius: 10,
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span style={{ fontSize: 14, color: colors.muted }}>{row.label}</span>
              <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{row.value}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
