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
import VariantSheet from '../../src/features/billing/VariantSheet.jsx';

const CATEGORIES = ['All (142)', "Men's (54)", "Women's (48)", "Kids' (22)", 'Footwear (12)'];

const PRODUCTS = [
  { id: 'p1', name: 'Classic Cotton Polo', sku: 'POLO-NV-02', price: 899, stock: 42, tag: 'POLO' },
  { id: 'p2', name: 'Slim Fit Denim', sku: 'DEN-IND-09', price: 1499, stock: 18, tag: 'DENIM' },
  { id: 'p3', name: 'Linen Casual Shirt', sku: 'LIN-OLV-14', price: 1299, stock: 24, tag: 'SHIRT' },
  { id: 'p4', name: 'Floral Summer Dress', sku: 'DR-CRL-03', price: 1799, stock: 7, tag: 'DRESS' },
];

export default function MobileBillingScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([
    { key: 'p1-M', name: 'Classic Cotton Polo', price: 899, qty: 2 },
  ]);

  const filtered = PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.sku.toLowerCase().includes(query.toLowerCase())
  );

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const grandTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleAddToCart = ({ product, size, qty }) => {
    const key = `${product.id}-${size}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { key, name: product.name, price: product.price, qty }];
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>GS</Text>
          </View>
          <View>
            <Text style={styles.brandTitle}>GARMENT SUITE</Text>
            <Text style={styles.branchText}>Main Flagship ▾</Text>
          </View>
        </View>
        <View style={styles.headerIcons}>
          <Text style={styles.icon}>🔍</Text>
          <Text style={styles.icon}>🔔</Text>
          <Text style={styles.icon}>👤</Text>
        </View>
      </View>

      {/* Sync Strip */}
      <View style={styles.syncStrip}>
        <Text style={styles.syncText}>✓  Synced · Terminal Active · Counter 01</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Title & Customer */}
        <View style={styles.titleRow}>
          <Text style={typography.pageTitle}>Point of Sale</Text>
          <View style={styles.customerPill}>
            <Text style={styles.customerText}>👤 Priya Sharma</Text>
          </View>
        </View>

        {/* Search + Scan */}
        <View style={styles.searchRow}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search name, SKU or barcode..."
            placeholderTextColor={colors.muted}
            style={styles.searchInput}
          />
          <TouchableOpacity
            style={styles.scanBtn}
            onPress={() => router.push('/billing/scan')}
            activeOpacity={0.85}
          >
            <Text style={styles.scanBtnText}>Scan</Text>
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setActiveCategory(cat)}
                style={[styles.catPill, active && styles.catPillActive]}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* 2-Column Product Grid */}
        <View style={styles.grid}>
          {filtered.map((item) => {
            const low = item.stock <= 10;
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.productCard}
                onPress={() => setSelectedProduct(item)}
                activeOpacity={0.85}
              >
                <View style={styles.productThumb}>
                  <Text style={styles.productThumbText}>{item.tag}</Text>
                </View>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.productSku}>SKU: {item.sku}</Text>
                <View style={styles.productFooter}>
                  <Text style={[styles.productPrice, tabularStyle]}>₹{item.price.toFixed(2)}</Text>
                  <View style={[styles.stockBadge, low ? styles.warnBg : styles.okBg]}>
                    <Text
                      style={[
                        styles.stockText,
                        { color: low ? colors.warning : colors.success },
                      ]}
                    >
                      {item.stock} left
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Sticky Bottom Checkout Bar */}
      <View style={styles.checkoutBar}>
        <View>
          <Text style={styles.cartMeta}>{totalItems} items · Priya Sharma</Text>
          <Text style={[styles.cartTotal, tabularStyle]}>
            Total: GST incl. ₹{grandTotal.toFixed(2)}
          </Text>
        </View>
        <View style={styles.checkoutActions}>
          <TouchableOpacity style={styles.holdBtn}>
            <Text style={styles.holdBtnText}>Hold</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={() => router.push('/billing/payment')}
            activeOpacity={0.85}
          >
            <Text style={styles.checkoutBtnText}>Checkout →</Text>
          </TouchableOpacity>
        </View>
      </View>

      <VariantSheet
        visible={Boolean(selectedProduct)}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />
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
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primaryNavy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  brandTitle: { fontSize: 13, fontWeight: '700', color: colors.primaryNavy },
  branchText: { fontSize: 11, fontWeight: '600', color: colors.royalBlue },
  headerIcons: { flexDirection: 'row', gap: 12 },
  icon: { fontSize: 17 },
  syncStrip: {
    backgroundColor: colors.successLight,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  syncText: { fontSize: 12, fontWeight: '600', color: colors.success },
  scrollContent: { padding: 16, paddingBottom: 100 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  customerPill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.screenWhite,
  },
  customerText: { fontSize: 12, fontWeight: '500', color: colors.heading },
  searchRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  searchInput: {
    flex: 1,
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.heading,
  },
  scanBtn: {
    height: metrics.inputHeight,
    paddingHorizontal: 16,
    backgroundColor: colors.royalBlue,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanBtnText: { ...typography.button, color: '#FFFFFF' },
  catScroll: { marginTop: 12, marginBottom: 14 },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
    backgroundColor: colors.screenWhite,
  },
  catPillActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  catText: { fontSize: 12, fontWeight: '500', color: colors.body },
  catTextActive: { color: '#FFFFFF' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  productCard: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 10,
  },
  productThumb: {
    height: 84,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  productThumbText: { fontSize: 12, fontWeight: '700', color: colors.primaryNavy },
  productName: { fontSize: 13, fontWeight: '600', color: colors.heading },
  productSku: { fontSize: 11, color: colors.muted, marginTop: 2 },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  productPrice: { fontSize: 14, fontWeight: '700', color: colors.heading },
  stockBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  okBg: { backgroundColor: colors.successLight },
  warnBg: { backgroundColor: colors.warningLight },
  stockText: { fontSize: 10, fontWeight: '600' },
  checkoutBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.screenWhite,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartMeta: { fontSize: 11, color: colors.muted },
  cartTotal: { fontSize: 14, fontWeight: '700', color: colors.heading, marginTop: 2 },
  checkoutActions: { flexDirection: 'row', gap: 8 },
  holdBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  holdBtnText: { fontSize: 13, fontWeight: '600', color: colors.heading },
  checkoutBtn: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutBtnText: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
});
