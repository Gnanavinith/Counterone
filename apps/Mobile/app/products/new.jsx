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

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const COLORS = ['Navy', 'Charcoal', 'Olive'];

export default function MobileNewProductScreen() {
  const router = useRouter();
  const [name, setName] = useState('Classic Cotton Polo Shirt');
  const [description, setDescription] = useState(
    'Premium 100% combed cotton pique polo shirt with ribbed collar.'
  );
  const [hsnCode, setHsnCode] = useState('610510');
  const [mrp, setMrp] = useState('1199');
  const [cost, setCost] = useState('450');
  const [price, setPrice] = useState('899');
  const [selectedSizes, setSelectedSizes] = useState(['M', 'L', 'XL']);
  const [selectedColors, setSelectedColors] = useState(['Navy', 'Charcoal']);

  const mrpNum = Number(mrp) || 0;
  const costNum = Number(cost) || 0;
  const priceNum = Number(price) || 0;
  const discountPct = mrpNum > 0 ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : 0;
  const marginAmt = priceNum - costNum;
  const marginPct = priceNum > 0 ? ((marginAmt / priceNum) * 100).toFixed(1) : '0.0';

  const toggleSize = (s) =>
    setSelectedSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const toggleColor = (c) =>
    setSelectedColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={[typography.sectionTitle, { flex: 1 }]}>Add Product</Text>
        <TouchableOpacity>
          <Text style={styles.draftLink}>Save as Draft</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship · Main Inventory</Text>
        <Text style={styles.syncText}>● Synced</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Basic Information */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>Basic Information</Text>
          <Text style={[styles.label, { marginTop: 12 }]}>Product Name *</Text>
          <TextInput value={name} onChangeText={setName} style={styles.input} />

          <Text style={[styles.label, { marginTop: 12 }]}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            multiline
            style={[styles.input, { height: 74, textAlignVertical: 'top', paddingTop: 10 }]}
          />

          <Text style={[styles.label, { marginTop: 12 }]}>Product Images</Text>
          <View style={styles.imageRow}>
            <View style={styles.thumbBox}>
              <Text style={styles.thumbText}>FRONT</Text>
            </View>
            <View style={styles.thumbBox}>
              <Text style={styles.thumbText}>BACK</Text>
            </View>
            <TouchableOpacity style={styles.uploadBox}>
              <Text style={styles.uploadText}>+ Upload</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Organization */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>Organization</Text>
          <Text style={[styles.label, { marginTop: 12 }]}>Category *</Text>
          <View style={styles.selectBox}>
            <Text style={styles.selectText}>Men&apos;s Apparel</Text>
            <Text style={styles.chevron}>▾</Text>
          </View>
          <Text style={[styles.label, { marginTop: 12 }]}>Subcategory</Text>
          <View style={styles.selectBox}>
            <Text style={styles.selectText}>Polo T-Shirts</Text>
            <Text style={styles.chevron}>▾</Text>
          </View>
          <Text style={[styles.label, { marginTop: 12 }]}>Brand</Text>
          <View style={styles.selectBox}>
            <Text style={styles.selectText}>Garment Co.</Text>
            <Text style={styles.chevron}>▾</Text>
          </View>
        </View>

        {/* Pricing & Tax */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>Pricing &amp; Tax</Text>
          <View style={styles.grid2}>
            <View style={styles.half}>
              <Text style={styles.label}>HSN Code</Text>
              <TextInput value={hsnCode} onChangeText={setHsnCode} style={[styles.input, tabularStyle]} />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>GST Rate *</Text>
              <View style={styles.selectBox}>
                <Text style={styles.selectText}>12%</Text>
                <Text style={styles.chevron}>▾</Text>
              </View>
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>MRP (₹) *</Text>
              <TextInput
                value={mrp}
                onChangeText={setMrp}
                keyboardType="decimal-pad"
                style={[styles.input, tabularStyle]}
              />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Purchase Price (₹) *</Text>
              <TextInput
                value={cost}
                onChangeText={setCost}
                keyboardType="decimal-pad"
                style={[styles.input, tabularStyle]}
              />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Selling Price (₹) *</Text>
              <TextInput
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                style={[styles.input, tabularStyle]}
              />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Discount</Text>
              <View style={[styles.selectBox, { backgroundColor: colors.background }]}>
                <Text style={[styles.selectText, tabularStyle]}>{discountPct}% off</Text>
              </View>
            </View>
          </View>

          <View style={styles.marginBanner}>
            <Text style={[styles.marginText, tabularStyle]}>
              ↗ Gross Margin: ₹{marginAmt.toFixed(2)} ({marginPct}%)
            </Text>
          </View>
        </View>

        {/* Variant Matrix */}
        <View style={styles.card}>
          <Text style={typography.cardTitle}>Variant Matrix</Text>
          <Text style={[styles.label, { marginTop: 10 }]}>Sizes</Text>
          <View style={styles.chipRow}>
            {SIZES.map((s) => {
              const active = selectedSizes.includes(s);
              return (
                <TouchableOpacity
                  key={s}
                  onPress={() => toggleSize(s)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {active ? `✓ ${s}` : s}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { marginTop: 10 }]}>Colours</Text>
          <View style={styles.chipRow}>
            {COLORS.map((c) => {
              const active = selectedColors.includes(c);
              return (
                <TouchableOpacity
                  key={c}
                  onPress={() => toggleColor(c)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.genRow}>
            <TouchableOpacity style={styles.genBtn}>
              <Text style={styles.genBtnText}>Auto-Gen SKUs</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.genBtn}>
              <Text style={styles.genBtnText}>Gen Barcodes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Text style={styles.saveBtnText}>Save Product</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenWhite, paddingTop: 44 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  backArrow: { fontSize: 20, color: colors.heading },
  draftLink: { fontSize: 13, fontWeight: '600', color: colors.brightBlue },
  subStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  subText: { fontSize: 12, color: colors.body },
  syncText: { fontSize: 12, fontWeight: '600', color: colors.success },
  scrollContent: { padding: 16, gap: 14, paddingBottom: 96 },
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
    backgroundColor: colors.screenWhite,
  },
  imageRow: { flexDirection: 'row', gap: 10 },
  thumbBox: {
    width: 64,
    height: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbText: { fontSize: 10, fontWeight: '700', color: colors.primaryNavy },
  uploadBox: {
    width: 64,
    height: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadText: { fontSize: 11, fontWeight: '600', color: colors.muted },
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
  selectText: { fontSize: 14, color: colors.heading },
  chevron: { fontSize: 13, color: colors.muted },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginTop: 12 },
  half: { width: '48.5%' },
  marginBanner: {
    marginTop: 12,
    backgroundColor: colors.successLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  marginText: { fontSize: 13, fontWeight: '600', color: colors.success },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipActive: { borderColor: colors.royalBlue, backgroundColor: colors.primaryLight },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.body },
  chipTextActive: { color: colors.royalBlue },
  genRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  genBtn: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genBtnText: { fontSize: 12, fontWeight: '600', color: colors.heading },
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
  saveBtn: {
    height: metrics.buttonHeight,
    backgroundColor: colors.royalBlue,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { ...typography.button, color: '#FFFFFF' },
});
