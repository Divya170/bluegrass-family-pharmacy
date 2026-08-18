'use client';

import { useCallback, useEffect, useState } from 'react';
import { clientFetch } from '@/lib/client-api';
import { colors, fonts, legendStyle } from '@/lib/theme';
import type { Paginated, RefillRequest, RefillStatus } from '@/lib/types';
import { EmptyState, ErrorState, SkeletonCard } from './States';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'received', label: 'Received' },
  { value: 'in_review', label: 'In review' },
  { value: 'awaiting_prescriber', label: 'Awaiting prescriber' },
  { value: 'ready', label: 'Ready for pickup' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_COLORS: Record<RefillStatus, string> = {
  received: colors.blue,
  in_review: colors.blue,
  awaiting_prescriber: colors.amber,
  ready: colors.green,
  completed: colors.muted,
  cancelled: colors.danger,
};

export function RequestManager({ initialStatus = 'all' }: { initialStatus?: string }) {
  const [data, setData] = useState<Paginated<RefillRequest> | null>(null);
  const [status, setStatus] = useState(initialStatus);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<RefillRequest | null>(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (status !== 'all') params.set('status', status);
    if (search.trim()) params.set('search', search.trim());

    clientFetch<Paginated<RefillRequest>>(`/refill-requests?${params}`, { auth: true })
      .then(setData)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : 'Could not load requests.'),
      )
      .finally(() => setLoading(false));
  }, [page, status, search]);

  // Debounced so typing in the search box does not fire a request per keystroke.
  useEffect(() => {
    const timer = window.setTimeout(load, search ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  async function openDetail(id: number) {
    setActionError('');
    try {
      setSelected(await clientFetch<RefillRequest>(`/refill-requests/${id}`, { auth: true }));
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Could not open that request.');
    }
  }

  async function changeStatus(id: number, next: RefillStatus, note: string) {
    setActionError('');
    try {
      await clientFetch(`/refill-requests/${id}/status`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status: next, statusNote: note }),
      });
      await openDetail(id);
      load();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Could not update that request.');
    }
  }

  async function remove(id: number) {
    if (!window.confirm('Delete this request permanently? This cannot be undone.')) return;
    setActionError('');
    try {
      await clientFetch(`/refill-requests/${id}`, { method: 'DELETE', auth: true });
      setSelected(null);
      load();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Could not delete that request.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'flex-end',
          background: colors.surface,
          border: `1px solid ${colors.line}`,
          borderRadius: 14,
          padding: 18,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 240px' }}>
          <label htmlFor="req-search" style={legendStyle}>
            Search
          </label>
          <input
            id="req-search"
            type="search"
            placeholder="Name, medication, reference, phone"
            className="bg-input"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            style={controlStyle}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '0 1 220px' }}>
          <label htmlFor="req-status" style={legendStyle}>
            Status
          </label>
          <select
            id="req-status"
            className="bg-input"
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
            style={controlStyle}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && <ErrorState description={actionError} />}

      {loading && <SkeletonCard height={220} />}

      {!loading && error && <ErrorState description={error} onRetry={load} />}

      {!loading && !error && data && data.items.length === 0 && (
        <EmptyState
          title="No requests match"
          description="Try a different status or clear the search. New patient requests appear here as soon as they are submitted."
        />
      )}

      {!loading && !error && data && data.items.length > 0 && (
        <>
          <div
            className="bg-table-scroll"
            style={{
              background: colors.surface,
              border: `1px solid ${colors.line}`,
              borderRadius: 14,
            }}
          >
            <table>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: `1px solid ${colors.line}` }}>
                  {['Reference', 'Patient', 'Medication', 'Contact by', 'Status', ''].map(
                    (heading) => (
                      <th
                        key={heading}
                        scope="col"
                        style={{ ...legendStyle, padding: '14px 16px', whiteSpace: 'nowrap' }}
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {data.items.map((request) => (
                  <tr key={request.id} style={{ borderBottom: `1px solid ${colors.lineSoft}` }}>
                    <td style={{ ...cellStyle, fontFamily: fonts.mono, fontSize: 14 }}>
                      {request.reference}
                      {request.flaggedForPhi && (
                        <span
                          title="Possible health details in the message"
                          style={{ marginLeft: 8, color: colors.amber }}
                        >
                          ⚑
                        </span>
                      )}
                    </td>
                    <td style={cellStyle}>{request.patientName}</td>
                    <td style={cellStyle}>{request.prescription}</td>
                    <td style={cellStyle}>{request.preferredContactMethod}</td>
                    <td style={cellStyle}>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: STATUS_COLORS[request.status],
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {STATUS_OPTIONS.find((option) => option.value === request.status)?.label ??
                          request.status}
                      </span>
                    </td>
                    <td style={cellStyle}>
                      <button
                        type="button"
                        onClick={() => openDetail(request.id)}
                        className="bg-hover-border"
                        style={{
                          font: `600 14px/1 ${fonts.display}`,
                          color: colors.ink,
                          background: colors.surface,
                          border: `1px solid ${colors.fieldStrong}`,
                          padding: '9px 14px',
                          borderRadius: 8,
                          cursor: 'pointer',
                          minHeight: 38,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: 14, color: colors.muted }}>
              Page {data.page} of {data.totalPages} · {data.total} request
              {data.total === 1 ? '' : 's'}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                disabled={!data.hasPrevious}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                style={pagerStyle(!data.hasPrevious)}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!data.hasNext}
                onClick={() => setPage((value) => value + 1)}
                style={pagerStyle(!data.hasNext)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {selected && (
        <RequestDetail
          request={selected}
          onClose={() => setSelected(null)}
          onChangeStatus={changeStatus}
          onDelete={remove}
        />
      )}
    </div>
  );
}

function RequestDetail({
  request,
  onClose,
  onChangeStatus,
  onDelete,
}: {
  request: RefillRequest;
  onClose: () => void;
  onChangeStatus: (id: number, status: RefillStatus, note: string) => void;
  onDelete: (id: number) => void;
}) {
  const [note, setNote] = useState('');
  const transitions = request.allowedTransitions ?? [];

  return (
    <div
      role="dialog"
      aria-label={`Request ${request.reference}`}
      style={{
        background: colors.surface,
        border: `1px solid ${colors.line}`,
        borderRadius: 16,
        padding: 'clamp(20px,3vw,28px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ font: `700 20px/1.25 ${fonts.display}`, margin: '0 0 4px' }}>
            {request.patientName}
          </h2>
          <span style={{ fontFamily: fonts.mono, fontSize: 14, color: colors.muted }}>
            {request.reference} · {request.statusLabel ?? request.status}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="bg-hover-border"
          style={{
            font: `600 14px/1 ${fonts.display}`,
            color: colors.ink,
            background: colors.surface,
            border: `1px solid ${colors.fieldStrong}`,
            padding: '9px 14px',
            borderRadius: 8,
            cursor: 'pointer',
            minHeight: 38,
            alignSelf: 'flex-start',
          }}
        >
          Close
        </button>
      </div>

      {request.flaggedForPhi && (
        <div
          style={{
            background: colors.amberTint,
            border: `1px solid ${colors.amberLine}`,
            borderRadius: 10,
            padding: '12px 14px',
            fontSize: 15,
            color: colors.amber,
          }}
        >
          This message may contain health details sent through an unsecured form. Continue the
          conversation by phone.
        </div>
      )}

      <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14 }}>
        {[
          { term: 'Medication', value: request.prescription },
          { term: 'Phone', value: request.phone },
          { term: 'Email', value: request.email || '—' },
          { term: 'Date of birth', value: request.dateOfBirth || '—' },
          { term: 'Preferred contact', value: request.preferredContactMethod },
          { term: 'Submitted', value: new Date(request.createdAt).toLocaleString() },
        ].map((row) => (
          <div key={row.term} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <dt style={legendStyle}>{row.term}</dt>
            <dd style={{ margin: 0, fontSize: '15.5px', wordBreak: 'break-word' }}>{row.value}</dd>
          </div>
        ))}
      </dl>

      {request.notes && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={legendStyle}>Patient note</span>
          <p
            style={{
              margin: 0,
              fontSize: '15.5px',
              color: colors.body,
              background: colors.page,
              border: `1px solid ${colors.line}`,
              borderRadius: 10,
              padding: '12px 14px',
            }}
          >
            {request.notes}
          </p>
        </div>
      )}

      <div
        style={{
          borderTop: `1px solid ${colors.lineSoft}`,
          paddingTop: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <span style={legendStyle}>Move this request on</span>
        <input
          type="text"
          placeholder="Add a note for the team (optional)"
          className="bg-input"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          style={controlStyle}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {transitions.length === 0 ? (
            <span style={{ fontSize: 15, color: colors.muted }}>
              This request is closed — no further changes are possible.
            </span>
          ) : (
            transitions.map((transition) => (
              <button
                key={transition.value}
                type="button"
                onClick={() => onChangeStatus(request.id, transition.value, note)}
                className="bg-hover-primary"
                style={{
                  font: `600 15px/1 ${fonts.display}`,
                  color: colors.surface,
                  background: colors.blue,
                  border: `1px solid ${colors.blue}`,
                  padding: '12px 18px',
                  borderRadius: 9,
                  cursor: 'pointer',
                  minHeight: 44,
                }}
              >
                {transition.label}
              </button>
            ))
          )}
          <button
            type="button"
            onClick={() => onDelete(request.id)}
            style={{
              font: `600 15px/1 ${fonts.display}`,
              color: colors.dangerDeep,
              background: colors.dangerTint,
              border: `1px solid ${colors.dangerLine}`,
              padding: '12px 18px',
              borderRadius: 9,
              cursor: 'pointer',
              minHeight: 44,
              marginLeft: 'auto',
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

const controlStyle: React.CSSProperties = {
  minHeight: 46,
  padding: '11px 14px',
  borderRadius: 9,
  border: `1px solid ${colors.field}`,
  background: colors.surfaceSoft,
  fontSize: 15.5,
  color: colors.ink,
  width: '100%',
};

const cellStyle: React.CSSProperties = {
  padding: '14px 16px',
  fontSize: '15px',
  verticalAlign: 'top',
};

function pagerStyle(disabled: boolean): React.CSSProperties {
  return {
    font: `600 14.5px/1 ${fonts.display}`,
    color: disabled ? colors.mutedLight : colors.ink,
    background: colors.surface,
    border: `1px solid ${colors.fieldStrong}`,
    padding: '11px 16px',
    borderRadius: 8,
    cursor: disabled ? 'not-allowed' : 'pointer',
    minHeight: 42,
  };
}
