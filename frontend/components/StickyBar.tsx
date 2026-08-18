'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { colors, fonts } from '@/lib/theme';
import type { SiteSettings } from '@/lib/types';

/**
 * Fixed call-to-action bar for small screens. Hidden on the refill page, where
 * the primary action is already the form itself.
 */
export function StickyBar({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  if (!settings.stickyMobileBar || pathname.startsWith('/refill') || pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <div
      className="bg-sticky-bar"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 90,
        background: 'rgba(250,249,246,.97)',
        backdropFilter: 'blur(10px)',
        borderTop: `1px solid ${colors.line}`,
        padding: '11px 16px calc(11px + env(safe-area-inset-bottom))',
        gap: 10,
      }}
    >
      <Link
        href="/refill"
        style={{
          flex: '1 1 0',
          textDecoration: 'none',
          font: `600 16.5px/1 ${fonts.display}`,
          color: colors.surface,
          background: colors.blue,
          borderRadius: 11,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 54,
        }}
      >
        Request Refill
      </Link>
      <a
        href={settings.callHref}
        style={{
          flex: '0 0 auto',
          textDecoration: 'none',
          font: `600 16.5px/1 ${fonts.display}`,
          color: colors.ink,
          background: colors.surface,
          border: `1px solid ${colors.fieldStrong}`,
          borderRadius: 11,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 54,
          padding: '0 22px',
        }}
      >
        Call
      </a>
    </div>
  );
}
