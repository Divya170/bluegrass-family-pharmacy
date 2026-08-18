'use client';

import { useEffect, useState } from 'react';
import { clientFetch, ApiError } from '@/lib/client-api';
import { colors, fonts, legendStyle } from '@/lib/theme';
import type { OpeningHour, SiteSettings } from '@/lib/types';
import { ErrorState, SkeletonCard } from './States';

const TEXT_FIELDS: { name: keyof SiteSettings; label: string; help?: string }[] = [
  { name: 'pharmacyName', label: 'Pharmacy name' },
  { name: 'locationLabel', label: 'Location label' },
  { name: 'phone', label: 'Phone', help: 'Leave blank to show “to confirm” placeholders.' },
  { name: 'email', label: 'Email' },
  { name: 'addressLine', label: 'Street address' },
  { name: 'portalUrl', label: 'Secure portal URL', help: 'Must start with https://' },
  { name: 'footerTagline', label: 'Footer tagline' },
  { name: 'reviewBannerText', label: 'Review banner text' },
  { name: 'holidayNote', label: 'Holiday note' },
  { name: 'copyrightLine', label: 'Copyright line' },
];

export function SettingsEditor() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [hours, setHours] = useState<OpeningHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    setError('');
    Promise.all([
      clientFetch<SiteSettings>('/settings'),
      clientFetch<OpeningHour[]>('/hours/all', { auth: true }),
    ])
      .then(([settingsData, hoursData]) => {
        setSettings(settingsData);
        setHours(hoursData);
      })
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : 'Could not load pharmacy details.'),
      )
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function saveSettings(event: React.FormEvent) {
    event.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    setFieldErrors({});
    setError('');

    const payload = Object.fromEntries(
      TEXT_FIELDS.map((field) => [field.name, settings[field.name]]),
    );

    try {
      const updated = await clientFetch<SiteSettings>('/settings', {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({
          ...payload,
          showReviewBanner: settings.showReviewBanner,
          stickyMobileBar: settings.stickyMobileBar,
        }),
      });
      setSettings(updated);
      setSaved(true);
    } catch (cause) {
      if (cause instanceof ApiError && Object.keys(cause.fieldErrors).length > 0) {
        setFieldErrors(cause.fieldErrors);
      } else {
        setError(cause instanceof Error ? cause.message : 'Could not save those changes.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function saveHour(hour: OpeningHour) {
    try {
      await clientFetch(`/hours/${hour.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ days: hour.days, time: hour.time }),
      });
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save those hours.');
    }
  }

  if (loading) return <SkeletonCard height={320} />;
  if (error && !settings) return <ErrorState description={error} onRetry={load} />;
  if (!settings) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {saved && (
        <div
          role="status"
          style={{
            background: colors.greenTint,
            border: `1px solid ${colors.greenTintLine}`,
            borderRadius: 10,
            padding: '12px 16px',
            color: colors.greenDeep,
            fontSize: 15,
          }}
        >
          Saved. The public site updates on the next page load.
        </div>
      )}

      {error && <ErrorState description={error} />}

      <form
        onSubmit={saveSettings}
        style={{
          background: colors.surface,
          border: `1px solid ${colors.line}`,
          borderRadius: 14,
          padding: 'clamp(20px,3vw,28px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: 0 }}>Contact details</h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))',
            gap: 16,
          }}
        >
          {TEXT_FIELDS.map((field) => (
            <div key={field.name} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor={`s-${field.name}`} style={legendStyle}>
                {field.label}
              </label>
              <input
                id={`s-${field.name}`}
                type="text"
                className="bg-input"
                value={String(settings[field.name] ?? '')}
                onChange={(event) =>
                  setSettings((previous) =>
                    previous ? { ...previous, [field.name]: event.target.value } : previous,
                  )
                }
                style={{
                  ...fieldStyle,
                  borderColor: fieldErrors[field.name] ? colors.dangerBorder : colors.field,
                }}
              />
              {fieldErrors[field.name] ? (
                <span role="alert" style={{ fontSize: 14, color: colors.danger }}>
                  {fieldErrors[field.name]}
                </span>
              ) : (
                field.help && (
                  <span style={{ fontSize: 14, color: colors.muted }}>{field.help}</span>
                )
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '15.5px' }}>
            <input
              type="checkbox"
              checked={settings.showReviewBanner}
              onChange={(event) =>
                setSettings((previous) =>
                  previous ? { ...previous, showReviewBanner: event.target.checked } : previous,
                )
              }
              style={{ width: 20, height: 20, accentColor: colors.blue }}
            />
            Show the review-build banner
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '15.5px' }}>
            <input
              type="checkbox"
              checked={settings.stickyMobileBar}
              onChange={(event) =>
                setSettings((previous) =>
                  previous ? { ...previous, stickyMobileBar: event.target.checked } : previous,
                )
              }
              style={{ width: 20, height: 20, accentColor: colors.blue }}
            />
            Show the sticky action bar on mobile
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-hover-primary"
          style={{
            alignSelf: 'flex-start',
            font: `600 16px/1 ${fonts.display}`,
            color: colors.surface,
            background: colors.blue,
            border: `1px solid ${colors.blue}`,
            padding: '14px 22px',
            borderRadius: 10,
            cursor: saving ? 'progress' : 'pointer',
            minHeight: 48,
            opacity: saving ? 0.75 : 1,
          }}
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      <div
        style={{
          background: colors.surface,
          border: `1px solid ${colors.line}`,
          borderRadius: 14,
          padding: 'clamp(20px,3vw,28px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <h2 style={{ font: `600 18px/1.3 ${fonts.display}`, margin: 0 }}>Opening hours</h2>
        {hours.map((hour, index) => (
          <div
            key={hour.id}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 160px' }}>
              <label htmlFor={`h-days-${hour.id}`} style={legendStyle}>
                Days
              </label>
              <input
                id={`h-days-${hour.id}`}
                type="text"
                className="bg-input"
                value={hour.days}
                onChange={(event) =>
                  setHours((previous) =>
                    previous.map((row, position) =>
                      position === index ? { ...row, days: event.target.value } : row,
                    ),
                  )
                }
                style={fieldStyle}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 160px' }}>
              <label htmlFor={`h-time-${hour.id}`} style={legendStyle}>
                Hours
              </label>
              <input
                id={`h-time-${hour.id}`}
                type="text"
                className="bg-input"
                value={hour.time}
                onChange={(event) =>
                  setHours((previous) =>
                    previous.map((row, position) =>
                      position === index ? { ...row, time: event.target.value } : row,
                    ),
                  )
                }
                style={fieldStyle}
              />
            </div>
            <button
              type="button"
              onClick={() => saveHour(hours[index])}
              className="bg-hover-border"
              style={{
                font: `600 15px/1 ${fonts.display}`,
                color: colors.ink,
                background: colors.surface,
                border: `1px solid ${colors.fieldStrong}`,
                padding: '12px 18px',
                borderRadius: 9,
                cursor: 'pointer',
                minHeight: 46,
              }}
            >
              Save
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const fieldStyle: React.CSSProperties = {
  minHeight: 46,
  padding: '11px 14px',
  borderRadius: 9,
  border: `1px solid ${colors.field}`,
  background: colors.surfaceSoft,
  fontSize: 15.5,
  color: colors.ink,
  width: '100%',
};
