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

const BRANCHES = [
  { id: 'BR-01', name: 'Main Flagship', type: 'Retail Stores', manager: 'Meera Joshi (Store Mgr) · +91 98765 43210', address: '128 Maple Heights, Ukkadam, Coimbatore', sales: '₹22,84,500 (47.3%)', stock: '18,450 pcs', pct: 90 },
  { id: 'BR-02', name: 'RS Puram Branch', type: 'Retail Stores', manager: 'Anjali Rao (Store Mgr) · +91 91234 56789', address: 'G-14 Ground Floor, DB Road, Coimbatore', sales: '₹11,83,200 (24.5%)', stock: '10,120 pcs', pct: 55 },
  { id: 'BR-03', name: 'Gandhipuram Outlet', type: 'Retail Stores', manager: 'Rohan Sharma (Asst Mgr) · +91 99887 76655', address: 'Shop 42, Cross Cut Road, Coimbatore', sales: '₹8,41,500 (17.4%)', stock: '7,420 pcs', pct: 38 },
];

export default function MobileBranchesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = BRANCHES.filter(
    (b) =>
      (b.name.toLowerCase().includes(query.toLowerCase()) ||
        b.manager.toLowerCase().includes(query.toLowerCase())) &&
      (filter === 'All' || filter === 'Active' || b.type === filter)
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
            <Text style={typography.sectionTitle}>Branches</Text>
            <View style={styles.countPill}>
              <Text style={[styles.countText, tabularStyle]}>5</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>All Branches · Main Flagship ▾</Text>
        <Text style={styles.syncText}>● 5 / 5 Online</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Branches</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>5 Locations</Text>
            <Text style={styles.mutedText}>4 Retail · 1 Warehouse</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Sales (MTD)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹48,29,405</Text>
            <Text style={[styles.mutedText, { color: colors.success }]}>+14.8% vs last month</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Combined Stock</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>42,580 pcs</Text>
            <Text style={styles.mutedText}>Across 5 locations</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Branch Status</Text>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.success }]}>
              5 / 5 Online
            </Text>
            <Text style={styles.mutedText}>All synced &amp; active</Text>
          </View>
        </View>

        {/* Branch Performance */}
        <View style={styles.card}>
          <Text style={[typography.cardTitle, { marginBottom: 10 }]}>
            Branch Performance (MTD Sales vs Stock)
          </Text>
          {BRANCHES.map((b) => (
            <View key={b.id} style={styles.perfRow}>
              <Text style={styles.perfName} numberOfLines={1}>
                {b.name}
              </Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${b.pct}%` }]} />
              </View>
              <Text style={[styles.perfStock, tabularStyle]}>{b.stock}</Text>
            </View>
          ))}
        </View>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search branches, managers, cities..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All', 'Retail Stores', 'Warehouse', 'Active'].map((f) => {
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

        {/* Branch Cards */}
        {filtered.map((b) => (
          <View key={b.id} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.branchName}>
                {b.name} · <Text style={styles.mutedText}>{b.id}</Text>
              </Text>
              <View style={styles.activePill}>
                <Text style={styles.activeText}>Active</Text>
              </View>
            </View>
            <Text style={styles.bodyText}>{b.manager}</Text>
            <Text style={styles.mutedText}>{b.address}</Text>
            <View style={styles.statsRow}>
              <Text style={[styles.salesText, tabularStyle]}>{b.sales}</Text>
              <Text style={[styles.stockText, tabularStyle]}>{b.stock}</Text>
            </View>
            <View style={styles.cardFooter}>
              <TouchableOpacity>
                <Text style={styles.transferLink}>Stock Transfer</Text>
              </TouchableOpacity>
              <View style={styles.footerActions}>
                <TouchableOpacity>
                  <Text style={styles.footerLink}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity>
                  <Text style={styles.footerLink}>View</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.bottomBtn} activeOpacity={0.85}>
          <Text style={styles.bottomBtnText}>Add New Branch</Text>
        </TouchableOpacity>
      </View>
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
  scrollContent: { padding: 16, gap: 12, paddingBottom: 96 },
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
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  perfRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  perfName: { width: 100, fontSize: 12, color: colors.heading, fontWeight: '500' },
  barTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.background, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: colors.royalBlue, borderRadius: 4 },
  perfStock: { width: 64, textAlign: 'right', fontSize: 11, fontWeight: '600', color: colors.heading },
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
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  chipText: { fontSize: 12, fontWeight: '500', color: colors.body },
  chipTextActive: { color: '#FFFFFF' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  branchName: { fontSize: 14, fontWeight: '600', color: colors.heading },
  activePill: { backgroundColor: colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  activeText: { fontSize: 10, fontWeight: '600', color: colors.success },
  bodyText: { fontSize: 12, color: colors.body, marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  salesText: { fontSize: 13, fontWeight: '700', color: colors.heading },
  stockText: { fontSize: 13, fontWeight: '600', color: colors.royalBlue },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  transferLink: { fontSize: 12, fontWeight: '600', color: colors.brightBlue },
  footerActions: { flexDirection: 'row', gap: 14 },
  footerLink: { fontSize: 12, fontWeight: '500', color: colors.body },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.screenWhite,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bottomBtn: {
    height: metrics.buttonHeight,
    backgroundColor: colors.royalBlue,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBtnText: { ...typography.button, color: '#FFFFFF' },
});
