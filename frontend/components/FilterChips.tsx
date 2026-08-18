'use client';

import { colors, fonts } from '@/lib/theme';

/** Pill filters used on the FAQ and resources pages. */
export function FilterChips({
  categories,
  active,
  onChange,
  label,
}: {
  categories: string[];
  active: string;
  onChange: (category: string) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}
    >
      {categories.map((category) => {
        const isActive = category === active;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            aria-pressed={isActive}
            className="bg-hover-border"
            style={{
              font: `600 15px/1 ${fonts.display}`,
              padding: '13px 18px',
              borderRadius: 999,
              cursor: 'pointer',
              minHeight: 48,
              border: `1px solid ${isActive ? colors.ink : colors.field}`,
              background: isActive ? colors.ink : colors.surface,
              color: isActive ? colors.surface : colors.ink,
            }}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
