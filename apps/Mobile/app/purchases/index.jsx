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

const ITEMS = [
  { id: '1', title: 'Classic Cotton Polo · POLO-NV-02', variants: 'M: 40 | L: 30 | XL: 20 | XXL: 10', meta: 'Qty: 100 · Cost: ₹450 · Disc: 5% · GST: 12%', total: '₹47,880.00' },
  { id: '2', title: 'Slim Fit Denim Jeans · DEN-IND-09', variants: '30: 15 | 32: 25 | 34: 20 | 36: 15', meta: 'Qty: 75 · Cost: ₹720 · Disc: 0% · GST: 12%', total: '₹60,480.00' },
  { id: '3', title: 'Linen Casual Shirt · LIN-OLV-14', variants: 'S: 10 | M: 20 | L: 15 | XL: 5', meta: 'Qty: 50 · Cost: ₹580 · Disc: 0% · GST: 12%', total: '₹32,480.00' },
];

export default function MobilePurchasesScreen() {
  const router = useRouter();
  const [invoiceNo, setInvoiceNo] = useState('PINV-2026-0582');
  const [amountPaid, setAmountPaid] = useState('60000');

  const totalPurchase = 140840;
  const dueBalance = Math.max(0, totalPurchase - (Number(amountPaid) || 0));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={[typography.sectionTitle, { flex: 1 }]}>Purchase Management</Text>
      </View>
      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship ▾</Text>
        <Text style={styles.syncText}>● Synced · Active</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>MTD Purchases</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹18,42,500</Text>
            <Text style={[styles.kpiMeta, { color: colors.success }]}>+8.4% MoM</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Purchase Orders</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>6 Open POs</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Pending Pay</Text>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.warning }]}>₹3,21,400</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Received MTD</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>12,450 pcs</Text>
          </View>
        </View>

        {/* Supplier & Invoice Details */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>Supplier &amp; Invoice Details</Text>
          <Text style={[styles.label, { marginTop: 10 }]}>Supplier *</Text>
          <View style={styles.selectBox}>
            <Text style={styles.selectText}>Apex Garments Ltd. (SUP-042)</Text>
            <Text style={styles.chevron}>▾</Text>
          </View>

          <View style={styles.grid2}>
            <View style={styles.half}>
              <Text style={styles.label}>Invoice No. *</Text>
              <TextInput
                value={invoiceNo}
                onChangeText={setInvoiceNo}
                style={[styles.input, tabularStyle]}
              />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Purchase Date *</Text>
              <View style={styles.selectBox}>
                <Text style={[styles.selectText, tabularStyle]}>28 Dec 2026</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Procured Items */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={typography.cardTitle}>Procured Items</Text>
            <Text style={[styles.mutedText, tabularStyle]}>3 items · 225 pcs</Text>
          </View>

          <TextInput
            placeholder="Search or scan product to add..."
            placeholderTextColor={colors.muted}
            style={[styles.input, { marginTop: 10, marginBottom: 6 }]}
          />

          {ITEMS.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={[styles.mutedText, tabularStyle]}>{item.variants}</Text>
                <Text style={[styles.mutedText, tabularStyle]}>{item.meta}</Text>
              </View>
              <Text style={[styles.itemTotal, tabularStyle]}>{item.total}</Text>
            </View>
          ))}
        </View>

        {/* Billing Summary */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>Billing Summary</Text>
          <Text style={[styles.mutedText, tabularStyle, { marginTop: 6 }]}>
            Subtotal: ₹1,28,000 · Discount: −₹2,250 · GST (12%): ₹15,090
          </Text>
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>TOTAL PURCHASE:</Text>
            <Text style={[styles.totalVal, tabularStyle]}>
              ₹{totalPurchase.toLocaleString('en-IN')}.00
            </Text>
          </View>

          <View style={styles.grid2}>
            <View style={styles.half}>
              <Text style={styles.label}>Payment Status</Text>
              <View style={[styles.selectBox, { backgroundColor: colors.warningLight }]}>
                <Text style={[styles.selectText, { color: colors.warning, fontWeight: '600' }]}>
                  Partially Paid
                </Text>
                <Text style={styles.chevron}>▾</Text>
              </View>
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Amount Paid (₹)</Text>
              <TextInput
                value={amountPaid}
                onChangeText={setAmountPaid}
                keyboardType="decimal-pad"
                style={[styles.input, tabularStyle]}
              />
            </View>
          </View>
          <Text style={[styles.mutedText, tabularStyle, { marginTop: 6 }]}>
            Due Balance: ₹{dueBalance.toLocaleString('en-IN')}.00
          </Text>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.draftBtn}>
          <Text style={styles.draftText}>Save Draft</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Text style={styles.saveText}>Save Purchase</Text>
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
  kpiMeta: { fontSize: 11, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  label: { ...typography.label, marginBottom: 6 },
  input: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.heading,
  },
  selectBox: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: { fontSize: 13, color: colors.heading },
  chevron: { fontSize: 13, color: colors.muted },
  grid2: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 12 },
  half: { flex: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemTitle: { fontSize: 13, fontWeight: '600', color: colors.heading },
  itemTotal: { fontSize: 13, fontWeight: '700', color: colors.heading },
  totalBox: {
    marginTop: 10,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { fontSize: 13, fontWeight: '700', color: colors.primaryNavy },
  totalVal: { fontSize: 18, fontWeight: '700', color: colors.primaryNavy },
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
  draftBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  draftText: { ...typography.button, color: colors.heading },
  saveBtn: {
    flex: 1.3,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { ...typography.button, color: '#FFFFFF' },
});
