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

const CUSTOMERS = [
  { id: '1', initials: 'PS', name: 'Priya Sharma', tier: 'Silver Tier', phone: '+91 98765 43210', orders: 42, spent: '₹32,405.00', due: 0, pts: 420 },
  { id: '2', initials: 'DM', name: 'David Miller', tier: 'Gold Tier', phone: '+91 98422 11223', orders: 68, spent: '₹61,200.00', due: 1200, pts: 1840 },
  { id: '3', initials: 'AR', name: 'Anjali Rao', tier: 'Platinum Tier', phone: '+91 91234 56789', orders: 114, spent: '₹1,48,500.00', due: 0, pts: 4820 },
  { id: '4', initials: 'SJ', name: 'Sarah Jenkins', tier: 'Gold Tier', phone: '+91 99887 76655', orders: 52, spent: '₹49,200.00', due: 4500, pts: 1240 },
];

export default function MobileCustomersScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('All Tiers');

  const filtered = CUSTOMERS.filter(
    (c) =>
      (c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query)) &&
      (tierFilter === 'All Tiers' || c.tier.includes(tierFilter))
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
            <Text style={typography.sectionTitle}>Customers</Text>
            <View style={styles.countPill}>
              <Text style={[styles.countText, tabularStyle]}>12,840</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/customers/new')}
          activeOpacity={0.85}
        >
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
            <Text style={styles.kpiLabel}>Total Customers</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>12,840</Text>
            <Text style={[styles.kpiMeta, { color: colors.success }]}>+450 this month</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Spending</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹1,48,29,000</Text>
            <Text style={styles.kpiMeta}>Avg ticket: ₹1,185</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Outstanding</Text>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.warning }]}>₹84,500</Text>
            <Text style={[styles.kpiMeta, { color: colors.warning }]}>Warning</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Loyalty Points</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>428.5k pts</Text>
            <Text style={styles.kpiMeta}>12,100 pts redeemed</Text>
          </View>
        </View>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search customer name, mobile number..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Tier Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All Tiers', 'Platinum', 'Gold', 'Silver'].map((t) => {
            const active = tierFilter === t;
            return (
              <TouchableOpacity
                key={t}
                onPress={() => setTierFilter(t)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Customer Cards */}
        {filtered.map((c) => (
          <View key={c.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{c.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.nameText}>{c.name}</Text>
                  <View style={styles.activePill}>
                    <Text style={styles.activeText}>Active</Text>
                  </View>
                </View>
                <Text style={styles.tierText}>{c.tier}</Text>
                <Text style={[styles.phoneText, tabularStyle]}>{c.phone}</Text>
                <Text style={[styles.metaText, tabularStyle]}>
                  {c.orders} orders · {c.spent} spent
                </Text>
                <View style={styles.dueRow}>
                  <Text
                    style={[
                      styles.dueText,
                      tabularStyle,
                      c.due > 0 && { color: colors.warning, fontWeight: '600' },
                    ]}
                  >
                    Due: ₹{c.due.toFixed(2)}
                  </Text>
                  <Text style={[styles.ptsText, tabularStyle]}>{c.pts} pts</Text>
                </View>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <TouchableOpacity onPress={() => router.push(`/customers/${c.id}`)}>
                <Text style={styles.viewLink}>View Details →</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.editLink}>Edit</Text>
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
  kpiMeta: { fontSize: 11, color: colors.muted, marginTop: 2 },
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
    padding: 12,
  },
  cardTop: { flexDirection: 'row', gap: 12 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '700', color: colors.royalBlue },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nameText: { fontSize: 14, fontWeight: '600', color: colors.heading },
  activePill: { backgroundColor: colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  activeText: { fontSize: 10, fontWeight: '600', color: colors.success },
  tierText: { fontSize: 11, color: colors.muted, marginTop: 1 },
  phoneText: { fontSize: 12, color: colors.body, marginTop: 4 },
  metaText: { fontSize: 12, color: colors.body, marginTop: 2 },
  dueRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  dueText: { fontSize: 12, color: colors.heading },
  ptsText: { fontSize: 12, fontWeight: '600', color: colors.royalBlue },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewLink: { fontSize: 12, fontWeight: '600', color: colors.brightBlue },
  editLink: { fontSize: 12, fontWeight: '600', color: colors.body },
});
