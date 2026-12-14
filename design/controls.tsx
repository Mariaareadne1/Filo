import { ReactNode } from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Glass } from './Glass';
import { Icon, PressableScale, Text, haptic } from './primitives';
import { makeStyles, useTheme } from './theme';
import { CategoryMark } from './CategoryMark';
import { CONTROL, HIT, RADIUS, SPACE } from './tokens';
import type { Category } from '../lib/categories';

// ─── GlassChip ────────────────────────────────────────────────────────
interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  symbol?: string;
  fallback?: string;
  /** Filo's own category mark; preferred over an SF Symbol. */
  mark?: Category;
  testID?: string;
}

/** Filter chip floating over the map. Selected = ink (filters are never red). */
export function GlassChip({ label, selected, onPress, symbol, fallback, mark, testID }: ChipProps) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={() => { haptic.select(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      testID={testID}
    >
      <Glass variant="clear" interactive tint={selected ? colors.ink : undefined} style={s.chip}>
        {mark ? <CategoryMark category={mark} size={15} color={selected ? colors.onInk : colors.ink} />
          : symbol ? <Icon name={symbol} fallback={fallback ?? ''} size={13} color={selected ? colors.onInk : colors.ink} /> : null}
        <Text variant="label" style={{ color: selected ? colors.onInk : colors.ink }}>{label}</Text>
      </Glass>
    </PressableScale>
  );
}

// ─── Segmented (glass) ────────────────────────────────────────────────
interface SegmentedProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  accessibilityLabel: string;
}

export function GlassSegmented<T extends string>({ value, options, onChange, accessibilityLabel }: SegmentedProps<T>) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <Glass style={s.segmented}>
      <View style={s.segmentedRow} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
        {options.map((o) => {
          const active = o.value === value;
          return (
            <PressableScale
              key={o.value}
              style={[s.segment, active && { backgroundColor: colors.ink }]}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={o.label}
              onPress={() => { if (!active) { haptic.select(); onChange(o.value); } }}
            >
              <Text variant="label" tone={active ? undefined : 'secondary'} style={active ? { color: colors.onInk } : undefined}>{o.label}</Text>
            </PressableScale>
          );
        })}
      </View>
    </Glass>
  );
}

// ─── Round glass icon button ──────────────────────────────────────────
interface IconButtonProps {
  symbol: string;
  fallback: string;
  label: string;
  onPress: () => void;
  size?: number;
  tint?: string;
  iconColor?: string;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function GlassIconButton({ symbol, fallback, label, onPress, size = HIT, tint, iconColor, busy, style, testID }: IconButtonProps) {
  const { colors } = useTheme();
  return (
    <PressableScale onPress={onPress} disabled={busy} accessibilityLabel={label} accessibilityState={{ busy: !!busy }} testID={testID} style={style}>
      <Glass radius={size / 2} interactive tint={tint} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {busy ? <ActivityIndicator color={iconColor ?? colors.ink} /> : <Icon name={symbol} fallback={fallback} size={size * 0.42} color={iconColor ?? colors.ink} />}
      </Glass>
    </PressableScale>
  );
}

// ─── Solid buttons (sheets, forms) ────────────────────────────────────
interface ButtonProps {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'quiet' | 'danger';
  symbol?: string;
  fallback?: string;
  busy?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityHint?: string;
  /** Overrides the label for screen readers ("Follow @dee"). */
  accessibilityLabel?: string;
  /** Extends the tap area of compact (CONTROL.sm) buttons to 44pt. */
  hitSlop?: number;
  children?: ReactNode;
}

export function Button({ label, onPress, kind = 'primary', symbol, fallback, busy, disabled, style, testID, accessibilityHint, accessibilityLabel, hitSlop }: ButtonProps) {
  const s = useStyles();
  const { colors } = useTheme();
  // Primary is ink: red is reserved for "yours" (docs/design-language.md §1).
  // Destructive is ink text with a trash mark, always behind a confirm.
  const bg = { primary: colors.ink, secondary: colors.surfaceSunk, quiet: 'transparent', danger: 'transparent' }[kind];
  const fg = { primary: colors.onInk, secondary: colors.ink, quiet: colors.ink, danger: colors.ink }[kind];
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ busy: !!busy, disabled: !!disabled }}
      hitSlop={hitSlop}
      testID={testID}
      style={[s.button, { backgroundColor: bg }, (kind === 'quiet' || kind === 'danger') && s.buttonBare, style]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {symbol || kind === 'danger'
            ? <Icon name={symbol ?? 'trash'} fallback={fallback ?? ''} size={16} color={fg} />
            : null}
          <Text variant="bodyStrong" style={{ color: fg }}>{label}</Text>
        </>
      )}
    </PressableScale>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    chip: {
      flexDirection: 'row', alignItems: 'center', gap: SPACE.sm,
      paddingHorizontal: SPACE.md + SPACE.xxs, minHeight: CONTROL.sm, justifyContent: 'center',
    },
    segmented: { padding: SPACE.xs },
    segmentedRow: { flexDirection: 'row' },
    segment: {
      minHeight: CONTROL.sm, paddingHorizontal: SPACE.lg, borderRadius: RADIUS.capsule,
      alignItems: 'center', justifyContent: 'center',
    },
    button: {
      minHeight: CONTROL.lg, borderRadius: RADIUS.md, paddingHorizontal: SPACE.lg,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACE.sm,
      borderWidth: StyleSheet.hairlineWidth, borderColor: c.hairline,
    },
    buttonBare: { borderWidth: 0 },
  }),
);
