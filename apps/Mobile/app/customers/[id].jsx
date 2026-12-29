import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';

const INVOICES = [
  { id: '#INV-2026-8942', date: '28 Dec 2026', items: '4 items', total: '₹2,280.00', status: 'Paid (Cash)' },
  { id: '#INV-2026-8712', date: '12 Dec 2026', items: '2 items', total: '₹1,850.00', status: 'Paid (UPI)' },
  { id: '#INV-2026-8405', date: '28 Nov 2026', items: '3 items', total: '₹3,640.00', status: 'Paid (Card)' },
];

export default function MobileCustomerDetailScreen() {
  const router = useRouter();
  const [tab, setTab] = useState('Invoice History');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={[typography.sectionTitle, { flex: 1 }]}>Customer Details</Text>
        <TouchableOpacity>
          <Text style={styles.editLink}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.mutedText}>ID: #CUST-1042 · Joined Mar 2023</Text>
        <Text style={styles.branchText}>● Main Flagship</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>PS</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={typography.cardTitle}>Priya Sharma</Text>
              <View style={styles.badgeRow}>
                <View style={styles.tierPill}>
                  <Text style={styles.tierText}>Silver Loyalty Tier</Text>
                </View>
                <View style={styles.activePill}>
                  <Text style={styles.activeText}>Active</Text>
                </View>
              </View>
              <Text style={styles.mutedText}>Member since Mar 2023 · 42 Orders</Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.waBtn}>
              <Text style={styles.waText}>Send WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.invBtn}
              onPress={() => router.push('/(tabs)/billing')}
              activeOpacity={0.85}
            >
              <Text style={styles.invText}>+ New Invoice</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Spending</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹32,405.00</Text>
            <Text style={styles.mutedText}>42 orders</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Outstanding</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹0.00</Text>
            <View style={[styles.activePill, { alignSelf: 'flex-start', marginTop: 4 }]}>
              <Text style={styles.activeText}>All Clear</Text>
            </View>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Loyalty Points</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>420 pts</Text>
            <Text style={styles.mutedText}>Silver · 1.5× multiplier</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Returns &amp; Exchanges</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>2 items</Text>
            <Text style={[styles.mutedText, tabularStyle]}>₹1,680.00 total</Text>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.card}>
          <Text style={[typography.cardTitle, { marginBottom: 8 }]}>Contact Information</Text>
          <Text style={[styles.bodyText, tabularStyle]}>+91 98765 43210 (Primary)</Text>
          <Text style={styles.bodyText}>priya.sharma@example.com</Text>
          <Text style={styles.bodyText}>128 Maple Heights, Block C, Coimbatore</Text>
          <Text style={styles.mutedText}>Last Purchase: 28 Dec 2026 (Today)</Text>
        </View>

        {/* Customer Notes */}
        <View style={styles.card}>
          <Text style={[typography.cardTitle, { marginBottom: 8 }]}>Customer Notes</Text>
          <View style={styles.noteBox}>
            <Text style={styles.bodyText}>
              Prefers cotton &amp; linen fabrics, size M for tops. Requested WhatsApp updates for
              new festive arrivals.
            </Text>
          </View>
          <Text style={[styles.mutedText, { marginTop: 6 }]}>Added by Rohan S. · 28 Dec 2026</Text>
        </View>

        {/* Purchase & Activity History */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>Purchase &amp; Activity History</Text>
          <View style={styles.tabRow}>
            {['Invoice History', 'Payments', 'Returns'].map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setTab(t)}
                style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {INVOICES.map((inv) => (
            <View key={inv.id} style={styles.histRow}>
              <View>
                <Text style={[styles.histId, tabularStyle]}>{inv.id}</Text>
                <Text style={styles.mutedText}>{inv.date} · {inv.items}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.histTotal, tabularStyle]}>{inv.total}</Text>
                <Text style={styles.histStatus}>{inv.status}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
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
  editLink: { fontSize: 13, fontWeight: '600', color: colors.brightBlue },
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
  branchText: { fontSize: 11, fontWeight: '600', color: colors.success },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 32 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  profileRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '700', color: colors.royalBlue },
  badgeRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  tierPill: { backgroundColor: colors.background, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  tierText: { fontSize: 10, fontWeight: '600', color: colors.body },
  activePill: { backgroundColor: colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  activeText: { fontSize: 10, fontWeight: '600', color: colors.success },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  waBtn: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#86EFAC',
    backgroundColor: colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waText: { fontSize: 13, fontWeight: '600', color: colors.success },
  invBtn: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  invText: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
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
  bodyText: { fontSize: 13, color: colors.body, marginBottom: 4 },
  noteBox: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 10,
  },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 8 },
  tabBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: colors.primaryLight },
  tabText: { fontSize: 11, fontWeight: '600', color: colors.muted },
  tabTextActive: { color: colors.royalBlue },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  histId: { fontSize: 13, fontWeight: '600', color: colors.brightBlue },
  histTotal: { fontSize: 13, fontWeight: '700', color: colors.heading },
  histStatus: { fontSize: 11, color: colors.success, marginTop: 2 },
});
