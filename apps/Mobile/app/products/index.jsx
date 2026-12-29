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

const FILTERS = ['All Categories ▾', 'All Brands ▾', 'In Stock', 'Low Stock (34)', 'Out of Stock'];

const PRODUCTS = [
  { id: '1', name: 'Classic Cotton Polo Shirt', tag: 'POLO', meta: 'POLO-NV-02 · Garment Co.', category: "Men's Apparel", variants: '14 Variants (XS–3XL, 3 Clrs)', cost: 450, price: 899, stock: 342 },
  { id: '2', name: 'Slim Fit Denim Jeans', tag: 'DENIM', meta: 'DEN-IND-09 · Apex Denim', category: "Men's Apparel", variants: '12 Variants (28–38, 2 Clrs)', cost: 720, price: 1499, stock: 186 },
  { id: '3', name: 'Linen Casual Shirt', tag: 'SHIRT', meta: 'LIN-OLV-14 · Garment Co.', category: "Men's Apparel", variants: '8 Variants (S–XXL, 2 Clrs)', cost: 580, price: 1299, stock: 42 },
  { id: '4', name: 'Floral Summer Dress', tag: 'DRESS', meta: 'DR-CRL-03 · Bloom Boutique', category: "Women's Apparel", variants: '6 Variants (XS–XL, 1 Clr)', cost: 840, price: 1799, stock: 7 },
];

export default function MobileProductsScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('In Stock');

  const filtered = PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.meta.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <View>
            <View style={styles.titleRow}>
              <Text style={typography.sectionTitle}>Products</Text>
              <View style={styles.countPill}>
                <Text style={[styles.countText, tabularStyle]}>4,120</Text>
              </View>
            </View>
            <Text style={styles.subText}>Main Flagship · ● Synced · Active</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>⊞</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>↓</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search product name, SKU, barcode..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((f) => {
          const active = activeFilter === f;
          return (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter(f)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Product Cards */}
      <ScrollView contentContainerStyle={styles.listContent}>
        {filtered.map((p) => {
          const low = p.stock <= 10;
          return (
            <View key={p.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.thumb}>
                  <Text style={styles.thumbText}>{p.tag}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.productName} numberOfLines={1}>
                      {p.name}
                    </Text>
                    <View style={[styles.stockBadge, low ? styles.warnBg : styles.okBg]}>
                      <Text
                        style={[
                          styles.stockText,
                          tabularStyle,
                          { color: low ? colors.warning : colors.success },
                        ]}
                      >
                        {p.stock} pcs · {low ? 'Low Stock' : 'In Stock'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.metaText}>{p.meta}</Text>
                  <Text style={styles.catText}>{p.category}</Text>
                  <Text style={styles.variantText}>{p.variants}</Text>
                  <View style={styles.priceRow}>
                    <Text style={[styles.priceText, tabularStyle]}>
                      Cost: ₹{p.cost.toFixed(2)} · Price: ₹{p.price.toFixed(2)}
                    </Text>
                    <View style={styles.activePill}>
                      <Text style={styles.activeText}>Active</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <TouchableOpacity>
                  <Text style={styles.barcodeLink}>Generate Barcode</Text>
                </TouchableOpacity>
                <View style={styles.footerActions}>
                  <TouchableOpacity onPress={() => router.push(`/products/${p.id}`)}>
                    <Text style={styles.editLink}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <Text style={styles.deleteLink}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Floating Add Product Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/products/new')}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+ Add Product</Text>
      </TouchableOpacity>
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
    paddingBottom: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backArrow: { fontSize: 20, color: colors.heading },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countText: { fontSize: 11, fontWeight: '600', color: colors.royalBlue },
  subText: { fontSize: 11, color: colors.success, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnText: { fontSize: 15, color: colors.heading },
  searchWrap: { paddingHorizontal: 16, marginBottom: 10 },
  searchInput: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.heading,
  },
  filterRow: { paddingHorizontal: 16, paddingBottom: 10, gap: 8 },
  filterChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  filterChipActive: { backgroundColor: colors.successLight, borderColor: colors.success },
  filterText: { fontSize: 12, fontWeight: '500', color: colors.body },
  filterTextActive: { color: colors.success, fontWeight: '600' },
  listContent: { padding: 16, gap: 12, paddingBottom: 90 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 12,
  },
  cardTop: { flexDirection: 'row', gap: 12 },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbText: { fontSize: 10, fontWeight: '700', color: colors.primaryNavy },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  productName: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.heading },
  stockBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  okBg: { backgroundColor: colors.successLight },
  warnBg: { backgroundColor: colors.warningLight },
  stockText: { fontSize: 10, fontWeight: '600' },
  metaText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  catText: { fontSize: 12, color: colors.body, marginTop: 2 },
  variantText: { fontSize: 12, fontWeight: '500', color: colors.brightBlue, marginTop: 2 },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  priceText: { fontSize: 12, fontWeight: '600', color: colors.heading },
  activePill: { backgroundColor: colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  activeText: { fontSize: 10, fontWeight: '600', color: colors.success },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  barcodeLink: { fontSize: 12, fontWeight: '600', color: colors.brightBlue },
  footerActions: { flexDirection: 'row', gap: 14 },
  editLink: { fontSize: 12, fontWeight: '600', color: colors.royalBlue },
  deleteLink: { fontSize: 12, fontWeight: '600', color: colors.danger },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 20,
    height: metrics.buttonHeight,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  fabText: { ...typography.button, color: '#FFFFFF' },
});
