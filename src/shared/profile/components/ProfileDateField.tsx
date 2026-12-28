import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { colors, radius, spacing, typography } from '@/shared/theme';

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (
    date.getFullYear() !== Number(match[1]) ||
    date.getMonth() !== Number(match[2]) - 1 ||
    date.getDate() !== Number(match[3])
  ) {
    return null;
  }
  return date;
}

function formatDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function initialCalendarDate(value: string): Date {
  const selected = parseDate(value);
  if (selected) return selected;
  const today = new Date();
  return new Date(today.getFullYear() - 18, today.getMonth(), 1);
}

export function ProfileDateField({
  value,
  disabled,
  onChange,
}: {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => initialCalendarDate(value));
  const selectedDate = parseDate(value);
  const today = new Date();

  function openCalendar() {
    setVisibleMonth(initialCalendarDate(value));
    setVisible(true);
  }

  function changeMonth(offset: number) {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }

  function changeYear(offset: number) {
    setVisibleMonth((current) => new Date(current.getFullYear() + offset, current.getMonth(), 1));
  }

  const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0,
  ).getDate();
  const calendarDays = [...Array(42).keys()].map((index) => {
    const day = index - firstDay + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Date of birth</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose date of birth"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={openCalendar}
        style={({ pressed }) => [styles.input, pressed && styles.pressed]}
      >
        <Text style={[styles.value, !value && styles.placeholder]}>{value || 'Choose date'}</Text>
        <CalendarIcon />
      </Pressable>

      <Modal
        animationType="fade"
        onRequestClose={() => setVisible(false)}
        transparent
        visible={visible}
      >
        <View style={styles.overlay}>
          <Pressable
            accessibilityLabel="Close calendar"
            onPress={() => setVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.calendar}>
            <View style={styles.yearRow}>
              <CalendarArrow label="Previous year" symbol="‹‹" onPress={() => changeYear(-1)} />
              <Text style={styles.year}>{visibleMonth.getFullYear()}</Text>
              <CalendarArrow label="Next year" symbol="››" onPress={() => changeYear(1)} />
            </View>
            <View style={styles.monthRow}>
              <CalendarArrow label="Previous month" symbol="‹" onPress={() => changeMonth(-1)} />
              <Text style={styles.month}>{months[visibleMonth.getMonth()]}</Text>
              <CalendarArrow label="Next month" symbol="›" onPress={() => changeMonth(1)} />
            </View>
            <View style={styles.weekRow}>
              {weekDays.map((day) => (
                <Text key={day} style={styles.weekDay}>
                  {day}
                </Text>
              ))}
            </View>
            <View style={styles.days}>
              {calendarDays.map((day, index) => {
                if (day === null) return <View key={`empty-${index}`} style={styles.dayCell} />;
                const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day);
                const future = date > today;
                const selected = selectedDate
                  ? formatDate(date) === formatDate(selectedDate)
                  : false;
                return (
                  <Pressable
                    key={day}
                    accessibilityRole="button"
                    accessibilityLabel={formatDate(date)}
                    accessibilityState={{ selected, disabled: future }}
                    disabled={future}
                    onPress={() => {
                      onChange(formatDate(date));
                      setVisible(false);
                    }}
                    style={[styles.dayCell, selected && styles.selectedDay]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        future && styles.futureDay,
                        selected && styles.selectedDayText,
                      ]}
                    >
                      {day}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.actions}>
              {value ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onChange('');
                    setVisible(false);
                  }}
                  style={styles.action}
                >
                  <Text style={styles.clear}>Clear</Text>
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                onPress={() => setVisible(false)}
                style={styles.action}
              >
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function CalendarArrow({
  label,
  symbol,
  onPress,
}: {
  label: string;
  symbol: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.arrow}
    >
      <Text style={styles.arrowText}>{symbol}</Text>
    </Pressable>
  );
}

function CalendarIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Rect x={3} y={5} width={18} height={16} rx={3} stroke={colors.primary} strokeWidth={1.8} />
      <Path
        d="M3 10h18M8 3v4M16 3v4"
        stroke={colors.primary}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M8 14h2M14 14h2M8 18h2M14 18h2"
        stroke={colors.primary}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.md },
  label: { ...typography.body, color: colors.text, fontWeight: '600' },
  input: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  pressed: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  value: { ...typography.body, flex: 1, color: colors.text },
  placeholder: { color: colors.textSecondary },
  helper: { ...typography.caption, color: colors.textSecondary },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(29, 22, 35, 0.5)',
  },
  calendar: {
    width: '100%',
    maxWidth: 400,
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  year: { ...typography.heading, color: colors.secondary, fontSize: 18 },
  month: { ...typography.label, color: colors.text, fontSize: 17 },
  arrow: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center' },
  arrowText: { color: colors.primary, fontSize: 28 },
  weekRow: { flexDirection: 'row' },
  weekDay: {
    ...typography.caption,
    width: '14.285%',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  days: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: '14.285%',
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  dayText: { ...typography.body, color: colors.text },
  futureDay: { color: colors.border },
  selectedDay: { backgroundColor: colors.primary },
  selectedDayText: { color: colors.surface, fontWeight: '700' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  action: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md },
  clear: { ...typography.label, color: colors.error },
  cancel: { ...typography.label, color: colors.primary },
});
