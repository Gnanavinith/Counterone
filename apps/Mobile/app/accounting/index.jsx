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

const LEDGER_ENTRIES = [
  { id: '#INV-2026-8942 · 28 Dec, 15:42', party: 'Priya Sharma · GSTIN: 33AABCA1234F1Z5', type: 'Sales (Outward)', taxable: '₹2,035.71', tax: '₹244.28', net: '₹2,280.00', status: 'Collected' },
  { id: '#PINV-2026-0582 · 28 Dec, 11:20', party: 'Apex Garments · GSTIN: 33XYZPA4567K2Z8', type: 'Purchase (Inward)', taxable: '₹1,25,750.00', tax: '₹15,090.00', net: '₹1,40,840.00', status: 'ITC Claimed' },
  { id: '#CRN-2026-0042 · 27 Dec, 14:15', party: 'Rohan Sen · GSTIN: 33AABCA1234F1Z5', type: 'Credit Note (Return)', taxable: '₹802.68', tax: '₹96.32', net: '₹899.00', status: 'Adjusted' },
];

export default function MobileAccountingScreen() {
  const router = useRouter();
  const [tab, setTab] = useState('Sales Ledger');
  const [query, setQuery] = useState('');

  const filtered = LEDGER_ENTRIES.filter(
    (e) =>
      e.party.toLowerCase().includes(query.toLowerCase()) ||
      e.id.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={typography.sectionTitle}>Accounting &amp; GST</Text>
        </View>
        <TouchableOpacity style={styles.gstrBtn}>
          <Text style={styles.gstrText}>↓ GSTR</Text>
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
            <Text style={styles.kpiLabel}>Net GST Payable</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹2,14,800</Text>
            <Text style={[styles.mutedText, { color: colors.royalBlue }]}>
              Out: ₹3.84L · ITC: ₹1.69L
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Taxable Sales (Output)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹34,28,500</Text>
            <Text style={styles.mutedText}>GST Liability: ₹3,84,200</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Taxable Purchases (Input)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹15,41,200</Text>
            <Text style={[styles.mutedText, { color: colors.success }]}>ITC: ₹1,69,400</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Outstanding Balances</Text>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.warning }]}>₹84,500 Dr</Text>
            <Text style={styles.mutedText}>Recv: ₹1.12L · Pay: ₹27.9k</Text>
          </View>
        </View>

        {/* GST Component Breakdown */}
        <View style={styles.card}>
          <Text style={[typography.cardTitle, { marginBottom: 8 }]}>GST Component Breakdown</Text>
          {[
            ['CGST (Central)', '₹1,62,100', '₹78,200', '₹83,900'],
            ['SGST (State)', '₹1,62,100', '₹78,200', '₹83,900'],
            ['IGST (Integrated)', '₹60,000', '₹13,000', '₹47,000'],
          ].map(([name, out, itc, net]) => (
            <View key={name} style={styles.gstRow}>
              <Text style={[styles.gstName, { flex: 1.3 }]}>{name}</Text>
              <Text style={[styles.gstVal, tabularStyle]}>{out}</Text>
              <Text style={[styles.gstVal, tabularStyle]}>{itc}</Text>
              <Text style={[styles.gstNet, tabularStyle]}>{net}</Text>
            </View>
          ))}
        </View>

        {/* Ledger Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['Sales Ledger', 'Purchase Ledger', 'Credit Notes (14)', 'Debit Notes (6)'].map((t) => {
            const active = tab === t;
            return (
              <TouchableOpacity
                key={t}
                onPress={() => setTab(t)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search ledger, transaction ID, GSTIN..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Ledger Cards */}
        {filtered.map((e) => (
          <View key={e.id} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={[styles.mutedText, tabularStyle]}>{e.id}</Text>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>{e.status}</Text>
              </View>
            </View>
            <Text style={styles.partyText}>{e.party}</Text>
            <Text style={styles.mutedText}>{e.type}</Text>
            <View style={styles.cardFooter}>
              <Text style={[styles.mutedText, tabularStyle]}>
                Taxable: {e.taxable} · Tax: {e.tax}
              </Text>
              <Text style={[styles.netText, tabularStyle]}>{e.net}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.secBtn}>
          <Text style={styles.secText}>+ Record Entry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.priBtn} activeOpacity={0.85}>
          <Text style={styles.priText}>File Tax Return</Text>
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
  gstrBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  gstrText: { fontSize: 12, fontWeight: '600', color: colors.heading },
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
  kpiLabel: { fontSize: 11, color: colors.body },
  kpiVal: { fontSize: 16, fontWeight: '700', color: colors.heading, marginTop: 4 },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  gstRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  gstName: { fontSize: 12, fontWeight: '600', color: colors.heading },
  gstVal: { flex: 1, fontSize: 12, color: colors.body, textAlign: 'right' },
  gstNet: { flex: 1, fontSize: 12, fontWeight: '700', color: colors.royalBlue, textAlign: 'right' },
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
  searchInput: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.heading,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusPill: { backgroundColor: colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: '600', color: colors.success },
  partyText: { fontSize: 13, fontWeight: '600', color: colors.heading, marginTop: 4 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  netText: { fontSize: 14, fontWeight: '700', color: colors.heading },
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
  secBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secText: { ...typography.button, color: colors.heading },
  priBtn: {
    flex: 1.2,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priText: { ...typography.button, color: '#FFFFFF' },
});
