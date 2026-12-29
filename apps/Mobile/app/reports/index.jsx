import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';

const CATEGORIES = [
  'Sales Report',
  'Purchase',
  'P&L',
  'Product',
  'Category',
  'Size-Wise',
  'Colour-Wise',
  'Inventory',
  'GST',
  'Returns',
];

export default function MobileReportsScreen() {
  const router = useRouter();
  const [activeCat, setActiveCat] = useState('Sales Report');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={[typography.sectionTitle, { flex: 1 }]}>Reports &amp; Analytics</Text>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship ▾</Text>
        <Text style={styles.syncText}>● Synced · Active</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Date Range */}
        <View style={styles.dateBox}>
          <Text style={styles.dateText}>This Quarter (Oct 1 – Dec 31, 2026)</Text>
          <Text style={styles.chevron}>▾</Text>
        </View>

        {/* Report Category Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {CATEGORIES.map((cat) => {
            const active = activeCat === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setActiveCat(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Gross Sales</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹48,29,405</Text>
            <Text style={[styles.mutedText, { color: colors.success }]}>+14.8% vs last quarter</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Purchases (COGS)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹18,42,500</Text>
            <Text style={styles.mutedText}>14 supplier orders</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Net Profit (P&amp;L)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹12,45,800</Text>
            <Text style={[styles.mutedText, { color: colors.success }]}>25.8% margin · +8.2%</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Inventory Value</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹61,24,500</Text>
            <Text style={[styles.mutedText, tabularStyle]}>42,580 pcs in stock</Text>
          </View>
        </View>

        {/* Sales Trend */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>{activeCat} · Trend &amp; Revenue</Text>
          <View style={styles.chartPlaceholder}>
            <Text style={[styles.peakText, tabularStyle]}>Peak: ₹2,48,500 on Dec 15</Text>
          </View>
        </View>

        {/* Sales by Category */}
        <View style={styles.card}>
          <Text style={[typography.cardTitle, { marginBottom: 8 }]}>Sales by Category</Text>
          {[
            ["Men's Apparel", '38.2% · ₹18.45L'],
            ["Women's Apparel", '31.4% · ₹15.16L'],
            ['Winterwear & Jackets', '16.8% · ₹8.11L'],
            ["Kids' Apparel", '8.4% · ₹4.05L'],
          ].map(([label, val]) => (
            <View key={label} style={styles.catRow}>
              <Text style={styles.bodyText}>{label}</Text>
              <Text style={[styles.catVal, tabularStyle]}>{val}</Text>
            </View>
          ))}
          <Text style={styles.mutedText}>
            Top Sizes: M (34%), L (28%) · Top Colour: Navy (42%)
          </Text>
        </View>

        {/* Product Performance */}
        <View style={styles.card}>
          <Text style={[typography.cardTitle, { marginBottom: 8 }]}>Product Performance (Top 3)</Text>
          {[
            ['1. Classic Cotton Polo Shirt', '1,420 units · ₹12,76,580 · 49.9% margin'],
            ['2. Slim Fit Denim Jeans', '980 units · ₹14,69,020 · 52.0% margin'],
            ['3. Floral Summer Dress', '620 units · ₹11,15,380 · 53.3% margin'],
          ].map(([title, meta]) => (
            <View key={title} style={styles.perfRow}>
              <Text style={styles.perfTitle}>{title}</Text>
              <Text style={[styles.mutedText, tabularStyle]}>{meta}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Export Bar */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.exportBtn}>
          <Text style={styles.exportText}>Export Excel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.exportBtn}>
          <Text style={styles.exportText}>Export PDF</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenWhite, paddingTop: 44 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  backArrow: { fontSize: 20, color: colors.heading },
  subStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 7,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  subText: { fontSize: 12, fontWeight: '500', color: colors.heading },
  syncText: { fontSize: 12, fontWeight: '600', color: colors.success },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 96 },
  dateBox: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: { fontSize: 13, fontWeight: '500', color: colors.heading },
  chevron: { fontSize: 13, color: colors.muted },
  chipScroll: { flexDirection: 'row' },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  chipText: { fontSize: 12, fontWeight: '500', color: colors.body },
  chipTextActive: { color: '#FFFFFF' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  kpiCard: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 12,
  },
  kpiLabel: { fontSize: 12, color: colors.body },
  kpiVal: { fontSize: 17, fontWeight: '700', color: colors.heading, marginTop: 4 },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  chartPlaceholder: {
    marginTop: 10,
    height: 84,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peakText: { fontSize: 12, fontWeight: '600', color: colors.royalBlue },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  bodyText: { fontSize: 13, color: colors.body },
  catVal: { fontSize: 13, fontWeight: '600', color: colors.heading },
  perfRow: {
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  perfTitle: { fontSize: 13, fontWeight: '600', color: colors.heading },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.screenWhite,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  exportBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportText: { ...typography.button, color: colors.heading },
});
