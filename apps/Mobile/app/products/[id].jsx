import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';

const MATRIX = [
  { color: 'Navy Blue', xs: 6, s: 22, m: 58, l: 46, xl: 20, total: 162 },
  { color: 'Charcoal', xs: 4, s: 16, m: 36, l: 28, xl: 14, total: 104 },
  { color: 'Olive Green', xs: 2, s: 10, m: 24, l: 20, xl: 8, total: 76 },
];

export default function MobileProductDetailScreen() {
  const router = useRouter();
  const [tab, setTab] = useState('Sales');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={typography.sectionTitle}>Product Details</Text>
          <Text style={styles.subText}>POLO-NV-02 · Garment Co. · ● Active · In Stock</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/products/new')}>
          <Text style={styles.editLink}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Image Gallery */}
        <View style={styles.card}>
          <View style={styles.mainImage}>
            <Text style={styles.mainImageText}>CLASSIC COTTON POLO</Text>
          </View>
          <View style={styles.thumbRow}>
            {['FRONT', 'BACK', 'COLLAR', 'FABRIC'].map((t, i) => (
              <View key={t} style={[styles.thumb, i === 0 && styles.thumbActive]}>
                <Text style={styles.thumbText}>{t}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Product Info */}
        <View style={styles.card}>
          <View style={styles.tagRow}>
            {['Garment Co.', "Men's Apparel", 'Polo T-Shirts'].map((tag) => (
              <View key={tag} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
          <Text style={[typography.cardTitle, { marginTop: 8 }]}>Classic Cotton Polo Shirt</Text>
          <View style={styles.skuRow}>
            <View style={styles.stockPill}>
              <Text style={[styles.stockPillText, tabularStyle]}>● In Stock (342 pcs)</Text>
            </View>
            <Text style={[styles.mutedText, tabularStyle]}>SKU: POLO-NV-02 · 89012480</Text>
          </View>
          <Text style={[typography.body, { marginTop: 8 }]}>
            Premium 100% combed cotton pique polo shirt with ribbed collar and cuffs.
          </Text>
        </View>

        {/* Pricing */}
        <View style={styles.card}>
          <View style={styles.priceGrid}>
            <View style={styles.priceCell}>
              <Text style={[styles.priceVal, tabularStyle]}>₹450.00</Text>
              <Text style={styles.mutedText}>Purchase Cost</Text>
            </View>
            <View style={styles.priceCell}>
              <Text style={[styles.priceVal, tabularStyle]}>₹899.00</Text>
              <Text style={styles.mutedText}>Selling Price</Text>
            </View>
            <View style={styles.priceCell}>
              <Text style={[styles.priceVal, tabularStyle]}>₹1,199.00</Text>
              <Text style={styles.mutedText}>MRP</Text>
            </View>
            <View style={styles.priceCell}>
              <Text style={[styles.priceVal, tabularStyle]}>25% (₹300 off)</Text>
              <Text style={styles.mutedText}>Discount</Text>
            </View>
          </View>

          <View style={styles.marginStrip}>
            <Text style={[styles.marginText, tabularStyle]}>
              Gross Margin: ₹449.00 (49.9%)
            </Text>
            <Text style={[styles.mutedText, tabularStyle]}>GST: 12% (HSN: 610510)</Text>
          </View>
        </View>

        {/* Size & Colour Stock */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={typography.cardTitle}>Size &amp; Colour Stock</Text>
            <View style={styles.stockPill}>
              <Text style={[styles.stockPillText, tabularStyle]}>342 pcs</Text>
            </View>
          </View>

          <View style={styles.matrixHeader}>
            <Text style={[styles.matrixHeadCell, { flex: 1.5 }]}>Variant</Text>
            <Text style={styles.matrixHeadCell}>XS</Text>
            <Text style={styles.matrixHeadCell}>S</Text>
            <Text style={styles.matrixHeadCell}>M</Text>
            <Text style={styles.matrixHeadCell}>L</Text>
            <Text style={styles.matrixHeadCell}>XL</Text>
            <Text style={styles.matrixHeadCell}>Total</Text>
          </View>
          {MATRIX.map((r) => (
            <View key={r.color} style={styles.matrixRow}>
              <Text style={[styles.matrixCell, { flex: 1.5, fontWeight: '600' }]}>{r.color}</Text>
              <Text style={[styles.matrixCell, tabularStyle]}>{r.xs}</Text>
              <Text style={[styles.matrixCell, tabularStyle]}>{r.s}</Text>
              <Text style={[styles.matrixCell, tabularStyle]}>{r.m}</Text>
              <Text style={[styles.matrixCell, tabularStyle]}>{r.l}</Text>
              <Text style={[styles.matrixCell, tabularStyle]}>{r.xl}</Text>
              <Text style={[styles.matrixCell, tabularStyle, { fontWeight: '700' }]}>{r.total}</Text>
            </View>
          ))}
        </View>

        {/* History & Activity */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>History &amp; Activity</Text>
          <View style={styles.tabRow}>
            {['Sales', 'Purchases', 'Movement'].map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setTab(t)}
                style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.histRow}>
            <Text style={[styles.histText, tabularStyle]}>#INV-2026-8942 · Priya Sharma · 2 pcs</Text>
            <Text style={[styles.histAmount, tabularStyle]}>₹1,798.00</Text>
          </View>
          <View style={styles.histRow}>
            <Text style={[styles.histText, tabularStyle]}>#INV-2026-8941 · David Miller · 1 pc</Text>
            <Text style={[styles.histAmount, tabularStyle]}>₹899.00</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.printBtn}>
          <Text style={styles.printText}>Print Label</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => router.push('/products/new')}
          activeOpacity={0.85}
        >
          <Text style={styles.editBtnText}>Edit Product</Text>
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
  subText: { fontSize: 11, color: colors.success, marginTop: 2 },
  editLink: { fontSize: 13, fontWeight: '600', color: colors.brightBlue },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 96 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  mainImage: {
    height: 150,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainImageText: { fontSize: 14, fontWeight: '700', color: colors.primaryNavy },
  thumbRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 10 },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbActive: { borderColor: colors.royalBlue, borderWidth: 2 },
  thumbText: { fontSize: 9, fontWeight: '600', color: colors.muted },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagPill: { backgroundColor: colors.background, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  tagText: { fontSize: 11, fontWeight: '500', color: colors.body },
  skuRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' },
  stockPill: { backgroundColor: colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  stockPillText: { fontSize: 11, fontWeight: '600', color: colors.success },
  mutedText: { fontSize: 11, color: colors.muted },
  priceGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  priceCell: { width: '47%' },
  priceVal: { fontSize: 16, fontWeight: '700', color: colors.heading },
  marginStrip: {
    marginTop: 12,
    backgroundColor: colors.successLight,
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  marginText: { fontSize: 12, fontWeight: '600', color: colors.success },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  matrixHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 6,
  },
  matrixHeadCell: { flex: 1, fontSize: 11, fontWeight: '600', color: colors.muted, textAlign: 'right' },
  matrixRow: {
    flexDirection: 'row',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  matrixCell: { flex: 1, fontSize: 12, color: colors.heading, textAlign: 'right' },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 10 },
  tabBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: colors.primaryLight },
  tabText: { fontSize: 12, fontWeight: '600', color: colors.muted },
  tabTextActive: { color: colors.royalBlue },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  histText: { fontSize: 12, color: colors.body },
  histAmount: { fontSize: 12, fontWeight: '600', color: colors.heading },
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
  printBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  printText: { ...typography.button, color: colors.heading },
  editBtn: {
    flex: 1.2,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnText: { ...typography.button, color: '#FFFFFF' },
});
