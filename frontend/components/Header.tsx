'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { colors, fonts, shell } from '@/lib/theme';
import type { NavItem, SiteSettings } from '@/lib/types';

export function Header({ nav, settings }: { nav: NavItem[]; settings: SiteSettings }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // A navigation always dismisses the mobile menu.
  useEffect(() => setMenuOpen(false), [pathname]);

  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(250,249,246,.94)',
        backdropFilter: 'blur(10px)',
        borderBottom: `1px solid ${colors.line}`,
      }}
    >
      <div
        style={{
          maxWidth: shell.maxWidth,
          margin: '0 auto',
          padding: `14px ${shell.padX}`,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          justifyContent: 'space-between',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            textDecoration: 'none',
            color: colors.ink,
            flexShrink: 0,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 38,
              height: 38,
              borderRadius: 11,
              background: colors.ink,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                width: 15,
                height: 15,
                borderRadius: '50%',
                border: `3px solid ${colors.mint}`,
                borderTopColor: colors.sky,
              }}
            />
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <span style={{ font: `700 17px/1.15 ${fonts.display}`, letterSpacing: '-.01em' }}>
              {settings.pharmacyName}
            </span>
            <span style={{ font: `500 12px/1.4 ${fonts.body}`, color: colors.muted }}>
              {settings.locationLabel}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="bg-desktop-only"
          style={{ alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', gap: 4, minWidth: 0 }}
        >
          {nav.map((item) => {
            const current = isCurrent(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? 'page' : undefined}
                className="bg-hover-nav"
                style={{
                  textDecoration: 'none',
                  padding: '9px 13px',
                  borderRadius: 8,
                  fontFamily: fonts.display,
                  fontSize: '15.5px',
                  fontWeight: current ? 600 : 500,
                  color: current ? colors.ink : colors.body,
                  background: current ? '#EFEDE6' : 'transparent',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.shortLabel}
              </Link>
            );
          })}
        </nav>

        <div className="bg-desktop-only" style={{ alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <a
            href={settings.callHref}
            className="bg-hover-card"
            style={{
              textDecoration: 'none',
              font: `600 15px/1 ${fonts.display}`,
              color: colors.ink,
              padding: '13px 14px',
              borderRadius: 10,
              border: `1px solid ${colors.fieldStrong}`,
              background: colors.surface,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 9,
              minHeight: 46,
            }}
          >
            <span
              aria-hidden="true"
              style={{ width: 8, height: 8, borderRadius: '50%', background: colors.green }}
            />
            {settings.callShort}
          </a>
          <Link
            href="/refill"
            className="bg-hover-primary"
            style={{
              textDecoration: 'none',
              font: `600 15px/1 ${fonts.display}`,
              color: colors.surface,
              background: colors.blue,
              padding: '14px 20px',
              borderRadius: 10,
              border: `1px solid ${colors.blue}`,
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 46,
              boxShadow: '0 1px 2px rgba(20,38,60,.14)',
            }}
          >
            Request a Refill
          </Link>
        </div>

        <div className="bg-mobile-only" style={{ alignItems: 'center', gap: 10 }}>
          <Link
            href="/refill"
            style={{
              textDecoration: 'none',
              font: `600 15px/1 ${fonts.display}`,
              color: colors.surface,
              background: colors.blue,
              padding: '13px 16px',
              borderRadius: 10,
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 48,
            }}
          >
            Refill
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="bg-mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            style={{
              width: 48,
              height: 48,
              borderRadius: 10,
              border: `1px solid ${colors.fieldStrong}`,
              background: colors.surface,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              cursor: 'pointer',
            }}
          >
            {[0, 1, 2].map((bar) => (
              <span
                key={bar}
                aria-hidden="true"
                style={{ width: 19, height: 2, background: colors.ink, borderRadius: 2 }}
              />
            ))}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="bg-mobile-menu"
          style={{
            borderTop: `1px solid ${colors.line}`,
            background: colors.page,
            padding: `18px ${shell.padX} 26px`,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            animation: 'bg-pop .18s ease-out',
          }}
        >
          {nav.map((item) => {
            const current = isCurrent(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={current ? 'page' : undefined}
                style={{
                  textDecoration: 'none',
                  fontFamily: fonts.display,
                  fontSize: 19,
                  fontWeight: current ? 600 : 500,
                  color: current ? colors.ink : colors.body,
                  padding: '15px 14px',
                  borderRadius: 10,
                  background: current ? '#EFEDE6' : 'transparent',
                  minHeight: 52,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={settings.callHref}
            onClick={() => setMenuOpen(false)}
            style={{
              marginTop: 8,
              textDecoration: 'none',
              font: `600 17px/1 ${fonts.display}`,
              color: colors.ink,
              border: `1px solid ${colors.fieldStrong}`,
              background: colors.surface,
              padding: 16,
              borderRadius: 10,
              textAlign: 'center',
              minHeight: 54,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {settings.callLabel}
          </a>
        </div>
      )}
    </header>
  );
}
