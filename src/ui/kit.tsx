import Ionicons from '@expo/vector-icons/Ionicons';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FONT, RADIUS, SPACE, useColors } from './theme';

type SF = ComponentProps<typeof SymbolView>['name'];
type Ion = ComponentProps<typeof Ionicons>['name'];

/** Équivalent Ionicons de chaque symbole SF utilisé, pour le site (hors iOS). */
const WEB_ICON: Record<string, Ion> = {
  'barcode.viewfinder': 'scan-outline',
  checkmark: 'checkmark',
  'chevron.down': 'chevron-down',
  'chevron.left': 'chevron-back',
  'chevron.right': 'chevron-forward',
  'ellipsis.circle': 'ellipsis-horizontal-circle',
  plus: 'add',
  'plus.circle.fill': 'add-circle',
  xmark: 'close',
  'battery.25': 'battery-half-outline',
  scalemass: 'scale-outline',
  'chart.line.flattrend.xyaxis': 'trending-up-outline',
  'figure.strengthtraining.traditional': 'barbell-outline',
  'fork.knife': 'restaurant-outline',
  calendar: 'calendar-outline',
  'square.and.pencil': 'create-outline',
  'checkmark.circle.fill': 'checkmark-circle',
  circle: 'ellipse-outline',
  star: 'star-outline',
  'star.fill': 'star',
  'person.crop.circle': 'person-circle-outline',
  'play.fill': 'play',
  'pause.fill': 'pause',
  'line.3.horizontal': 'reorder-three-outline',
  'info.circle': 'information-circle-outline',
};

/** Icône SF Symbols sur iPhone, Ionicons sur le site, caractère de secours sinon. */
export function Icon({ name, size = 20, color, glyph }: { name: SF; size?: number; color?: string; glyph: string }) {
  const c = useColors();
  const tint = color ?? c.ink;
  const web = WEB_ICON[name as string];
  const fallback = web ? (
    <Ionicons name={web} size={size} color={tint} />
  ) : (
    <Text style={{ fontSize: size * 0.9, color: tint, lineHeight: size, textAlign: 'center', width: size }}>{glyph}</Text>
  );
  return <SymbolView name={name} size={size} tintColor={tint} fallback={fallback} />;
}

export function Screen({
  title,
  subtitle,
  right,
  children,
  tab = false,
  scroll = true,
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  /** Écran d'onglet : pas d'en-tête natif, on dessine le titre. */
  tab?: boolean;
  scroll?: boolean;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const head = title ? (
    <View style={styles.head}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: c.ink }]} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={[styles.subtitle, { color: c.muted }]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  ) : null;
  const pad = { paddingTop: tab ? insets.top + SPACE.m : SPACE.l, paddingBottom: insets.bottom + 96 };
  if (!scroll) {
    return (
      <View style={[styles.screen, { backgroundColor: c.bg, paddingTop: pad.paddingTop }]}>
        {head}
        {children}
      </View>
    );
  }
  return (
    <ScrollView
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={[styles.screen, pad]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
      contentInsetAdjustmentBehavior="automatic">
      {head}
      {children}
    </ScrollView>
  );
}

export function Section({ title, action, children, style }: { title?: string; action?: ReactNode; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[{ marginBottom: SPACE.xl }, style]}>
      {title || action ? (
        <View style={styles.sectionHead}>
          {title ? <Text style={[styles.sectionTitle, { color: c.muted }]}>{title}</Text> : <View />}
          {action}
        </View>
      ) : null}
      <View style={[styles.group, { backgroundColor: c.surface }]}>{children}</View>
    </View>
  );
}

