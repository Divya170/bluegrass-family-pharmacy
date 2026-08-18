import { colors, fonts } from '@/lib/theme';

/**
 * Placeholder for photography the pharmacy has not supplied yet. Ported from the
 * PhotoSlot component in the source design, hatch pattern and all.
 */
export function PhotoSlot({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={`Photography placeholder — ${label}`}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 110,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 'inherit',
        backgroundColor: '#F3F1EB',
        backgroundImage:
          'repeating-linear-gradient(135deg,#EBE8E0 0 9px,#F6F4EF 9px 19px)',
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          font: `500 11px/1.35 ${fonts.mono}`,
          letterSpacing: '.08em',
          textTransform: 'uppercase',
          color: '#63737F',
          background: 'rgba(255,255,255,.93)',
          border: '1px solid #E1DED6',
          borderRadius: 999,
          padding: '7px 13px',
          textAlign: 'center',
          maxWidth: '100%',
        }}
      >
        {label}
      </span>
    </div>
  );
}

/** The amber chip marking content that still needs pharmacy sign-off. */
export function PendingChip({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        alignSelf: 'flex-start',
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
      {children}
    </span>
  );
}
