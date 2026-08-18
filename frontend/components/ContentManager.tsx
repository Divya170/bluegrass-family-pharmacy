'use client';

import { useCallback, useEffect, useState } from 'react';
import { clientFetch } from '@/lib/client-api';
import { colors, fonts, legendStyle } from '@/lib/theme';
import type { Article, Faq, Resource, Service, TeamMember } from '@/lib/types';
import { EmptyState, ErrorState, SkeletonCard } from './States';

type Tab = 'services' | 'faqs' | 'resources' | 'articles' | 'team';

const TABS: { id: Tab; label: string; endpoint: string }[] = [
  { id: 'services', label: 'Services', endpoint: '/services/all' },
  { id: 'faqs', label: 'FAQs', endpoint: '/faqs/all' },
  { id: 'resources', label: 'Resources', endpoint: '/resources/all' },
  { id: 'articles', label: 'Guides', endpoint: '/articles/all' },
  { id: 'team', label: 'Team', endpoint: '/team/all' },
];

/** Field definitions per content type, used to render both create and edit forms. */
const FIELDS: Record<Tab, { name: string; label: string; type?: 'text' | 'textarea' | 'checkbox' }[]> = {
  services: [
    { name: 'name', label: 'Name' },
    { name: 'tag', label: 'Tag' },
    { name: 'shortDescription', label: 'Short description', type: 'textarea' },
    { name: 'body', label: 'Body', type: 'textarea' },
    { name: 'benefit', label: 'Why it helps', type: 'textarea' },
    { name: 'photoLabel', label: 'Photo label' },
    { name: 'pendingNote', label: 'To-confirm note' },
    { name: 'isCore', label: 'Core service', type: 'checkbox' },
    { name: 'isActive', label: 'Visible on site', type: 'checkbox' },
  ],
  faqs: [
    { name: 'category', label: 'Category' },
    { name: 'question', label: 'Question', type: 'textarea' },
    { name: 'answer', label: 'Answer', type: 'textarea' },
    { name: 'pendingNote', label: 'To-confirm note' },
    { name: 'isPublished', label: 'Published', type: 'checkbox' },
  ],
  resources: [
    { name: 'category', label: 'Category' },
    { name: 'title', label: 'Title' },
    { name: 'blurb', label: 'Blurb', type: 'textarea' },
    { name: 'source', label: 'Source host' },
    { name: 'href', label: 'URL' },
    { name: 'isFeatured', label: 'Feature on home page', type: 'checkbox' },
    { name: 'isPublished', label: 'Published', type: 'checkbox' },
  ],
  articles: [
    { name: 'category', label: 'Category' },
    { name: 'title', label: 'Title' },
    { name: 'blurb', label: 'Blurb', type: 'textarea' },
    { name: 'body', label: 'Body', type: 'textarea' },
  ],
  team: [
    { name: 'name', label: 'Name' },
    { name: 'role', label: 'Role' },
    { name: 'photoLabel', label: 'Photo label' },
    { name: 'isConfirmed', label: 'Details confirmed', type: 'checkbox' },
    { name: 'isPublished', label: 'Visible on site', type: 'checkbox' },
  ],
};

type Row = Service | Faq | Resource | Article | TeamMember;

