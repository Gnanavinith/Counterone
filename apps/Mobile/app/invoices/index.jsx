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

const FILTERS = ['All', 'Paid', 'Partially Paid', 'Unpaid'];

const INVOICES = [
  { id: '#INV-2026-8942', date: '28 Dec 2026, 15:42', customer: 'Priya Sharma · +91 98765 43210', items: '4 items (Polo, Denim, Shirt, Sweatshirt)', total: 2280.0, payStatus: 'Paid', invStatus: 'Completed' },
  { id: '#INV-2026-8941', date: '28 Dec 2026, 15:10', customer: 'David Miller · +91 98422 11223', items: '2 items (Shirt, Jacket)', total: 1485.0, payStatus: 'Paid', invStatus: 'Completed' },
  { id: '#INV-2026-8940', date: '28 Dec 2026, 14:35', customer: 'Anjali Rao · +91 91234 56789', items: '5 items (Dress, Heels, Scarf...)', total: 3200.0, payStatus: 'Partially Paid', invStatus: 'Completed' },
  { id: '#INV-2026-8939', date: '28 Dec 2026, 13:48', customer: 'Kabir Patel · +91 98123 45678', items: '1 item (Sneakers)', total: 850.0, payStatus: 'Paid', invStatus: 'Completed' },
  { id: '#INV-2026-8937', date: '27 Dec 2026, 18:15', customer: 'Sarah Jenkins · +91 99887 76655', items: '6 items (Coat, Boots, Bag...)', total: 4850.0, payStatus: 'Unpaid', invStatus: 'Pending' },
];

export default function MobileInvoicesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = INVOICES.filter((inv) => {
    const matchesQuery =
      inv.id.toLowerCase().includes(query.toLowerCase()) ||
      inv.customer.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = activeFilter === 'All' || inv.payStatus === activeFilter;
    return matchesQuery && matchesFilter;
  });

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
              <Text style={typography.sectionTitle}>Invoices</Text>
              <View style={styles.countPill}>
                <Text style={[styles.countText, tabularStyle]}>1,248</Text>
              </View>
            </View>
            <Text style={styles.subText}>Main Flagship · ● Synced</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.newBtn}
          onPress={() => router.push('/(tabs)/billing')}
          activeOpacity={0.85}
        >
          <Text style={styles.newBtnText}>+ New Invoice</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search invoice #, customer name..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <View style={styles.dateChip}>
          <Text style={styles.dateChipText}>Last 30 Days ▾</Text>
        </View>
        {FILTERS.map((f) => {
          const active = activeFilter === f;
          return (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter(f)}
              style={[styles.filterPill, active && styles.filterPillActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Invoice Cards */}
      <ScrollView contentContainerStyle={styles.listContent}>
        {filtered.map((inv) => (
          <View key={inv.id} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={[styles.invId, tabularStyle]}>{inv.id}</Text>
              <Text style={[styles.invTotal, tabularStyle]}>₹{inv.total.toFixed(2)}</Text>
            </View>
            <Text style={styles.invDate}>{inv.date}</Text>
            <Text style={styles.invCustomer}>{inv.customer}</Text>
            <Text style={styles.invItems}>{inv.items}</Text>

            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.badge,
                  inv.payStatus === 'Paid'
                    ? styles.okBg
                    : inv.payStatus === 'Partially Paid'
                      ? styles.warnBg
                      : styles.dangerBg,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color:
                        inv.payStatus === 'Paid'
                          ? colors.success
                          : inv.payStatus === 'Partially Paid'
                            ? colors.warning
                            : colors.danger,
                    },
                  ]}
                >
                  {inv.payStatus}
                </Text>
              </View>
              <View style={[styles.badge, styles.infoBg]}>
                <Text style={[styles.badgeText, { color: colors.royalBlue }]}>{inv.invStatus}</Text>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <TouchableOpacity
                onPress={() => router.push(`/invoices/${inv.id.replace('#', '')}`)}
              >
                <Text style={styles.viewLink}>View Invoice</Text>
              </TouchableOpacity>
              <View style={styles.iconActions}>
                <Text style={styles.actionText}>Print</Text>
                <Text style={styles.actionText}>PDF</Text>
                <Text style={styles.actionText}>Share</Text>
              </View>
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
  newBtn: {
    height: 38,
    paddingHorizontal: 12,
    backgroundColor: colors.royalBlue,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newBtnText: { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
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
  dateChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  dateChipText: { fontSize: 12, fontWeight: '500', color: colors.heading },
  filterPill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  filterPillActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  filterText: { fontSize: 12, fontWeight: '500', color: colors.body },
  filterTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, gap: 12, paddingBottom: 32 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  invId: { fontSize: 14, fontWeight: '700', color: colors.heading },
  invTotal: { fontSize: 15, fontWeight: '700', color: colors.heading },
  invDate: { fontSize: 11, color: colors.muted, marginTop: 2 },
  invCustomer: { fontSize: 13, fontWeight: '500', color: colors.heading, marginTop: 6 },
  invItems: { fontSize: 12, color: colors.muted, marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  okBg: { backgroundColor: colors.successLight },
  warnBg: { backgroundColor: colors.warningLight },
  dangerBg: { backgroundColor: colors.dangerLight },
  infoBg: { backgroundColor: colors.primaryLight },
  badgeText: { fontSize: 11, fontWeight: '600' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewLink: { fontSize: 12, fontWeight: '600', color: colors.brightBlue },
  iconActions: { flexDirection: 'row', gap: 14 },
  actionText: { fontSize: 12, fontWeight: '500', color: colors.body },
});
