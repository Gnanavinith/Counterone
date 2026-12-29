import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, metrics, tabularStyle } from '../../theme/tokens.js';

const CARDS = [
  { label: "Today's Sales", value: '₹1,48,200', meta: '+12.4% · 128 orders', tone: 'success' },
  { label: 'Total Revenue', value: '₹41,29,500', meta: '+8.2%', tone: 'success' },
  { label: 'Total Profit', value: '₹16,51,800', meta: '+6.5% · 40% margin', tone: 'success' },
  { label: 'Total Invoices', value: '1,248', meta: '98% paid', tone: 'muted' },
  { label: 'Outstanding', value: '₹84,500', meta: '12 overdue', tone: 'warning' },
  { label: 'Inventory Value', value: '₹1.84Cr', meta: '42.5k pcs', tone: 'muted' },
];

export default function SummaryCards() {
  return (
    <View style={styles.grid}>
      {CARDS.map((card) => (
        <View key={card.label} style={styles.card}>
          <Text style={styles.label}>{card.label}</Text>
          <Text style={[styles.value, tabularStyle]}>{card.value}</Text>
          {card.tone === 'warning' ? (
            <View style={styles.warningPill}>
              <Text style={styles.warningText}>{card.meta}</Text>
            </View>
          ) : (
            <Text
              style={[
                styles.meta,
                card.tone === 'success' && { color: colors.success },
              ]}
            >
              {card.meta}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  card: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  label: { fontSize: 12, fontWeight: '500', color: colors.body },
  value: { fontSize: 20, fontWeight: '700', color: colors.heading, marginTop: 4 },
  meta: { fontSize: 11, fontWeight: '500', color: colors.muted, marginTop: 4 },
  warningPill: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: colors.warningLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  warningText: { fontSize: 11, fontWeight: '600', color: colors.warning },
});
