'use client';

import { useId, useState } from 'react';
import { colors, eyebrowStyle, fonts } from '@/lib/theme';
import type { Service } from '@/lib/types';
import { PhotoSlot, PendingChip } from './PhotoSlot';

/**
 * A service with a collapsible "Good to know" panel. Odd-indexed cards flip the
 * photo to the opposite side, reproducing the alternating rhythm of the design.
 */
export function ServiceCard({ service, index }: { service: Service; index: number }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const flipped = index % 2 === 1;

  return (
    <article
      style={{
        background: colors.surface,
        border: `1px solid ${colors.line}`,
        borderRadius: 18,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))',
          gap: 0,
        }}
      >
        <div
          style={{
            padding: 'clamp(24px,3vw,38px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            order: flipped ? 2 : 1,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              aria-hidden="true"
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: colors.page,
                border: '1px solid #DFE5EA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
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
            <span style={{ ...eyebrowStyle, fontSize: '11.5px', color: colors.muted }}>
              {service.tag}
            </span>
          </span>

          <h2
            style={{
              font: `700 clamp(1.4rem,2.2vw,1.85rem)/1.2 ${fonts.display}`,
              margin: 0,
              letterSpacing: '-.018em',
            }}
          >
            {service.name}
          </h2>

          <p style={{ margin: 0, color: colors.body }}>{service.body}</p>

          <p
            style={{
              margin: 0,
              fontSize: '15.5px',
              color: colors.greenDeep,
              background: colors.greenTint,
              border: `1px solid ${colors.greenTintLine}`,
              borderRadius: 10,
              padding: '13px 15px',
            }}
          >
            <strong style={{ fontWeight: 600 }}>Why it helps:</strong> {service.benefit}
          </p>

          {(service.detailTexts.length > 0 || service.pendingNote) && (
            <>
              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls={panelId}
                className="bg-hover-card"
                style={{
                  alignSelf: 'flex-start',
                  background: colors.surface,
                  border: `1px solid ${colors.fieldStrong}`,
                  borderRadius: 10,
                  padding: '13px 17px',
                  font: `600 15.5px/1 ${fonts.display}`,
                  color: colors.ink,
                  cursor: 'pointer',
                  minHeight: 48,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 9,
                }}
              >
                {open ? 'Hide details' : 'Good to know'}{' '}
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-block',
                    transform: `rotate(${open ? '180deg' : '0deg'})`,
                    transition: 'transform .2s ease-out',
                  }}
                >
                  ▾
                </span>
              </button>

              <div
                id={panelId}
                role="region"
                aria-label={`${service.name} details`}
                hidden={!open}
                style={{
                  borderTop: `1px solid ${colors.lineSoft}`,
                  paddingTop: 16,
                  display: open ? 'flex' : 'none',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {service.detailTexts.map((text) => (
                  <p
                    key={text}
                    style={{
                      margin: 0,
                      fontSize: '15.5px',
                      color: colors.body,
                      paddingLeft: 16,
                      borderLeft: '2px solid #DFE5EA',
                    }}
                  >
                    {text}
                  </p>
                ))}
                {service.pendingNote && <PendingChip>{service.pendingNote}</PendingChip>}
              </div>
            </>
          )}
        </div>

        <div style={{ minHeight: 240, order: flipped ? 1 : 2 }}>
          <PhotoSlot label={service.photoLabel || service.name} />
        </div>
      </div>
    </article>
  );
}
