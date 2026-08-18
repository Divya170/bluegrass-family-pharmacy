'use client';

import { useRef, useState } from 'react';
import { clientFetch, ApiError } from '@/lib/client-api';
import { colors, fonts, legendStyle } from '@/lib/theme';
import type { ContactMethod, RefillSubmissionResult, SiteSettings } from '@/lib/types';

type FieldKey = 'patientName' | 'phone' | 'email' | 'prescription';

interface FormState {
  patientName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  prescription: string;
  notes: string;
  preferredContactMethod: string;
}

/** Labels used in the error summary at the top of the form. */
const FIELD_LABELS: Record<FieldKey, string> = {
  patientName: 'Full name',
  phone: 'Phone',
  email: 'Email',
  prescription: 'Prescription name or Rx number',
};

const INPUT_IDS: Record<FieldKey, string> = {
  patientName: 'bg-name',
  phone: 'bg-phone',
  email: 'bg-email',
  prescription: 'bg-rx',
};

export function RefillForm({
  settings,
  contactMethods,
}: {
  settings: SiteSettings;
  contactMethods: ContactMethod[];
}) {
  const defaultMethod =
    contactMethods.find((method) => method.isDefault)?.label ??
    contactMethods[0]?.label ??
    'Phone call';

  const emptyForm: FormState = {
    patientName: '',
    dateOfBirth: '',
    phone: '',
    email: '',
    prescription: '',
    notes: '',
    preferredContactMethod: defaultMethod,
  };

  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<RefillSubmissionResult | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  /**
   * Client-side copy of the server's rules. It exists purely for fast feedback —
   * the API validates independently and its response wins on conflict.
   */
  function fieldError(key: FieldKey, source: FormState = form): string {
    const value = (source[key] || '').trim();

    if (key === 'patientName' && !value) {
      return 'Enter the name on the prescription so we can find the right record.';
    }
    if (key === 'phone') {
      if (!value) return 'Enter a phone number — we call to confirm every request.';
      if (value.replace(/[^0-9]/g, '').length < 10) {
        return 'That number looks short. Include the area code, e.g. 502 555 0142.';
      }
    }
    if (key === 'email') {
      if (value && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value)) {
        return 'Check the email address — it is missing an @ or a domain.';
      }
      if (!value && source.preferredContactMethod.toLowerCase() === 'email') {
        return 'Add an email address, or choose a different way for us to reach you.';
      }
    }
    if (key === 'prescription' && !value) {
      return 'Tell us the medication name or the Rx number from your label.';
    }
    return '';
  }

  function setField(key: keyof FormState) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setForm((previous) => {
        const next = { ...previous, [key]: value };
        // Re-validate only fields the patient has already interacted with.
        if (touched[key as FieldKey]) {
          const message = fieldError(key as FieldKey, next);
          setErrors((current) => {
            const updated = { ...current };
            if (message) updated[key as FieldKey] = message;
            else delete updated[key as FieldKey];
            return updated;
          });
        }
        return next;
      });
    };
  }

  function handleBlur(key: FieldKey) {
    return () => {
      setTouched((previous) => ({ ...previous, [key]: true }));
      const message = fieldError(key);
      setErrors((current) => {
        const updated = { ...current };
        if (message) updated[key] = message;
        else delete updated[key];
        return updated;
      });
    };
  }

  function chooseMethod(label: string) {
    setForm((previous) => {
      const next = { ...previous, preferredContactMethod: label };
      // Switching to Email can make a blank email field invalid.
      if (touched.email || label.toLowerCase() === 'email') {
        const message = fieldError('email', next);
        setErrors((current) => {
          const updated = { ...current };
          if (message) updated.email = message;
          else delete updated.email;
          return updated;
        });
      }
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === 'loading') return;

    const keys: FieldKey[] = ['patientName', 'phone', 'email', 'prescription'];
    const nextErrors: Partial<Record<FieldKey, string>> = {};
    for (const key of keys) {
      const message = fieldError(key);
      if (message) nextErrors[key] = message;
    }

    setTouched(Object.fromEntries(keys.map((key) => [key, true])));

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus('idle');
      const first = keys.find((key) => nextErrors[key]);
      if (first) document.getElementById(INPUT_IDS[first])?.focus();
      return;
    }

    setErrors({});
    setStatus('loading');
    setSubmitError('');

    try {
      const response = await clientFetch<RefillSubmissionResult>('/refill-requests', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setResult(response);
      setStatus('success');
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
        // Server-side rules can catch things the browser copy does not.
        setErrors(error.fieldErrors as Partial<Record<FieldKey, string>>);
        const first = (['patientName', 'phone', 'email', 'prescription'] as FieldKey[]).find(
          (key) => error.fieldErrors[key],
        );
        if (first) document.getElementById(INPUT_IDS[first])?.focus();
        setStatus('idle');
        return;
      }
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'The request could not be sent. Please try again or call the pharmacy.',
      );
      setStatus('error');
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setErrors({});
    setTouched({});
    setResult(null);
    setSubmitError('');
    setStatus('idle');
  }

  const errorKeys = (Object.keys(errors) as FieldKey[]).filter((key) => errors[key]);
  const loading = status === 'loading';

  if (status === 'success' && result) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          background: colors.surface,
          border: `1px solid ${colors.greenTintLine}`,
          borderRadius: 18,
          padding: 'clamp(26px,4vw,44px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          animation: 'bg-pop .25s ease-out',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: colors.greenTint,
            border: '1px solid #C6DCCE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ width: 16, height: 16, borderRadius: 4, background: colors.green }} />
        </span>

        <h2
          style={{
            font: `700 clamp(1.5rem,2.4vw,1.9rem)/1.2 ${fonts.display}`,
            margin: 0,
            letterSpacing: '-.018em',
          }}
        >
          Request received
        </h2>

        <p style={{ margin: 0, color: colors.body, maxWidth: '52ch' }}>
          Thanks, {result.patientFirstName} — your refill request is in. A team member will review
          it during pharmacy hours and contact you by{' '}
          {result.preferredContactMethod.toLowerCase()} to confirm timing.
        </p>

        <p
          style={{
            margin: 0,
            padding: '14px 16px',
            background: colors.blueTint,
            border: `1px solid ${colors.blueTintLine}`,
            borderRadius: 10,
            fontSize: '15.5px',
            color: '#3F5468',
          }}
        >
          Your reference is{' '}
          <strong style={{ fontFamily: fonts.mono, letterSpacing: '.04em' }}>
            {result.reference}
          </strong>
          . Quote it if you call us about this request.
        </p>

        {result.duplicateOfReference && (
          <p style={{ margin: 0, fontSize: '15.5px', color: colors.amber }}>
            This looks like a repeat of request {result.duplicateOfReference}, which we already
            have. We will only fill it once.
          </p>
        )}

        <p style={{ margin: 0, fontSize: '15.5px', color: colors.muted, maxWidth: '56ch' }}>
          This confirmation means we received your request; it isn&apos;t confirmation that the
          prescription is ready. If your medication is urgent, please call the pharmacy directly.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
          <button
            type="button"
            onClick={resetForm}
            className="bg-hover-primary"
            style={{
              font: `600 16px/1 ${fonts.display}`,
              color: colors.surface,
              background: colors.blue,
              border: `1px solid ${colors.blue}`,
              padding: '16px 24px',
              borderRadius: 11,
              cursor: 'pointer',
              minHeight: 52,
            }}
          >
            Submit another request
          </button>
          <a
            href={settings.callHref}
            className="bg-hover-border"
            style={{
              textDecoration: 'none',
              font: `600 16px/1 ${fonts.display}`,
              color: colors.ink,
              background: colors.page,
              border: `1px solid ${colors.fieldStrong}`,
              padding: '16px 22px',
              borderRadius: 11,
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 52,
            }}
          >
            {settings.callLabel}
          </a>
        </div>
      </div>
    );
  }

  const inputStyle = (key: FieldKey): React.CSSProperties => ({
    minHeight: 52,
    padding: '14px 15px',
    borderRadius: 10,
    border: `1px solid ${errors[key] ? colors.dangerBorder : colors.field}`,
    background: colors.surfaceSoft,
    fontSize: '16.5px',
    color: colors.ink,
  });

  const labelTextStyle: React.CSSProperties = { font: `600 15.5px/1.3 ${fonts.display}` };
  const helpTextStyle: React.CSSProperties = { fontSize: '14.5px', color: colors.muted };
  const errorTextStyle: React.CSSProperties = { fontSize: '14.5px', color: colors.danger };
  const fieldWrapStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 7,
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      style={{
        background: colors.surface,
        border: `1px solid ${colors.line}`,
        borderRadius: 18,
        padding: 'clamp(22px,3vw,36px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2
          style={{
            font: `700 clamp(1.35rem,2vw,1.6rem)/1.25 ${fonts.display}`,
            margin: 0,
            letterSpacing: '-.015em',
          }}
        >
          Refill request
        </h2>
        <p style={{ margin: 0, fontSize: '15.5px', color: colors.muted }}>
          Fields marked <span aria-hidden="true">*</span>
          <span className="bg-sr-only">required</span> are required.
        </p>
      </div>

      {errorKeys.length > 0 && (
        <div
          role="alert"
          style={{
            background: colors.dangerTint,
            border: `1px solid ${colors.dangerLine}`,
            borderRadius: 12,
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <strong style={{ font: `600 16px/1.3 ${fonts.display}`, color: colors.dangerDeep }}>
            Please check {errorKeys.length === 1 ? '1 field' : `${errorKeys.length} fields`} before
            submitting
          </strong>
          <ul
            style={{
              margin: 0,
              paddingLeft: 20,
              color: colors.dangerDeep,
              fontSize: 15,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            {errorKeys.map((key) => (
              <li key={key}>
                <a
                  href={`#${INPUT_IDS[key]}`}
                  style={{ color: colors.dangerDeep }}
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(INPUT_IDS[key])?.focus();
                  }}
                >
                  {FIELD_LABELS[key]} — {errors[key]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {status === 'error' && submitError && (
        <div
          role="alert"
          style={{
            background: colors.dangerTint,
            border: `1px solid ${colors.dangerLine}`,
            borderRadius: 12,
            padding: '16px 18px',
            color: colors.dangerDeep,
            fontSize: 15,
          }}
        >
          {submitError} You can also call us on {settings.phoneLine}.
        </div>
      )}

      <fieldset
        style={{
          border: 0,
          padding: 0,
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <legend style={{ ...legendStyle, padding: '0 0 6px' }}>Your details</legend>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))',
            gap: 18,
          }}
        >
          <div style={fieldWrapStyle}>
            <label htmlFor="bg-name" style={labelTextStyle}>
              Full name <span aria-hidden="true" style={{ color: colors.danger }}>*</span>
            </label>
            <input
              id="bg-name"
              name="patientName"
              type="text"
              autoComplete="name"
              className="bg-input"
              value={form.patientName}
              onChange={setField('patientName')}
              onBlur={handleBlur('patientName')}
              aria-invalid={Boolean(errors.patientName)}
              aria-describedby="bg-name-err"
              style={inputStyle('patientName')}
            />
            <span id="bg-name-err" role="alert" style={errorTextStyle}>
              {errors.patientName ?? ''}
            </span>
          </div>

          <div style={fieldWrapStyle}>
            <label htmlFor="bg-dob" style={labelTextStyle}>
              Date of birth
            </label>
            <input
              id="bg-dob"
              name="dateOfBirth"
              type="text"
              inputMode="numeric"
              placeholder="MM / DD / YYYY"
              className="bg-input"
              value={form.dateOfBirth}
              onChange={setField('dateOfBirth')}
              style={{
                minHeight: 52,
                padding: '14px 15px',
                borderRadius: 10,
                border: `1px solid ${colors.field}`,
                background: colors.surfaceSoft,
                fontSize: '16.5px',
                color: colors.ink,
                fontVariantNumeric: 'tabular-nums',
              }}
            />
            <span style={helpTextStyle}>Helps us match you to the right patient record.</span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))',
            gap: 18,
          }}
        >
          <div style={fieldWrapStyle}>
            <label htmlFor="bg-phone" style={labelTextStyle}>
              Phone <span aria-hidden="true" style={{ color: colors.danger }}>*</span>
            </label>
            <input
              id="bg-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              className="bg-input"
              value={form.phone}
              onChange={setField('phone')}
              onBlur={handleBlur('phone')}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby="bg-phone-err"
              style={{ ...inputStyle('phone'), fontVariantNumeric: 'tabular-nums' }}
            />
            <span id="bg-phone-err" role="alert" style={errorTextStyle}>
              {errors.phone ?? ''}
            </span>
          </div>

          <div style={fieldWrapStyle}>
            <label htmlFor="bg-email" style={labelTextStyle}>
              Email
            </label>
            <input
              id="bg-email"
              name="email"
              type="email"
              autoComplete="email"
              className="bg-input"
              value={form.email}
              onChange={setField('email')}
              onBlur={handleBlur('email')}
              aria-invalid={Boolean(errors.email)}
              aria-describedby="bg-email-err"
              style={inputStyle('email')}
            />
            <span id="bg-email-err" role="alert" style={errorTextStyle}>
              {errors.email ?? ''}
            </span>
          </div>
        </div>
      </fieldset>

      <fieldset
        style={{
          border: 0,
          padding: 0,
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <legend style={{ ...legendStyle, padding: '0 0 6px' }}>Prescription</legend>

        <div style={fieldWrapStyle}>
          <label htmlFor="bg-rx" style={labelTextStyle}>
            Prescription name or Rx number{' '}
            <span aria-hidden="true" style={{ color: colors.danger }}>*</span>
          </label>
          <input
            id="bg-rx"
            name="prescription"
            type="text"
            className="bg-input"
            value={form.prescription}
            onChange={setField('prescription')}
            onBlur={handleBlur('prescription')}
            aria-invalid={Boolean(errors.prescription)}
            aria-describedby="bg-rx-help bg-rx-err"
            style={inputStyle('prescription')}
          />
          <span id="bg-rx-help" style={helpTextStyle}>
            The medication name or the Rx number from your label. One request per medication is
            easiest, but you can list several.
          </span>
          <span id="bg-rx-err" role="alert" style={errorTextStyle}>
            {errors.prescription ?? ''}
          </span>
        </div>

        <div style={fieldWrapStyle}>
          <label htmlFor="bg-notes" style={labelTextStyle}>
            Anything we should know?
          </label>
          <textarea
            id="bg-notes"
            name="notes"
            rows={4}
            className="bg-input"
            value={form.notes}
            onChange={setField('notes')}
            aria-describedby="bg-notes-help"
            style={{
              padding: '14px 15px',
              borderRadius: 10,
              border: `1px solid ${colors.field}`,
              background: colors.surfaceSoft,
              fontSize: '16.5px',
              color: colors.ink,
              lineHeight: 1.6,
              resize: 'vertical',
            }}
          />
          <span id="bg-notes-help" style={helpTextStyle}>
            Timing, pickup vs. delivery, or a question for the pharmacist.
          </span>
        </div>
      </fieldset>

      <fieldset
        style={{
          border: 0,
          padding: 0,
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <legend style={{ ...legendStyle, padding: '0 0 6px' }}>How should we reach you?</legend>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {contactMethods.map((method) => {
            const checked = form.preferredContactMethod === method.label;
            return (
              <label
                key={method.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '14px 18px',
                  borderRadius: 10,
                  border: `1px solid ${checked ? colors.blue : colors.field}`,
                  background: checked ? colors.blueTint : colors.surfaceSoft,
                  cursor: 'pointer',
                  minHeight: 52,
                  font: `500 16px/1 ${fonts.body}`,
                  color: colors.ink,
                }}
              >
                <input
                  type="radio"
                  name="contactMethod"
                  value={method.label}
                  checked={checked}
                  onChange={() => chooseMethod(method.label)}
                  style={{ width: 20, height: 20, accentColor: colors.blue, margin: 0 }}
                />
                {method.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div
        style={{
          background: colors.page,
          border: `1px solid ${colors.line}`,
          borderRadius: 12,
          padding: 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <strong style={{ font: `600 15.5px/1.4 ${fonts.display}` }}>
          Please don&apos;t send sensitive medical information here
        </strong>
        <p style={{ margin: 0, fontSize: 15, color: colors.body }}>
          This form sends a refill{' '}
          <em style={{ fontStyle: 'normal', fontWeight: 600 }}>request</em> so we can call you back.
          It is not a secure medical messaging system. Leave out diagnoses, test results, and other
          private health details — we&apos;ll take those over the phone or at the counter.
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <button
          type="submit"
          disabled={loading}
          aria-disabled={loading}
          className={loading ? undefined : 'bg-hover-primary'}
          style={{
            font: `600 17px/1 ${fonts.display}`,
            color: colors.surface,
            background: loading ? '#4A7CA0' : colors.blue,
            border: `1px solid ${loading ? '#4A7CA0' : colors.blue}`,
            padding: '18px 28px',
            borderRadius: 11,
            cursor: loading ? 'progress' : 'pointer',
            minHeight: 56,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 11,
            opacity: loading ? 0.75 : 1,
          }}
        >
          {loading && (
            <span
              aria-hidden="true"
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,.35)',
                borderTopColor: colors.surface,
                animation: 'bg-spin .7s linear infinite',
              }}
            />
          )}
          {loading ? 'Sending request…' : 'Submit Refill Request'}
        </button>
        <a
          href={settings.callHref}
          className="bg-hover-card"
          style={{
            textDecoration: 'none',
            font: `600 17px/1 ${fonts.display}`,
            color: colors.ink,
            background: colors.surface,
            border: `1px solid ${colors.fieldStrong}`,
            padding: '18px 24px',
            borderRadius: 11,
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 56,
          }}
        >
          {settings.callLabel}
        </a>
      </div>
    </form>
  );
}
