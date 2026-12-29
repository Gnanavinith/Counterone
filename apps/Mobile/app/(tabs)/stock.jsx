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
  { id: '1', title: 'Classic Cotton Polo Shirt · Navy Blue', tag: 'POLO', meta: 'POLO-NV-02 · Garment Co.', qty: 162, value: '₹72,900.00', status: 'In Stock', sizes: [['XS', 6], ['S', 22], ['M', 58], ['L', 46], ['XL', 20], ['XXL', 8]] },
  { id: '2', title: 'Floral Summer Dress · Coral Red', tag: 'DRESS', meta: 'DR-CRL-03 · Bloom Boutique', qty: 7, value: '₹5,880.00', status: 'Low Stock', sizes: [['XS', 1], ['S', 2], ['M', 2], ['L', 1], ['XL', 1], ['XXL', 0]] },
  { id: '3', title: 'Leather Casual Loafers · Brown', tag: 'SHOES', meta: 'SHO-BRN-11 · Oak & Sole', qty: 0, value: '₹0.00', status: 'Out of Stock', sizes: [['40', 0], ['41', 0], ['42', 0], ['43', 0], ['44', 0], ['45', 0]] },
];

export default function MobileStockScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = ITEMS.filter(
    (item) =>
      (item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.meta.toLowerCase().includes(query.toLowerCase())) &&
      (filter === 'All' || item.status === filter)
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
            <Text style={typography.sectionTitle}>Inventory</Text>
            <Text style={styles.subText}>Main Flagship · ● Synced · Active</Text>
          </View>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconText}>↓</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconText}>◷</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Stock</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>42,580 pcs</Text>
            <Text style={[styles.kpiMeta, { color: colors.success }]}>+4.2% MTD</Text>
          </View>
          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiLabel}>Low Stock</Text>
              <View style={[styles.badge, styles.warnBg]}>
                <Text style={[styles.badgeText, { color: colors.warning }]}>Warning</Text>
              </View>
            </View>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.warning }]}>34 items</Text>
          </View>
          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiLabel}>Out of Stock</Text>
              <View style={[styles.badge, styles.dangerBg]}>
                <Text style={[styles.badgeText, { color: colors.danger }]}>Danger</Text>
              </View>
            </View>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.danger }]}>8 items</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Stock Valuation</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹61,24,500</Text>
            <Text style={styles.kpiMeta}>Cost basis</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.inwardBtn}>
            <Text style={styles.inwardText}>Inward (GRN)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secBtn}>
            <Text style={styles.secText}>Transfer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secBtn}>
            <Text style={styles.secText}>Adjust</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search product, SKU, barcode..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All', 'Low Stock', 'Out of Stock', 'In Stock'].map((f) => {
            const active = filter === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Variant Cards */}
        {filtered.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.thumb}>
                <Text style={styles.thumbText}>{item.tag}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text style={styles.itemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <View
                    style={[
                      styles.badge,
                      item.status === 'In Stock'
                        ? styles.okBg
                        : item.status === 'Low Stock'
                          ? styles.warnBg
                          : styles.dangerBg,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        {
                          color:
                            item.status === 'In Stock'
                              ? colors.success
                              : item.status === 'Low Stock'
                                ? colors.warning
                                : colors.danger,
                        },
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.metaText}>{item.meta}</Text>
                <Text style={[styles.valText, tabularStyle]}>
                  {item.qty} pcs · {item.value} total value
                </Text>
              </View>
            </View>

            <View style={styles.sizeStrip}>
              {item.sizes.map(([s, q]) => (
                <View key={s} style={styles.sizeCell}>
                  <Text style={styles.sizeLabel}>{s}</Text>
                  <Text style={[styles.sizeQty, tabularStyle]}>{q}</Text>
                </View>
              ))}
            </View>

            <View style={styles.cardFooter}>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Adjust</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Transfer</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={[styles.footerLink, { color: colors.royalBlue }]}>+ Inward</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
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
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backArrow: { fontSize: 20, color: colors.heading },
  subText: { fontSize: 11, color: colors.success, marginTop: 2 },
  headerIcons: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 15, color: colors.heading },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 32 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  kpiCard: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 12,
  },
  kpiTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiLabel: { fontSize: 12, color: colors.body },
  kpiVal: { fontSize: 18, fontWeight: '700', color: colors.heading, marginTop: 4 },
  kpiMeta: { fontSize: 11, color: colors.muted, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 8 },
  inwardBtn: {
    flex: 1.3,
    height: 42,
    borderRadius: 8,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inwardText: { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
  secBtn: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secText: { fontSize: 12, fontWeight: '600', color: colors.heading },
  searchInput: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.heading,
  },
  chipScroll: { flexDirection: 'row' },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  chipText: { fontSize: 12, fontWeight: '500', color: colors.body },
  chipTextActive: { color: '#FFFFFF' },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 12,
  },
  cardTop: { flexDirection: 'row', gap: 10 },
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
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  itemTitle: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.heading },
  metaText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  valText: { fontSize: 12, fontWeight: '600', color: colors.heading, marginTop: 3 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  okBg: { backgroundColor: colors.successLight },
  warnBg: { backgroundColor: colors.warningLight },
  dangerBg: { backgroundColor: colors.dangerLight },
  badgeText: { fontSize: 10, fontWeight: '600' },
  sizeStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sizeCell: { alignItems: 'center' },
  sizeLabel: { fontSize: 10, color: colors.muted },
  sizeQty: { fontSize: 12, fontWeight: '600', color: colors.heading, marginTop: 2 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerLink: { fontSize: 12, fontWeight: '600', color: colors.body },
});
