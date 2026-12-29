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

export default function MobileInvoiceTemplateScreen() {
  const router = useRouter();
  const [format, setFormat] = useState('A4 Standard Invoice');
  const [logoPos, setLogoPos] = useState('Left');
  const [docTitle, setDocTitle] = useState('TAX INVOICE');
  const [footerGreeting, setFooterGreeting] = useState('Thank you for shopping with Garment Suite!');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={[typography.sectionTitle, { flex: 1 }]}>Invoice Template</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.saveLink}>✓ Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship ▾</Text>
        <Text style={styles.syncText}>● Synced · Active</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Format Toggle */}
        <View style={styles.segmented}>
          {['A4 Standard Invoice', '80mm Thermal Receipt'].map((f) => {
            const active = format === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFormat(f)}
                style={[styles.segBtn, active && styles.segBtnActive]}
              >
                <Text style={[styles.segText, active && styles.segTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Live Preview */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>Live Preview ({format})</Text>
          <View style={styles.previewBox}>
            <View style={styles.previewHeader}>
              {logoPos !== 'Hide' && <Text style={styles.previewBrand}>GARMENT SUITE</Text>}
              <Text style={styles.previewDoc}>{docTitle}</Text>
            </View>
            <Text style={styles.mutedText}>Garment Suite Retail Pvt. Ltd. · #INV-2026-8942</Text>
            <View style={styles.previewLine}>
              <Text style={styles.previewItem}>Polo Shirt (Navy, M) × 2</Text>
              <Text style={[styles.previewAmt, tabularStyle]}>₹1,798.00</Text>
            </View>
            <View style={styles.previewLine}>
              <Text style={styles.previewItem}>Denim Jeans (Indigo, 32) × 1</Text>
              <Text style={[styles.previewAmt, tabularStyle]}>₹1,499.00</Text>
            </View>
            <View style={styles.previewTotalRow}>
              <Text style={styles.previewTotalLabel}>TOTAL AMOUNT:</Text>
              <Text style={[styles.previewTotalVal, tabularStyle]}>₹3,297.00</Text>
            </View>
            <Text style={[styles.mutedText, { marginTop: 6 }]}>{footerGreeting}</Text>
          </View>
        </View>

        {/* Logo & Branding */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>LOGO &amp; BRANDING</Text>
          <Text style={styles.label}>Logo Position</Text>
          <View style={styles.posRow}>
            {['Left', 'Center', 'Right', 'Hide'].map((p) => {
              const active = logoPos === p;
              return (
                <TouchableOpacity
                  key={p}
                  onPress={() => setLogoPos(p)}
                  style={[styles.posBtn, active && styles.posBtnActive]}
                >
                  <Text style={[styles.posText, active && styles.posTextActive]}>{p}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Header Customization */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>HEADER CUSTOMIZATION</Text>
          <Text style={styles.label}>Document Title</Text>
          <TextInput value={docTitle} onChangeText={setDocTitle} style={styles.input} />
        </View>

        {/* Terms & Footer */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>TERMS &amp; FOOTER</Text>
          <Text style={styles.label}>Footer Greeting</Text>
          <TextInput
            value={footerGreeting}
            onChangeText={setFooterGreeting}
            style={styles.input}
          />
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.testBtn}>
          <Text style={styles.testText}>Print Test</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Text style={styles.saveText}>Save Template</Text>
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
  saveLink: { fontSize: 13, fontWeight: '600', color: colors.royalBlue },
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
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 4,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 6, alignItems: 'center' },
  segBtnActive: { backgroundColor: colors.royalBlue },
  segText: { fontSize: 12, fontWeight: '600', color: colors.body },
  segTextActive: { color: '#FFFFFF' },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  previewBox: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    backgroundColor: colors.screenWhite,
  },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  previewBrand: { fontSize: 13, fontWeight: '700', color: colors.primaryNavy },
  previewDoc: { fontSize: 13, fontWeight: '700', color: colors.heading },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 4 },
  previewLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    marginTop: 4,
  },
  previewItem: { fontSize: 12, color: colors.body },
  previewAmt: { fontSize: 12, fontWeight: '600', color: colors.heading },
  previewTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  previewTotalLabel: { fontSize: 12, fontWeight: '700', color: colors.heading },
  previewTotalVal: { fontSize: 13, fontWeight: '700', color: colors.primaryNavy },
  sectionLabel: { fontSize: 11, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  label: { ...typography.label, marginBottom: 6 },
  posRow: { flexDirection: 'row', gap: 8 },
  posBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posBtnActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  posText: { fontSize: 12, fontWeight: '600', color: colors.body },
  posTextActive: { color: '#FFFFFF' },
  input: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.heading,
  },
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
  testBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testText: { ...typography.button, color: colors.heading },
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
