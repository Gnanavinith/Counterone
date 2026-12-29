import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';
import SummaryCards from '../../src/features/dashboard/SummaryCards.jsx';

const LOW_STOCK = [
  { name: 'Classic Linen Shirt (Navy, M) · 4 left', badge: 'Low Stock', danger: false },
  { name: 'Kids Denim Jacket (6Y) · 2 left', badge: 'Low Stock', danger: false },
  { name: 'Leather Loafers Brown (42) · 0 left', badge: 'Out of Stock', danger: true },
];

const TOP_PRODUCTS = [
  { name: 'Slim Fit Denim · Mens · 342 sold', amount: '₹1,53,900' },
  { name: 'Premium Cotton Polo · 298 sold', amount: '₹1,19,200' },
  { name: 'Floral Summer Dress · 210 sold', amount: '₹1,05,000' },
];

const RECENT_TX = [
  { id: '#INV-2026-8941 · Priya S. · 14:32', amount: '₹1,485.00', status: 'PAID' },
  { id: '#INV-2026-8940 · David M. · 14:18', amount: '₹2,100.00', status: 'PAID' },
  { id: '#INV-2026-8939 · Kabir P. · 13:55', amount: '₹850.00', status: 'PAID' },
];

export default function MobileDashboardScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>GS</Text>
          </View>
          <View>
            <Text style={styles.brandTitle}>GARMENT SUITE</Text>
            <View style={styles.branchPill}>
              <Text style={styles.branchText}>Main Flagship ▾</Text>
            </View>
          </View>
        </View>
        <View style={styles.headerIcons}>
          <Text style={styles.icon}>🔔</Text>
          <Text style={styles.icon}>🔍</Text>
          <Text style={styles.icon}>👤</Text>
        </View>
      </View>

      {/* Sync Status Strip */}
      <View style={styles.syncStrip}>
        <Text style={styles.syncText}>✓  Synced · All branches updated</Text>
      </View>

      {/* Welcome */}
      <Text style={[typography.pageTitle, { marginTop: 14 }]}>Welcome back, Aravind</Text>
      <Text style={[typography.body, { marginTop: 2, marginBottom: 14 }]}>
        Apex Retail · Today: 28 Dec 2026
      </Text>

      {/* Quick Actions */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.primaryAction}
          onPress={() => router.push('/(tabs)/billing')}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryActionText}>New Bill / POS</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryAction}
          onPress={() => router.push('/billing/scan')}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryActionText}>Scan Barcode</Text>
        </TouchableOpacity>
      </View>

      {/* 6 KPI Cards */}
      <SummaryCards />

      {/* Today's Sales Trend */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeaderRow}>
          <Text style={typography.cardTitle}>Today&apos;s Sales Trend</Text>
          <Text style={[styles.trendValue, tabularStyle]}>₹1,48,200 (+12.4%)</Text>
        </View>
        <View style={styles.chartPlaceholder}>
          <Text style={styles.chartPeak}>Peak: ₹24,500 at 14:00</Text>
        </View>
      </View>

      {/* Low Stock Alerts */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeaderRow}>
          <Text style={typography.cardTitle}>Low Stock Alerts</Text>
          <Text style={styles.viewAll}>View All (3)</Text>
        </View>
        {LOW_STOCK.map((item) => (
          <View key={item.name} style={styles.listRow}>
            <Text style={styles.listText} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={[styles.badge, item.danger ? styles.dangerBadge : styles.warningBadge]}>
              <Text style={[styles.badgeText, { color: item.danger ? colors.danger : colors.warning }]}>
                {item.badge}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Top-Selling Products */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeaderRow}>
          <Text style={typography.cardTitle}>Top-Selling Products</Text>
          <Text style={styles.viewAll}>View All</Text>
        </View>
        {TOP_PRODUCTS.map((p) => (
          <View key={p.name} style={styles.listRow}>
            <Text style={styles.listText} numberOfLines={1}>
              {p.name}
            </Text>
            <Text style={[styles.amountText, tabularStyle]}>{p.amount}</Text>
          </View>
        ))}
      </View>

      {/* Recent Transactions */}
      <View style={styles.sectionCard}>
        <Text style={[typography.cardTitle, { marginBottom: 8 }]}>Recent Transactions</Text>
        {RECENT_TX.map((tx) => (
          <View key={tx.id} style={styles.listRow}>
            <Text style={styles.listText} numberOfLines={1}>
              {tx.id}
            </Text>
            <View style={styles.txRight}>
              <Text style={[styles.amountText, tabularStyle]}>{tx.amount}</Text>
              <View style={[styles.badge, styles.successBadge]}>
                <Text style={[styles.badgeText, { color: colors.success }]}>{tx.status}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Category & Payment Summary */}
      <View style={styles.bottomSplit}>
        <View style={[styles.sectionCard, { flex: 1 }]}>
          <Text style={typography.label}>Revenue by Category</Text>
          <Text style={[styles.splitLine, tabularStyle]}>Men&apos;s 42% · Women&apos;s 31%</Text>
        </View>
        <View style={[styles.sectionCard, { flex: 1 }]}>
          <Text style={typography.label}>Payment Methods</Text>
          <Text style={[styles.splitLine, tabularStyle]}>UPI 48% · Card 32% · Cash 15%</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenWhite },
  content: { padding: 16, paddingTop: 48, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: colors.primaryNavy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  brandTitle: { fontSize: 13, fontWeight: '700', color: colors.primaryNavy },
  branchPill: {
    marginTop: 2,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  branchText: { fontSize: 11, fontWeight: '600', color: colors.royalBlue },
  headerIcons: { flexDirection: 'row', gap: 14 },
  icon: { fontSize: 18 },
  syncStrip: {
    marginTop: 12,
    backgroundColor: colors.successLight,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  syncText: { fontSize: 12, fontWeight: '600', color: colors.success },
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  primaryAction: {
    flex: 1,
    height: metrics.buttonHeight,
    backgroundColor: colors.royalBlue,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: { ...typography.button, color: '#FFFFFF' },
  secondaryAction: {
    flex: 1,
    height: metrics.buttonHeight,
    backgroundColor: colors.screenWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: { ...typography.button, color: colors.heading },
  sectionCard: {
    marginTop: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  trendValue: { fontSize: 13, fontWeight: '600', color: colors.success },
  chartPlaceholder: {
    height: 76,
    backgroundColor: colors.background,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartPeak: { fontSize: 12, fontWeight: '600', color: colors.royalBlue },
  viewAll: { fontSize: 12, fontWeight: '600', color: colors.brightBlue },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  listText: { flex: 1, fontSize: 13, color: colors.heading, marginRight: 8 },
  amountText: { fontSize: 13, fontWeight: '600', color: colors.heading },
  txRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  warningBadge: { backgroundColor: colors.warningLight },
  dangerBadge: { backgroundColor: colors.dangerLight },
  successBadge: { backgroundColor: colors.successLight },
  badgeText: { fontSize: 11, fontWeight: '600' },
  bottomSplit: { flexDirection: 'row', gap: 10 },
  splitLine: { fontSize: 12, fontWeight: '600', color: colors.heading, marginTop: 6 },
});
