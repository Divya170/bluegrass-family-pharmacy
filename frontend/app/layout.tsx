import type { Metadata } from 'next';
import { api } from '@/lib/api';
import type { SiteBootstrap } from '@/lib/types';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ReviewBanner } from '@/components/ReviewBanner';
import { StickyBar } from '@/components/StickyBar';
import { colors, fonts } from '@/lib/theme';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bluegrass Family Pharmacy — Louisville, Kentucky',
  description:
    'An independent community pharmacy in Louisville, Kentucky. Request refills, ask a pharmacist, and manage your family medications in one place.',
};

/**
 * When the API is unreachable the shell still has to render, so the layout falls
 * back to a minimal settings object rather than throwing the whole page away.
 */
const FALLBACK: SiteBootstrap = {
  settings: {
    id: 0,
    pharmacyName: 'Bluegrass Family Pharmacy',
    locationLabel: 'Louisville, Kentucky',
    footerTagline: 'An independent community pharmacy in Louisville, Kentucky.',
    phone: '',
    email: '',
    addressLine: '',
    portalUrl: '',
    mapQueryFallback: 'Bluegrass Family Pharmacy Louisville KY',
    showReviewBanner: false,
    reviewBannerText: '',
    stickyMobileBar: true,
    holidayNote: '',
    copyrightLine: '© 2026 Bluegrass Family Pharmacy. All rights reserved.',
    phoneKnown: false,
    phoneLine: 'Phone number to confirm',
    callHref: '/contact',
    callLabel: 'Call the pharmacy',
    callShort: 'Call us',
    callSub: 'Number to confirm',
    emailLine: 'Email address to confirm',
    emailHref: '/contact',
    addressDisplay: 'Street address to confirm — Louisville, Kentucky',
    directionsHref:
      'https://www.google.com/maps/search/?api=1&query=Bluegrass%20Family%20Pharmacy%20Louisville%20KY',
    hasPortal: false,
  },
  hours: [],
  nav: [
    { label: 'Home', shortLabel: 'Home', href: '/' },
    { label: 'Services', shortLabel: 'Services', href: '/services' },
    { label: 'About', shortLabel: 'About', href: '/about' },
    { label: 'Health Resources', shortLabel: 'Resources', href: '/resources' },
    { label: 'FAQ', shortLabel: 'FAQ', href: '/faq' },
    { label: 'Contact', shortLabel: 'Contact', href: '/contact' },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let data = FALLBACK;
  try {
    data = await api.bootstrap();
  } catch {
    // Keep the fallback shell; individual pages report their own load failures.
  }

  const { settings, hours, nav } = data;

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Public+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div
          style={{
            minHeight: '100dvh',
            background: colors.page,
            color: colors.ink,
            fontFamily: fonts.body,
            fontSize: 17,
            lineHeight: 1.65,
          }}
        >
          <a className="bg-skip" href="#bg-main">
            Skip to main content
          </a>

          {settings.showReviewBanner && settings.reviewBannerText && (
            <ReviewBanner text={settings.reviewBannerText} />
          )}

          <Header nav={nav} settings={settings} />

          <main id="bg-main">{children}</main>

          <Footer nav={nav} hours={hours} settings={settings} />
          <StickyBar settings={settings} />
        </div>
      </body>
    </html>
  );
}
