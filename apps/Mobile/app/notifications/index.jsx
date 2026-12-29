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

const INITIAL_NOTIFS = [
  { id: '1', title: 'Low-Stock Alert: Floral Summer Dress', desc: 'Size M and L have only 2 pcs left at Main Flagship.', time: '2 mins ago', tag: 'Low Stock', action: 'Restock Now', unread: true },
  { id: '2', title: 'New Sale Completed: #INV-2026-8942', desc: 'Priya Sharma purchased 4 items for ₹2,280.00.', time: '12 mins ago', tag: 'New Sales', action: 'View Invoice', unread: true },
  { id: '3', title: 'Payment Received: ₹15,500.00', desc: 'UPI payment received from RS Puram corporate order.', time: '28 mins ago', tag: 'Payment', action: 'View Details', unread: true },
  { id: '4', title: 'Pending Payment Overdue: Zenith Footwear', desc: 'Invoice #PINV-2026-0418 (₹1,97,400.00) is 5 days past due.', time: '1 hour ago', tag: 'Overdue', action: 'Send Reminder', unread: true },
  { id: '5', title: 'Purchase Order Received: #PO-2026-0894', desc: 'Apex Garments Ltd. delivered 450 pcs to Warehouse A.', time: '3 hours ago', tag: 'Purchase', action: 'View GRN', unread: false },
];

export default function MobileNotificationsScreen() {
  const router = useRouter();
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');

  const markAllRead = () => setNotifs((prev) => prev.map((n) => ({ ...n, unread: false })));
  const markOneRead = (id) =>
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));

  const filtered = notifs.filter((n) => {
    const matchesQuery =
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.desc.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;
    if (tab === 'Unread') return n.unread;
    if (tab === 'Low Stock') return n.tag === 'Low Stock';
    return true;
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <View style={styles.titleRow}>
            <Text style={typography.sectionTitle}>Notifications</Text>
            <View style={styles.countPill}>
              <Text style={[styles.countText, tabularStyle]}>
                {notifs.filter((n) => n.unread).length}
              </Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.markBtn} onPress={markAllRead}>
          <Text style={styles.markBtnText}>✓ Mark All Read</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship ▾</Text>
        <Text style={styles.syncText}>● Synced · Active</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All', 'Unread', 'Low Stock', 'Sales', 'Payments', 'Purchases', 'Returns'].map((t) => {
            const active = tab === t;
            return (
              <TouchableOpacity
                key={t}
                onPress={() => setTab(t)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search notifications..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Cards */}
        {filtered.map((n) => (
          <View key={n.id} style={[styles.card, n.unread && styles.unreadCard]}>
            <View style={styles.cardTop}>
              <Text style={styles.titleText}>{n.title}</Text>
              <View style={styles.tagPill}>
                <Text style={styles.tagText}>{n.tag}</Text>
              </View>
            </View>
            <Text style={styles.descText}>{n.desc}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.mutedText}>{n.time}</Text>
              <View style={styles.footerActions}>
                <TouchableOpacity>
                  <Text style={styles.actionLink}>{n.action}</Text>
                </TouchableOpacity>
                {n.unread && (
                  <TouchableOpacity onPress={() => markOneRead(n.id)}>
                    <Text style={styles.readLink}>✓ Mark Read</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Preferences Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.prefBtn}
          onPress={() => router.push('/settings')}
          activeOpacity={0.85}
        >
          <Text style={styles.prefText}>Notification Preferences</Text>
        </TouchableOpacity>
      </View>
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
  markBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  markBtnText: { fontSize: 11, fontWeight: '600', color: colors.heading },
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
  chipScroll: { flexDirection: 'row' },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  chipText: { fontSize: 12, fontWeight: '500', color: colors.body },
  chipTextActive: { color: '#FFFFFF' },
  searchInput: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.heading,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  unreadCard: {
    backgroundColor: '#F8FAFF',
    borderColor: '#BFDBFE',
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  titleText: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.heading },
  tagPill: { backgroundColor: colors.primaryLight, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  tagText: { fontSize: 10, fontWeight: '600', color: colors.royalBlue },
  descText: { fontSize: 12, color: colors.body, marginTop: 4 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  mutedText: { fontSize: 11, color: colors.muted },
  footerActions: { flexDirection: 'row', gap: 12 },
  actionLink: { fontSize: 12, fontWeight: '600', color: colors.brightBlue },
  readLink: { fontSize: 12, color: colors.muted },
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
  prefBtn: {
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.screenWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefText: { ...typography.button, color: colors.heading },
});
