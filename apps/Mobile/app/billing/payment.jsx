import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';

const METHODS = ['Cash', 'UPI / QR', 'Card', 'Bank Transfer', 'Split Payment'];

export default function MobilePaymentScreen() {
  const router = useRouter();
  const totalPayable = 2280.0;
  const [method, setMethod] = useState('Cash');
  const [amountReceived, setAmountReceived] = useState('2500');
  const [reference, setReference] = useState('');
  const [printReceipt, setPrintReceipt] = useState(true);
  const [downloadPdf, setDownloadPdf] = useState(true);
  const [shareWhatsapp, setShareWhatsapp] = useState(true);

  const receivedNum = Number(amountReceived) || 0;
  const balance = +(receivedNum - totalPayable).toFixed(2);

  const handleComplete = () => {
    console.log('Mobile sale completed:', {
      method,
      amountReceived: receivedNum,
      balance,
      reference,
      printReceipt,
      downloadPdf,
      shareWhatsapp,
    });
    router.replace('/(tabs)/billing');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.handle} />

      <View style={styles.header}>
        <View>
          <Text style={typography.sectionTitle}>Complete Payment</Text>
          <Text style={styles.subtitle}>
            Invoice #INV-2026-8942 · Customer: Priya Sharma (+91 98765 43210)
          </Text>
        </View>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Total Payable Card */}
        <View style={styles.payableCard}>
          <View style={styles.payableRow}>
            <View>
              <Text style={styles.payableLabel}>TOTAL PAYABLE</Text>
              <Text style={styles.payableMeta}>4 items · GST Included</Text>
            </View>
            <Text style={[styles.payableAmount, tabularStyle]}>₹{totalPayable.toFixed(2)}</Text>
          </View>
        </View>

        {/* Payment Method */}
        <Text style={styles.sectionLabel}>SELECT PAYMENT METHOD</Text>
        <View style={styles.methodGrid}>
          {METHODS.map((m) => {
            const active = method === m;
            return (
              <TouchableOpacity
                key={m}
                onPress={() => setMethod(m)}
                style={[styles.methodCard, active && styles.methodCardActive]}
              >
                <Text style={[styles.methodText, active && styles.methodTextActive]}>{m}</Text>
                {active && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Amount Received */}
        <Text style={[typography.label, { marginTop: 16, marginBottom: 6 }]}>Amount Received</Text>
        <TextInput
          value={amountReceived}
          onChangeText={setAmountReceived}
          keyboardType="decimal-pad"
          style={[styles.input, tabularStyle, { fontSize: 16, fontWeight: '600' }]}
        />

        <View style={styles.presetRow}>
          {[
            { label: `Exact (₹${totalPayable.toFixed(0)})`, val: totalPayable },
            { label: '₹2,300', val: 2300 },
            { label: '₹2,500', val: 2500 },
            { label: '₹3,000', val: 3000 },
          ].map((p) => (
            <TouchableOpacity
              key={p.label}
              onPress={() => setAmountReceived(String(p.val))}
              style={styles.presetChip}
            >
              <Text style={[styles.presetText, tabularStyle]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Balance Banner */}
        <View
          style={[
            styles.balanceBanner,
            { backgroundColor: balance >= 0 ? colors.successLight : colors.dangerLight },
          ]}
        >
          <Text
            style={[
              styles.balanceText,
              tabularStyle,
              { color: balance >= 0 ? colors.success : colors.danger },
            ]}
          >
            {balance >= 0
              ? `✓  Balance Change to Return: ₹${balance.toFixed(2)}`
              : `Balance Due: ₹${Math.abs(balance).toFixed(2)}`}
          </Text>
        </View>

        {/* Reference */}
        <Text style={[typography.label, { marginTop: 16, marginBottom: 6 }]}>
          Payment Reference / Transaction ID (Optional)
        </Text>
        <TextInput
          value={reference}
          onChangeText={setReference}
          placeholder="Enter UTR, transaction ID or ref no."
          placeholderTextColor={colors.muted}
          style={styles.input}
        />

        {/* Post-Sale Options */}
        <View style={styles.optionsBox}>
          {[
            {
              label: 'Print receipt',
              sub: 'Thermal Bluetooth printer connected',
              checked: printReceipt,
              toggle: () => setPrintReceipt((v) => !v),
            },
            {
              label: 'Download invoice PDF',
              checked: downloadPdf,
              toggle: () => setDownloadPdf((v) => !v),
            },
            {
              label: 'Share on WhatsApp (+91 98765 43210)',
              checked: shareWhatsapp,
              toggle: () => setShareWhatsapp((v) => !v),
            },
          ].map((opt) => (
            <TouchableOpacity key={opt.label} onPress={opt.toggle} style={styles.optionRow}>
              <View style={[styles.checkbox, opt.checked && styles.checkboxChecked]}>
                {opt.checked && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionLabel}>{opt.label}</Text>
                {opt.sub && <Text style={styles.optionSub}>{opt.sub}</Text>}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.completeBtn} onPress={handleComplete} activeOpacity={0.85}>
          <Text style={styles.completeText}>Complete Sale &amp; Print</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenWhite, paddingTop: 14 },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  subtitle: { fontSize: 12, color: colors.muted, marginTop: 2 },
  closeText: { fontSize: 18, color: colors.muted },
  scrollContent: { padding: 20, paddingBottom: 100 },
  payableCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: metrics.cardRadius,
    padding: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  payableRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  payableLabel: { fontSize: 12, fontWeight: '700', color: colors.primaryNavy },
  payableMeta: { fontSize: 11, color: colors.body, marginTop: 2 },
  payableAmount: { fontSize: 22, fontWeight: '700', color: colors.primaryNavy },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted,
    marginTop: 18,
    marginBottom: 8,
  },
  methodGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  methodCard: {
    width: '48.5%',
    height: 46,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  methodCardActive: { borderColor: colors.royalBlue, backgroundColor: colors.primaryLight },
  methodText: { fontSize: 13, fontWeight: '600', color: colors.heading },
  methodTextActive: { color: colors.royalBlue },
  check: { fontSize: 14, fontWeight: '700', color: colors.royalBlue },
  input: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.heading,
    backgroundColor: colors.screenWhite,
  },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  presetChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  presetText: { fontSize: 12, fontWeight: '500', color: colors.body },
  balanceBanner: {
    marginTop: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  balanceText: { fontSize: 13, fontWeight: '600' },
  optionsBox: {
    marginTop: 16,
    backgroundColor: colors.background,
    borderRadius: metrics.cardRadius,
    padding: 12,
    gap: 12,
  },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.screenWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  checkmark: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  optionLabel: { fontSize: 13, fontWeight: '500', color: colors.heading },
  optionSub: { fontSize: 11, color: colors.muted },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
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
    flex: 1.6,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeText: { ...typography.button, color: '#FFFFFF' },
});
