'use client';

import { useState } from 'react';
import { colors, fonts, shell } from '@/lib/theme';

/** Dismissible build notice. Visibility is a setting; dismissal is per-session. */
export function ReviewBanner({ text }: { text: string }) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div
      style={{
        background: colors.ink,
        color: '#E9EEF3',
        font: `500 14px/1.5 ${fonts.body}`,
      }}
    >
      <div
        style={{
          maxWidth: shell.maxWidth,
          margin: '0 auto',
          padding: `11px ${shell.padX}`,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px 18px',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
          <span
            style={{
              font: `600 11px/1.6 ${fonts.mono}`,
              letterSpacing: '.1em',
              textTransform: 'uppercase',
              color: '#F0D89B',
            }}
          >
            Review build
          </span>
          <span>{text}</span>
        </span>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Dismiss review notice"
          className="bg-hover-dismiss"
          style={{
            background: 'transparent',
            color: colors.onDark,
            border: '1px solid #33475D',
            borderRadius: 8,
            padding: '7px 12px',
            font: `500 13px/1 ${fonts.body}`,
            cursor: 'pointer',
            minHeight: 34,
          }}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
