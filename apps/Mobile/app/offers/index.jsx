import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';

const INITIAL_OFFERS = [
  { id: '1', name: 'Festive Season Sale', code: 'FESTIVE25', type: '25% Percentage · Store-wide', min: 'Min. Purchase: ₹1,000 · 4,210 / 5,000 uses', dates: '15 Dec – 15 Jan 2027', status: 'Active', enabled: true },
  { id: '2', name: 'Buy 1 Get 1 Free · Polos', code: 'BOGO-POLO', type: 'Buy 1 Get 1 (BOGO) · Polo T-Shirts', min: 'Min. Purchase: 2 items · 1,850 uses', dates: '01 Dec – 31 Dec 2026', status: 'Active', enabled: true },
  { id: '3', name: 'End of Season Clearance', code: 'FLAT500', type: '₹500 Fixed · Store-wide', min: 'Min. Purchase: ₹2,500 · 820 uses', dates: '20 Dec – 10 Jan 2027', status: 'Active', enabled: true },
  { id: '4', name: 'Winter Jackets Early Bird', code: 'WINTER20', type: '₹200 Fixed · Winterwear', min: 'Min. Purchase: ₹1,200 · 0 / 1,000', dates: '05 Jan – 30 Jan 2027', status: 'Upcoming', enabled: false },
];

export default function MobileOffersScreen() {
  const router = useRouter();
  const [offers, setOffers] = useState(INITIAL_OFFERS);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('All');

  const toggleOffer = (id) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === id ? { ...o, enabled: !o.enabled } : o))
    );
  };

  const filtered = offers.filter(
    (o) =>
      (o.name.toLowerCase().includes(query.toLowerCase()) ||
        o.code.toLowerCase().includes(query.toLowerCase())) &&
      (tab === 'All' || o.status === tab)
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <View style={styles.titleRow}>
            <Text style={typography.sectionTitle}>Offers &amp; Discounts</Text>
            <View style={styles.countPill}>
              <Text style={[styles.countText, tabularStyle]}>54</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.createBtn} activeOpacity={0.85}>
          <Text style={styles.createBtnText}>+ Create</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship ▾</Text>
        <Text style={styles.syncText}>● Synced · Active</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Active Offers</Text>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.success }]}>12 Active</Text>
            <Text style={styles.mutedText}>6 store-wide · 4 coupon</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Upcoming Offers</Text>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.warning }]}>4 Scheduled</Text>
            <Text style={styles.mutedText}>Starts Jan 1</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Expired Offers</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>38 Expired</Text>
            <Text style={styles.mutedText}>14,280 total uses</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Redemptions (MTD)</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>2,840 Uses</Text>
            <Text style={[styles.mutedText, { color: colors.success }]}>₹1,84,200 discount</Text>
          </View>
        </View>

        {/* Status Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All', 'Active', 'Upcoming', 'Expired'].map((t) => {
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
          placeholder="Search offers, coupon codes..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Offer Cards */}
        {filtered.map((o) => (
          <View key={o.id} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.offerName}>{o.name}</Text>
              <View style={styles.codePill}>
                <Text style={[styles.codeText, tabularStyle]}>{o.code}</Text>
              </View>
              <Switch
                value={o.enabled}
                onValueChange={() => toggleOffer(o.id)}
                trackColor={{ false: colors.border, true: colors.royalBlue }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.rowBetween}>
              <View style={styles.typePill}>
                <Text style={styles.typeText}>{o.type}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  o.status === 'Active' ? styles.okBg : styles.warnBg,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: o.status === 'Active' ? colors.success : colors.warning },
                  ]}
                >
                  {o.status}
                </Text>
              </View>
            </View>

            <Text style={[styles.minText, tabularStyle]}>{o.min}</Text>

            <View style={styles.cardFooter}>
              <Text style={[styles.mutedText, tabularStyle]}>{o.dates}</Text>
              <View style={styles.footerActions}>
                <TouchableOpacity style={styles.smallBtn}>
                  <Text style={styles.smallBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.smallBtn}>
                  <Text style={styles.smallBtnText}>Analytics</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.bottomBtn} activeOpacity={0.85}>
          <Text style={styles.bottomBtnText}>Create New Offer</Text>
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
  createBtn: {
    height: 36,
    paddingHorizontal: 14,
    backgroundColor: colors.royalBlue,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnText: { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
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
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  kpiCard: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 12,
  },
  kpiLabel: { fontSize: 12, color: colors.body },
  kpiVal: { fontSize: 16, fontWeight: '700', color: colors.heading, marginTop: 4 },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  chipScroll: { flexDirection: 'row' },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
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
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  offerName: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.heading },
  codePill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  codeText: { fontSize: 11, fontWeight: '700', color: colors.royalBlue },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  typePill: { backgroundColor: colors.background, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  typeText: { fontSize: 11, fontWeight: '500', color: colors.body },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  okBg: { backgroundColor: colors.successLight },
  warnBg: { backgroundColor: colors.warningLight },
  statusText: { fontSize: 10, fontWeight: '600' },
  minText: { fontSize: 12, color: colors.body, marginTop: 8 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerActions: { flexDirection: 'row', gap: 8 },
  smallBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  smallBtnText: { fontSize: 11, fontWeight: '600', color: colors.heading },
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
  bottomBtn: {
    height: metrics.buttonHeight,
    backgroundColor: colors.royalBlue,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBtnText: { ...typography.button, color: '#FFFFFF' },
});
