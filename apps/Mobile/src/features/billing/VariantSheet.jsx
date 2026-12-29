import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { colors, typography, metrics, tabularStyle } from '../../theme/tokens.js';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const COLORS = [
  { name: 'Navy Blue', hex: '#172554' },
  { name: 'Black', hex: '#111827' },
  { name: 'Charcoal', hex: '#4B5563' },
  { name: 'Olive', hex: '#4D7C0F' },
  { name: 'White', hex: '#F9FAFB' },
];

export default function VariantSheet({ visible, product, onClose, onAddToCart }) {
  const [size, setSize] = useState('M');
  const [color, setColor] = useState(COLORS[0]);
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const lineTotal = (product.price * qty).toFixed(2);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <View style={styles.thumb}>
              <Text style={styles.thumbText}>{product.tag}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={typography.cardTitle}>{product.name}</Text>
              <Text style={[styles.skuText, tabularStyle]}>
                SKU: {product.sku} · ₹{product.price.toFixed(2)}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={[typography.label, { marginTop: 14, marginBottom: 8 }]}>Size</Text>
          <View style={styles.sizeRow}>
            {SIZES.map((s) => {
              const active = size === s;
              return (
                <TouchableOpacity
                  key={s}
                  onPress={() => setSize(s)}
                  style={[styles.sizeChip, active && styles.sizeChipActive]}
                >
                  <Text style={[styles.sizeText, active && styles.sizeTextActive]}>{s}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.stockHint}>{size}: 18 in stock</Text>

          <Text style={[typography.label, { marginTop: 14, marginBottom: 8 }]}>
            Colour: {color.name}
          </Text>
          <View style={styles.colorRow}>
            {COLORS.map((c) => {
              const active = color.name === c.name;
              return (
                <TouchableOpacity
                  key={c.name}
                  onPress={() => setColor(c)}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c.hex },
                    active && styles.colorDotActive,
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.footerRow}>
            <View style={styles.qtyBox}>
              <TouchableOpacity
                onPress={() => setQty((q) => Math.max(1, q - 1))}
                style={styles.qtyBtn}
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={[styles.qtyValue, tabularStyle]}>{qty}</Text>
              <TouchableOpacity onPress={() => setQty((q) => q + 1)} style={styles.qtyBtn}>
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                onAddToCart({ product, size, color: color.name, qty });
                setQty(1);
                onClose();
              }}
              activeOpacity={0.85}
            >
              <Text style={[styles.addBtnText, tabularStyle]}>Add to Cart · ₹{lineTotal}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 37, 84, 0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.screenWhite,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: 28,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbText: { fontSize: 10, fontWeight: '700', color: colors.primaryNavy },
  skuText: { fontSize: 12, color: colors.muted, marginTop: 2 },
  closeText: { fontSize: 18, color: colors.muted },
  sizeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sizeChip: {
    minWidth: 42,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  sizeChipActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  sizeText: { fontSize: 12, fontWeight: '600', color: colors.heading },
  sizeTextActive: { color: '#FFFFFF' },
  stockHint: { fontSize: 11, color: colors.muted, marginTop: 6 },
  colorRow: { flexDirection: 'row', gap: 10 },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  colorDotActive: { borderWidth: 2.5, borderColor: colors.royalBlue },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20 },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    height: metrics.buttonHeight,
    paddingHorizontal: 6,
  },
  qtyBtn: { width: 32, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 18, fontWeight: '600', color: colors.heading },
  qtyValue: { width: 26, textAlign: 'center', fontSize: 14, fontWeight: '600', color: colors.heading },
  addBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    backgroundColor: colors.royalBlue,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { ...typography.button, color: '#FFFFFF' },
});