export function Row({
  title,
  subtitle,
  detail,
  onPress,
  onLongPress,
  left,
  right,
  chevron = !!onPress,
  last = false,
  danger = false,
}: {
  title: string;
  subtitle?: string;
  detail?: string;
  onPress?: () => void;
  onLongPress?: () => void;
  left?: ReactNode;
  right?: ReactNode;
  chevron?: boolean;
  last?: boolean;
  danger?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={!onPress && !onLongPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? c.fill : 'transparent' }]}>
      {left}
      <View style={[styles.rowBody, !last && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <View style={{ flex: 1, paddingVertical: SPACE.m }}>
          <Text style={[styles.rowTitle, { color: danger ? c.redText : c.ink }]} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.rowSub, { color: c.muted }]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {detail ? <Text style={[styles.rowDetail, { color: c.muted }]}>{detail}</Text> : null}
        {right}
        {chevron ? <Icon name="chevron.right" size={13} color={c.muted} glyph="›" /> : null}
      </View>
    </Pressable>
  );
}

type ButtonKind = 'primary' | 'secondary' | 'plain' | 'danger';

export function Button({
  label,
  onPress,
  kind = 'primary',
  big = false,
  disabled = false,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: ButtonKind;
  big?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const bg = kind === 'primary' ? c.primary : kind === 'secondary' ? c.fill : 'transparent';
  const fg = kind === 'primary' ? c.onPrimary : kind === 'danger' ? c.redText : kind === 'plain' ? c.primaryText : c.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        big && styles.buttonBig,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        style,
      ]}>
      {icon}
      <Text style={[styles.buttonText, big && styles.buttonTextBig, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** Chiffres condensés, comme le marquage d'un disque. */
export function Num({ children, size = 28, color, style }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ fontFamily: FONT.numeral, fontSize: size, lineHeight: size * 1.1, color: color ?? c.ink, fontVariant: ['tabular-nums'] }, style]}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ color: c.muted, fontSize: 14, lineHeight: 19 }, style]}>{children}</Text>;
}

export function Body({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ color: c.ink, fontSize: 16, lineHeight: 22 }, style]}>{children}</Text>;
}

