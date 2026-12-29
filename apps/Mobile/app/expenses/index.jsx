import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';

const EXPENSES = [
  { id: '#EXP-2026-1142 · 28 Dec, 11:20', desc: 'Electricity Bill · Main Showroom', cat: 'Rent & Utilities', mode: 'Bank Transfer', amount: '₹12,400.00', receipt: 'Receipt_Elec.pdf' },
  { id: '#EXP-2026-1141 · 27 Dec, 15:30', desc: 'Courier & Freight · Supplier Logistics', cat: 'Shipping & Freight', mode: 'UPI', amount: '₹3,200.00', receipt: 'Courier_Log.png' },
  { id: '#EXP-2026-1140 · 26 Dec, 10:15', desc: 'Custom Store Branding Packaging Bags', cat: 'Store Supplies', mode: 'Company Card', amount: '₹8,500.00', receipt: 'Bags_Invoice.pdf' },
];

export default function MobileExpensesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = EXPENSES.filter(
    (e) =>
      (e.desc.toLowerCase().includes(query.toLowerCase()) ||
        e.id.toLowerCase().includes(query.toLowerCase())) &&
      (filter === 'All' || e.cat.includes(filter))
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={typography.sectionTitle}>Expenses</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship ▾</Text>
        <Text style={styles.syncText}>● Synced · Active</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Expenses (YTD)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹14,25,800</Text>
            <Text style={[styles.mutedText, { color: colors.success }]}>+5.4% vs last year</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>This Month (Dec)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹1,24,500</Text>
            <Text style={styles.mutedText}>83% of ₹1.5L budget</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Daily Avg</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹3,850.00</Text>
            <Text style={[styles.mutedText, tabularStyle]}>Today: ₹4,200</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Top Category</Text>
            <Text style={styles.kpiVal}>Rent &amp; Utilities</Text>
            <Text style={[styles.mutedText, tabularStyle]}>₹48,500 · 38.9%</Text>
          </View>
        </View>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search description, vendor, ID..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All', 'Rent & Utilities', 'Store Supplies', 'Shipping'].map((f) => {
            const active = filter === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Expense Cards */}
        {filtered.map((e) => (
          <View key={e.id} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={[styles.mutedText, tabularStyle]}>{e.id}</Text>
              <View style={styles.approvedPill}>
                <Text style={styles.approvedText}>Approved</Text>
              </View>
            </View>
            <Text style={styles.descText}>{e.desc}</Text>
            <View style={styles.metaRow}>
              <View style={styles.catPill}>
                <Text style={styles.catText}>{e.cat}</Text>
              </View>
              <Text style={styles.mutedText}>{e.mode}</Text>
            </View>
            <View style={styles.cardFooter}>
              <Text style={[styles.amountText, tabularStyle]}>{e.amount}</Text>
              <Text style={styles.receiptLink}>{e.receipt}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenWhite, paddingTop: 44 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backArrow: { fontSize: 20, color: colors.heading },
  addBtn: {
    height: 36,
    paddingHorizontal: 14,
    backgroundColor: colors.royalBlue,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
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
  scrollContent: { padding: 16, gap: 12, paddingBottom: 32 },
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
  kpiVal: { fontSize: 16, fontWeight: '700', color: colors.heading, marginTop: 4 },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  searchInput: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.heading,
  },
  chipScroll: { flexDirection: 'row' },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  chipText: { fontSize: 12, fontWeight: '500', color: colors.body },
  chipTextActive: { color: '#FFFFFF' },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  approvedPill: { backgroundColor: colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  approvedText: { fontSize: 10, fontWeight: '600', color: colors.success },
  descText: { fontSize: 14, fontWeight: '600', color: colors.heading, marginTop: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  catPill: { backgroundColor: colors.primaryLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  catText: { fontSize: 11, fontWeight: '600', color: colors.royalBlue },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  amountText: { fontSize: 15, fontWeight: '700', color: colors.heading },
  receiptLink: { fontSize: 12, fontWeight: '500', color: colors.brightBlue },
});
