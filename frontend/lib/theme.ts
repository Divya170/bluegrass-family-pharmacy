/**
 * Design tokens transcribed from the approved static build. Every colour and
 * font declaration in the app resolves through here so the visual identity has
 * exactly one source of truth.
 */
export const colors = {
  ink: '#14263C',
  inkSoft: '#1A2E48',
  inkLift: '#1B3350',
  body: '#4A5C6E',
  muted: '#5B6B7C',
  mutedLight: '#8A95A1',
  page: '#FAF9F6',
  surface: '#FFFFFF',
  surfaceSoft: '#FDFDFC',
  line: '#E4E2DB',
  lineSoft: '#EDEBE4',
  field: '#D6DEE5',
  fieldStrong: '#CFD8E0',
  blue: '#1F5D8C',
  blueDark: '#17496F',
  blueTint: '#EAF1F6',
  blueTintLine: '#D3E1EC',
  blueWash: '#F2F8FC',
  green: '#3D7A58',
  greenTint: '#E8F1EA',
  greenTintLine: '#D2E4D8',
  greenDeep: '#2F6A4C',
  mint: '#7FB79A',
  sky: '#5FA0D6',
  danger: '#B4453F',
  dangerDeep: '#8E2A2A',
  dangerTint: '#FDF2F2',
  dangerLine: '#EBC7C7',
  dangerBorder: '#C4544D',
  amber: '#8A6D2F',
  amberTint: '#FBF3E0',
  amberLine: '#EFDFB8',
  onDark: '#B9C6D2',
  onDarkSoft: '#AFC0CF',
  onDarkFaint: '#93A6B8',
  onDarkLine: '#2C4058',
  onDarkLineSoft: '#26405A',
  onDarkBorder: '#46617D',
  onDarkHeading: '#EEF2F6',
  footerLink: '#D5DEE6',
  footerLabel: '#7C8FA3',
  dashed: '#CFC9B8',
} as const;

export const fonts = {
  display: "'Figtree', sans-serif",
  body: "'Public Sans', ui-sans-serif, system-ui, sans-serif",
  mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

export const shell = {
  maxWidth: 1200,
  padX: 'clamp(20px,5vw,56px)',
} as const;

/** The amber "To confirm" chip used wherever content awaits pharmacy sign-off. */
export const pendingChipStyle = {
  alignSelf: 'flex-start',
  font: `500 11px/1 ${fonts.mono}`,
  letterSpacing: '.07em',
  textTransform: 'uppercase',
  color: colors.amber,
  background: colors.amberTint,
  border: `1px solid ${colors.amberLine}`,
  borderRadius: 999,
  padding: '6px 10px',
} as const;

export const eyebrowStyle = {
  font: `600 12px/1 ${fonts.body}`,
  letterSpacing: '.13em',
  textTransform: 'uppercase',
} as const;

export const legendStyle = {
  font: `600 11.5px/1 ${fonts.body}`,
  letterSpacing: '.11em',
  textTransform: 'uppercase',
  color: colors.muted,
} as const;
