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

const SUPPLIERS = [
  { id: 'SUP-042', name: 'Apex Garments Ltd.', phone: '+91 98450 11223', gstin: '33AABCA1234F1Z5', pos: 18, total: '₹8,45,000', outstanding: '₹1,24,000.00', status: 'Partially Paid' },
  { id: 'SUP-043', name: 'Tiny Threads Ltd.', phone: '+91 98760 44556', gstin: '27BBBCD5678G1Z2', pos: 9, total: '₹3,82,000', outstanding: '₹0.00', status: 'Paid' },
  { id: 'SUP-044', name: 'Zenith Footwear Co.', phone: '+91 99001 77889', gstin: '29CCCZE9012H1Z8', pos: 11, total: '₹4,21,000', outstanding: '₹1,97,400.00', status: 'Overdue' },
];

export default function MobileSuppliersScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = SUPPLIERS.filter(
    (s) =>
      (s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.gstin.toLowerCase().includes(query.toLowerCase()) ||
        s.phone.includes(query)) &&
      (filter === 'All' || s.status === filter)
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <View style={styles.titleRow}>
            <Text style={typography.sectionTitle}>Suppliers</Text>
            <View style={styles.countPill}>
              <Text style={[styles.countText, tabularStyle]}>48</Text>
            </View>
          </View>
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
            <Text style={styles.kpiLabel}>Total Suppliers</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>48</Text>
            <Text style={styles.mutedText}>42 active · 6 inactive</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Purchases (MTD)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹18,42,500</Text>
            <Text style={styles.mutedText}>14 invoices this month</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Outstanding Payables</Text>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.warning }]}>₹3,21,400</Text>
            <Text style={[styles.mutedText, { color: colors.warning }]}>3 due</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Payments Cleared</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹15,21,100</Text>
            <Text style={[styles.mutedText, { color: colors.success }]}>+12.4% MoM</Text>
          </View>
        </View>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search supplier, GSTIN, phone..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All', 'Partially Paid', 'Overdue', 'Paid'].map((f) => {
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

        {/* Supplier Cards */}
        {filtered.map((s) => (
          <View key={s.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.nameWrap}>
                <Text style={styles.nameText}>{s.name}</Text>
                <View style={styles.idPill}>
                  <Text style={[styles.idText, tabularStyle]}>{s.id}</Text>
                </View>
              </View>
              <View
                style={[
                  styles.badge,
                  s.status === 'Paid'
                    ? styles.okBg
                    : s.status === 'Partially Paid'
                      ? styles.warnBg
                      : styles.dangerBg,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color:
                        s.status === 'Paid'
                          ? colors.success
                          : s.status === 'Partially Paid'
                            ? colors.warning
                            : colors.danger,
                    },
                  ]}
                >
                  {s.status}
                </Text>
              </View>
            </View>

            <Text style={[styles.bodyText, tabularStyle]}>{s.phone}</Text>
            <Text style={[styles.mutedText, tabularStyle]}>GSTIN: {s.gstin}</Text>
            <Text style={[styles.bodyText, tabularStyle]}>
              {s.pos} POs · {s.total} total
            </Text>
            <Text
              style={[
                styles.outText,
                tabularStyle,
                {
                  color:
                    s.status === 'Paid'
                      ? colors.success
                      : s.status === 'Partially Paid'
                        ? colors.warning
                        : colors.danger,
                },
              ]}
            >
              Outstanding: {s.outstanding}
            </Text>

            <View style={styles.cardFooter}>
              <TouchableOpacity>
                <Text style={styles.viewLink}>View Details →</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/purchases')}>
                <Text style={styles.histLink}>Purchase History</Text>
              </TouchableOpacity>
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
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countText: { fontSize: 11, fontWeight: '600', color: colors.royalBlue },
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
  kpiVal: { fontSize: 17, fontWeight: '700', color: colors.heading, marginTop: 4 },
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
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  nameWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  nameText: { fontSize: 14, fontWeight: '600', color: colors.heading },
  idPill: { backgroundColor: colors.primaryLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  idText: { fontSize: 10, fontWeight: '600', color: colors.royalBlue },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  okBg: { backgroundColor: colors.successLight },
  warnBg: { backgroundColor: colors.warningLight },
  dangerBg: { backgroundColor: colors.dangerLight },
  badgeText: { fontSize: 10, fontWeight: '600' },
  bodyText: { fontSize: 12, color: colors.body, marginTop: 3 },
  outText: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewLink: { fontSize: 12, fontWeight: '600', color: colors.brightBlue },
  histLink: { fontSize: 12, fontWeight: '500', color: colors.body },
});