export function ContentManager() {
  const [tab, setTab] = useState<Tab>('services');
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);

  const endpoint = TABS.find((entry) => entry.id === tab)!.endpoint;
  const base = `/${tab === 'faqs' ? 'faqs' : tab}`;

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    clientFetch<Row[]>(endpoint, { auth: true })
      .then(setRows)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : 'Could not load this content.'),
      )
      .finally(() => setLoading(false));
  }, [endpoint]);

  useEffect(load, [load]);

  async function save(values: Record<string, unknown>, id?: number) {
    setActionError('');
    try {
      await clientFetch(id ? `${base}/${id}` : base, {
        method: id ? 'PATCH' : 'POST',
        auth: true,
        body: JSON.stringify(values),
      });
      setEditing(null);
      setCreating(false);
      load();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Could not save those changes.');
    }
  }

  async function remove(id: number) {
    if (!window.confirm('Delete this item? This cannot be undone.')) return;
    setActionError('');
    try {
      await clientFetch(`${base}/${id}`, { method: 'DELETE', auth: true });
      load();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Could not delete that item.');
    }
  }

  async function changeArticleStatus(id: number, status: string) {
    const reviewedBy =
      status === 'published'
        ? window.prompt('Name the licensed pharmacist who reviewed this guide:') ?? ''
        : undefined;
    setActionError('');
    try {
      await clientFetch(`/articles/${id}/status`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status, ...(reviewedBy ? { reviewedBy } : {}) }),
      });
      load();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Could not change that status.');
    }
  }

  function primaryLabel(row: Row): string {
    return (
      (row as Service).name ??
      (row as Faq).question ??
      (row as Resource).title ??
      (row as TeamMember).name ??
      'Untitled'
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {TABS.map((entry) => {
          const active = entry.id === tab;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => {
                setTab(entry.id);
                setEditing(null);
                setCreating(false);
              }}
              aria-pressed={active}
              style={{
                font: `600 15px/1 ${fonts.display}`,
                padding: '12px 18px',
                borderRadius: 999,
                cursor: 'pointer',
                minHeight: 44,
                border: `1px solid ${active ? colors.ink : colors.field}`,
                background: active ? colors.ink : colors.surface,
                color: active ? colors.surface : colors.ink,
              }}
            >
              {entry.label}
            </button>
          );
        })}
      </div>

      {actionError && <ErrorState description={actionError} />}

      <div>
        <button
          type="button"
          onClick={() => {
            setCreating(true);
            setEditing(null);
          }}
          className="bg-hover-primary"
          style={{
            font: `600 15px/1 ${fonts.display}`,
            color: colors.surface,
            background: colors.blue,
            border: `1px solid ${colors.blue}`,
            padding: '13px 20px',
            borderRadius: 10,
            cursor: 'pointer',
            minHeight: 46,
          }}
        >
          Add new
        </button>
      </div>

      {creating && (
        <ContentForm
          tab={tab}
          initial={{}}
          onCancel={() => setCreating(false)}
          onSave={(values) => save(values)}
        />
      )}

      {editing && (
        <ContentForm
          tab={tab}
          initial={editing as unknown as Record<string, unknown>}
          onCancel={() => setEditing(null)}
          onSave={(values) => save(values, (editing as { id: number }).id)}
        />
      )}

      {loading && <SkeletonCard height={200} />}
      {!loading && error && <ErrorState description={error} onRetry={load} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState title="Nothing here yet" description="Use “Add new” to create the first item." />
      )}

      {!loading && !error && rows.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {rows.map((row) => {
            const id = (row as { id: number }).id;
            const article = tab === 'articles' ? (row as Article) : null;
            return (
              <div
                key={id}
                style={{
                  background: colors.surface,
                  border: `1px solid ${colors.line}`,
                  borderRadius: 12,
                  padding: '16px 18px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 12,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 260px' }}>
                  <strong style={{ font: `600 16px/1.35 ${fonts.display}`, display: 'block' }}>
                    {primaryLabel(row)}
                  </strong>
                  <span style={{ fontSize: 14, color: colors.muted }}>
                    {article
                      ? `${article.category} · ${article.status.replace('_', ' ')}`
                      : (row as Faq).category ?? (row as Service).tag ?? (row as TeamMember).role}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {article && article.status !== 'published' && (
                    <button
                      type="button"
                      onClick={() => changeArticleStatus(id, 'published')}
                      style={smallButton(colors.green, colors.greenTint)}
                    >
                      Publish
                    </button>
                  )}
                  {article && article.status === 'published' && (
                    <button
                      type="button"
                      onClick={() => changeArticleStatus(id, 'draft')}
                      style={smallButton(colors.amber, colors.amberTint)}
                    >
                      Unpublish
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(row);
                      setCreating(false);
                    }}
                    style={smallButton(colors.ink, colors.surface)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(id)}
                    style={smallButton(colors.dangerDeep, colors.dangerTint)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ContentForm({
  tab,
  initial,
  onCancel,
  onSave,
}: {
  tab: Tab;
  initial: Record<string, unknown>;
  onCancel: () => void;
  onSave: (values: Record<string, unknown>) => void;
}) {
  const fields = FIELDS[tab];
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const seed: Record<string, unknown> = {};
    for (const field of fields) {
      seed[field.name] =
        initial[field.name] ?? (field.type === 'checkbox' ? false : '');
    }
    // Services carry their bullet list as newline-separated text for editing.
    if (tab === 'services') {
      seed.details = ((initial.detailTexts as string[]) ?? []).join('\n');
    }
    return seed;
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const payload: Record<string, unknown> = { ...values };
    if (tab === 'services') {
      payload.details = String(values.details ?? '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    }
    // Empty optional notes should clear the field rather than send "".
    if ('pendingNote' in payload && payload.pendingNote === '') payload.pendingNote = null;
    onSave(payload);
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: colors.surface,
        border: `1px solid ${colors.blueTintLine}`,
        borderRadius: 14,
        padding: 'clamp(18px,3vw,26px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      {fields.map((field) => (
        <div key={field.name} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {field.type === 'checkbox' ? (
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '15.5px' }}>
              <input
                type="checkbox"
                checked={Boolean(values[field.name])}
                onChange={(event) =>
                  setValues((previous) => ({ ...previous, [field.name]: event.target.checked }))
                }
                style={{ width: 20, height: 20, accentColor: colors.blue }}
              />
              {field.label}
            </label>
          ) : (
            <>
              <label htmlFor={`f-${field.name}`} style={legendStyle}>
                {field.label}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  id={`f-${field.name}`}
                  rows={3}
                  className="bg-input"
                  value={String(values[field.name] ?? '')}
                  onChange={(event) =>
                    setValues((previous) => ({ ...previous, [field.name]: event.target.value }))
                  }
                  style={{ ...fieldStyle, resize: 'vertical' }}
                />
              ) : (
                <input
                  id={`f-${field.name}`}
                  type="text"
                  className="bg-input"
                  value={String(values[field.name] ?? '')}
                  onChange={(event) =>
                    setValues((previous) => ({ ...previous, [field.name]: event.target.value }))
                  }
                  style={fieldStyle}
                />
              )}
            </>
          )}
        </div>
      ))}

      {tab === 'services' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="f-details" style={legendStyle}>
            Good-to-know bullets (one per line)
          </label>
          <textarea
            id="f-details"
            rows={3}
            className="bg-input"
            value={String(values.details ?? '')}
            onChange={(event) =>
              setValues((previous) => ({ ...previous, details: event.target.value }))
            }
            style={{ ...fieldStyle, resize: 'vertical' }}
          />
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="submit"
          className="bg-hover-primary"
          style={{
            font: `600 15px/1 ${fonts.display}`,
            color: colors.surface,
            background: colors.blue,
            border: `1px solid ${colors.blue}`,
            padding: '13px 20px',
            borderRadius: 10,
            cursor: 'pointer',
            minHeight: 46,
          }}
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-hover-border"
          style={{
            font: `600 15px/1 ${fonts.display}`,
            color: colors.ink,
            background: colors.surface,
            border: `1px solid ${colors.fieldStrong}`,
            padding: '13px 20px',
            borderRadius: 10,
            cursor: 'pointer',
            minHeight: 46,
          }}
        >
          Cancel
        </button>
      </div>
    </form>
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

function smallButton(color: string, background: string): React.CSSProperties {
  return {
    font: `600 14px/1 ${fonts.display}`,
    color,
    background,
    border: `1px solid ${background === colors.surface ? colors.fieldStrong : 'transparent'}`,
    padding: '9px 14px',
    borderRadius: 8,
    cursor: 'pointer',
    minHeight: 38,
  };
}