export function Bar({ value, target, color, height = 8 }: { value: number; target: number; color: string; height?: number }) {
  const c = useColors();
  const ratio = target > 0 ? Math.min(1, value / target) : 0;
  const over = target > 0 && value > target * 1.05;
  return (
    <View style={{ height, borderRadius: height, backgroundColor: c.fill, overflow: 'hidden' }}>
      <View style={{ width: `${ratio * 100}%`, height, borderRadius: height, backgroundColor: over ? c.redText : color }} />
    </View>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const c = useColors();
  return (
    <View style={[styles.segment, { backgroundColor: c.fill }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={[styles.segmentItem, on && { backgroundColor: c.surface }]}>
            <Text style={{ color: on ? c.ink : c.muted, fontWeight: on ? '600' : '400', fontSize: 15 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, suffix, style, ...input }: TextInputProps & { label: string; suffix?: string; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[styles.field, { borderBottomColor: c.line }, style]}>
      <Text style={{ color: c.ink, fontSize: 16, flex: 1 }}>{label}</Text>
      <TextInput
        placeholderTextColor={c.muted}
        {...input}
        style={{ color: c.ink, fontSize: 16, textAlign: 'right', minWidth: 80, paddingVertical: SPACE.s }}
      />
      {suffix ? <Text style={{ color: c.muted, fontSize: 16, marginLeft: SPACE.xs }}>{suffix}</Text> : null}
    </View>
  );
}

/** Champ numérique (virgule ou point). Valide à la sortie du champ. */
export function NumberInput({
  value,
  onChange,
  size = 26,
  width = 72,
  decimals = true,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  size?: number;
  width?: number;
  decimals?: boolean;
  label: string;
}) {
  const c = useColors();
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (value === 0 ? '' : formatNumber(value));
  const commit = () => {
    if (text === null) return;
    const n = parseNumber(text);
    if (n !== null) onChange(decimals ? n : Math.round(n));
    setText(null);
  };
  return (
    <TextInput
      accessibilityLabel={label}
      value={shown}
      placeholder="0"
      placeholderTextColor={c.muted}
      onChangeText={setText}
      onEndEditing={commit}
      onBlur={commit}
      onSubmitEditing={commit}
      keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
      selectTextOnFocus
      returnKeyType="done"
      style={{
        width,
        fontFamily: FONT.numeral,
        fontSize: size,
        color: c.ink,
        textAlign: 'center',
        backgroundColor: c.fill,
        borderRadius: RADIUS.control,
        paddingVertical: SPACE.xs,
        fontVariant: ['tabular-nums'],
      }}
    />
  );
}

export function parseNumber(text: string): number | null {
  const n = Number(text.replace(',', '.').trim());
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** 62.5 → « 62,5 » ; 60 → « 60 ». */
export function formatNumber(n: number, digits = 2): string {
  const r = Math.round(n * 10 ** digits) / 10 ** digits;
  return String(r).replace('.', ',');
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ padding: SPACE.xl, gap: SPACE.s, alignItems: 'flex-start' }}>
      <Text style={{ color: c.ink, fontSize: 17, fontWeight: '600' }}>{title}</Text>
      {text ? <Muted>{text}</Muted> : null}
      {action ? <View style={{ marginTop: SPACE.s, alignSelf: 'stretch' }}>{action}</View> : null}
    </View>
  );
}

export const styles = StyleSheet.create({
  // Sur un grand écran (site sur ordinateur), le contenu reste centré et lisible.
  screen: { paddingHorizontal: SPACE.l, flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: SPACE.xl, gap: SPACE.m },
  title: { fontFamily: FONT.display, fontSize: 40, lineHeight: 42 },
  subtitle: { fontSize: 15, marginTop: 2 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACE.s, paddingHorizontal: SPACE.xs },
  sectionTitle: { fontSize: 15, fontWeight: '600' },
  group: { borderRadius: RADIUS.group, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: SPACE.l, gap: SPACE.m },
  rowBody: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingRight: SPACE.l, gap: SPACE.s, minHeight: 52 },
  rowTitle: { fontSize: 16, lineHeight: 21 },
  rowSub: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  rowDetail: { fontSize: 15 },
  button: { minHeight: 44, borderRadius: RADIUS.control, paddingHorizontal: SPACE.l, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACE.s },
  buttonBig: { minHeight: 54 },
  buttonText: { fontSize: 16, fontWeight: '600' },
  buttonTextBig: { fontSize: 18 },
  segment: { flexDirection: 'row', borderRadius: RADIUS.control, padding: 3 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: SPACE.s, borderRadius: RADIUS.control - 2 },
  field: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACE.l, minHeight: 50, borderBottomWidth: StyleSheet.hairlineWidth },
});

export function Stepper({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max = 999,
  format = (n: number) => String(n),
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  max?: number;
  format?: (n: number) => string;
}) {
  const c = useColors();
  const btn = (delta: number, glyph: string, a11y: string) => (
    <Pressable
      onPress={() => onChange(Math.min(max, Math.max(min, value + delta)))}
      accessibilityRole="button"
      accessibilityLabel={`${a11y} ${label}`}
      hitSlop={6}
      style={({ pressed }) => [stepStyles.btn, { backgroundColor: pressed ? c.line : c.fill }]}>
      <Text style={{ color: c.ink, fontSize: 20, fontWeight: '500' }}>{glyph}</Text>
    </Pressable>
  );
  return (
    <View style={stepStyles.row}>
      <Text style={{ color: c.ink, fontSize: 16, flex: 1 }}>{label}</Text>
      {btn(-step, '−', 'Diminuer')}
      <Num size={24} style={{ minWidth: 64, textAlign: 'center' }}>
        {format(value)}
      </Num>
      {btn(step, '+', 'Augmenter')}
    </View>
  );
}

const stepStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s, paddingVertical: SPACE.xs },
  btn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});

export const formatRest = (sec: number) => (sec < 60 ? `${sec} s` : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`);
