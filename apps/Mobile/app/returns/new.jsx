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

export default function MobileReturnsScreen() {
  const router = useRouter();
  const [invoiceNo, setInvoiceNo] = useState('INV-2026-8942');
  const [settlement, setSettlement] = useState('Even Direct Exchange');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={typography.sectionTitle}>Returns &amp; Exchanges</Text>
          <Text style={styles.subText}>Process Return / Exchange · Main Flagship</Text>
        </View>
        <Text style={styles.syncText}>● Synced</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 1. Original Invoice Search */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>1. Original Invoice Search</Text>
          <Text style={[styles.label, { marginTop: 10 }]}>Search Invoice #</Text>
          <TextInput
            value={invoiceNo}
            onChangeText={setInvoiceNo}
            style={[styles.input, tabularStyle]}
          />
          <View style={styles.eligibleBanner}>
            <Text style={styles.eligibleText}>✓  Eligible for Return (14-day policy)</Text>
          </View>
          <View style={styles.custBox}>
            <Text style={styles.custName}>Priya Sharma · +91 98765 43210</Text>
            <Text style={[styles.mutedText, tabularStyle]}>
              Original Invoice Total: ₹2,280.00 · 4 items
            </Text>
          </View>
        </View>

        {/* 2. Items for Return */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>2. Items for Return</Text>
          <View style={styles.itemHeader}>
            <View style={styles.thumb}>
              <Text style={styles.thumbText}>POLO</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>Classic Cotton Polo Shirt · POLO-NV-02</Text>
              <Text style={[styles.mutedText, tabularStyle]}>
                Size: M · Navy Blue · ₹899.00
              </Text>
            </View>
          </View>
          <View style={styles.grid2}>
            <View style={styles.half}>
              <Text style={styles.label}>Return Qty</Text>
              <View style={styles.selectBox}>
                <Text style={styles.selectText}>1 (of 2)</Text>
              </View>
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Return Reason</Text>
              <View style={styles.selectBox}>
                <Text style={styles.selectText}>Size too small</Text>
              </View>
            </View>
          </View>
          <Text style={[styles.refundText, tabularStyle]}>Refund Value: ₹899.00</Text>
        </View>

        {/* 3. Exchange Product Selection */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>3. Exchange Product Selection</Text>
          <View style={styles.grid2}>
            <View style={styles.half}>
              <Text style={styles.label}>New Size</Text>
              <View style={styles.selectBox}>
                <Text style={styles.selectText}>L</Text>
              </View>
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>New Colour</Text>
              <View style={styles.selectBox}>
                <Text style={styles.selectText}>Navy Blue</Text>
              </View>
            </View>
          </View>
          <Text style={[styles.stockText, tabularStyle]}>46 pcs in stock · ₹899.00</Text>
        </View>

        {/* 4. Summary & Settlement */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>4. Summary &amp; Settlement</Text>
          <Text style={[styles.mutedText, tabularStyle, { marginTop: 6 }]}>
            Return Value: ₹899.00 · Exchange Value: ₹899.00
          </Text>
          <View style={styles.netBox}>
            <Text style={[styles.netTitle, tabularStyle]}>NET DUE: ₹0.00 (Even Exchange)</Text>
            <Text style={styles.netSub}>No balance payable or refundable</Text>
          </View>

          {['Even Direct Exchange', 'Issue Store Credit (+₹899.00)', 'Cash / Original Payment'].map(
            (opt) => (
              <TouchableOpacity
                key={opt}
                onPress={() => setSettlement(opt)}
                style={styles.radioRow}
              >
                <View style={[styles.radio, settlement === opt && styles.radioActive]} />
                <Text style={styles.radioText}>{opt}</Text>
              </TouchableOpacity>
            )
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.completeBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Text style={styles.completeText}>Complete Exchange</Text>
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backArrow: { fontSize: 20, color: colors.heading },
  subText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  syncText: { fontSize: 11, fontWeight: '600', color: colors.success },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 96 },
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
  eligibleBanner: {
    marginTop: 10,
    backgroundColor: colors.successLight,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  eligibleText: { fontSize: 12, fontWeight: '600', color: colors.success },
  custBox: {
    marginTop: 10,
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 10,
  },
  custName: { fontSize: 13, fontWeight: '600', color: colors.heading },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  itemHeader: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 10 },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbText: { fontSize: 10, fontWeight: '700', color: colors.primaryNavy },
  itemName: { fontSize: 13, fontWeight: '600', color: colors.heading },
  grid2: { flexDirection: 'row', gap: 10, marginTop: 12 },
  half: { flex: 1 },
  selectBox: {
    height: 42,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  selectText: { fontSize: 13, color: colors.heading },
  refundText: { fontSize: 13, fontWeight: '700', color: colors.success, marginTop: 10 },
  stockText: { fontSize: 12, fontWeight: '600', color: colors.success, marginTop: 10 },
  netBox: {
    marginTop: 10,
    marginBottom: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    padding: 12,
  },
  netTitle: { fontSize: 14, fontWeight: '700', color: colors.primaryNavy },
  netSub: { fontSize: 11, color: colors.body, marginTop: 2 },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  radioActive: { borderColor: colors.royalBlue, borderWidth: 5 },
  radioText: { fontSize: 13, color: colors.heading },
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
  cancelBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { ...typography.button, color: colors.heading },
  completeBtn: {
    flex: 1.4,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeText: { ...typography.button, color: '#FFFFFF' },
});
