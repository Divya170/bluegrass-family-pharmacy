import { colors, fonts } from '@/lib/theme';

/**
 * Empty, error and loading placeholders share one visual language so any list on
 * the site can report its condition without inventing new patterns.
 */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: colors.page,
        border: `1px dashed ${colors.dashed}`,
        borderRadius: 16,
        padding: 'clamp(24px,4vw,40px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        alignItems: 'flex-start',
      }}
    >
      <h3 style={{ font: `600 19px/1.3 ${fonts.display}`, margin: 0 }}>{title}</h3>
      <p style={{ margin: 0, color: colors.body, fontSize: '15.5px', maxWidth: '56ch' }}>
        {description}
      </p>
      {action}
    </div>
  );
}

export function ErrorState({
  title = 'We could not load this just now',
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      style={{
        background: colors.dangerTint,
        border: `1px solid ${colors.dangerLine}`,
        borderRadius: 12,
        padding: '16px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        alignItems: 'flex-start',
      }}
    >
      <strong style={{ font: `600 16px/1.3 ${fonts.display}`, color: colors.dangerDeep }}>
        {title}
      </strong>
      <p style={{ margin: 0, color: colors.dangerDeep, fontSize: 15 }}>{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          style={{
            font: `600 15px/1 ${fonts.display}`,
            color: colors.surface,
            background: colors.blue,
            border: `1px solid ${colors.blue}`,
            padding: '12px 18px',
            borderRadius: 10,
            cursor: 'pointer',
            minHeight: 44,
          }}
        >
          Try again
        </button>
      )}
    </div>
  );
}

/** Neutral skeleton block used while a client-side list is fetching. */
export function SkeletonCard({ height = 180 }: { height?: number }) {
  return (
    <div
      aria-hidden="true"
      style={{
        height,
        borderRadius: 16,
        border: `1px solid ${colors.line}`,
        background: `linear-gradient(90deg, ${colors.page} 0%, #F1EFE8 50%, ${colors.page} 100%)`,
      }}
    />
  );
}

export function LoadingRow({ label = 'Loading…' }: { label?: string }) {
  return (
    <p role="status" aria-live="polite" style={{ margin: 0, color: colors.muted, fontSize: '15.5px' }}>
      {label}
    </p>
  );
}
