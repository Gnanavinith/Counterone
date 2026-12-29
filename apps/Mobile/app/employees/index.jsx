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

const STAFF = [
  { id: 'EMP-012', initials: 'RS', name: 'Rohan Sharma', role: 'Senior Sales Associate · Main Flagship', contact: '+91 98765 43210 · rohan.s@garmentsuite.com', sales: '₹2,45,800 (142 orders)', active: 'Today, 11:42 AM' },
  { id: 'EMP-014', initials: 'MJ', name: 'Meera Joshi', role: 'Store Manager · Main Flagship', contact: '+91 91234 56789 · meera.j@garmentsuite.com', sales: '₹1,89,200 (88 orders)', active: 'Today, 11:30 AM' },
  { id: 'EMP-015', initials: 'DK', name: 'David K.', role: 'POS Cashier · Main Flagship', contact: '+91 98422 01429 · david.k@garmentsuite.com', sales: '₹1,42,100 (114 orders)', active: 'Today, 10:15 AM' },
];

export default function MobileEmployeesScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');

  const filtered = STAFF.filter(
    (s) =>
      (s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.role.toLowerCase().includes(query.toLowerCase())) &&
      (roleFilter === 'All Roles' || s.role.includes(roleFilter))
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
            <Text style={typography.sectionTitle}>Employees</Text>
            <View style={styles.countPill}>
              <Text style={[styles.countText, tabularStyle]}>28</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85}>
          <Text style={styles.addBtnText}>+ Add</Text>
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
            <Text style={styles.kpiLabel}>Total Team</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>28 Staff</Text>
            <Text style={styles.mutedText}>24 FT · 4 PT</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Account Status</Text>
            <Text style={[styles.kpiVal, tabularStyle, { color: colors.success }]}>
              28 / 28 Active
            </Text>
            <Text style={styles.mutedText}>0 suspended</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Monthly Sales by Staff</Text>
            <Text style={[styles.kpiVal, tabularStyle]}>₹14,28,500</Text>
            <Text style={styles.mutedText}>842 total sales</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Top Performer</Text>
            <Text style={styles.kpiVal}>Rohan Sharma</Text>
            <Text style={[styles.mutedText, { color: colors.success }]}>₹2,45,800 · 142 orders</Text>
          </View>
        </View>

        {/* Search */}
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, role, email..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
        />

        {/* Role Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {['All Roles', 'Store Manager', 'POS Cashier', 'Sales Associate'].map((r) => {
            const active = roleFilter === r;
            return (
              <TouchableOpacity
                key={r}
                onPress={() => setRoleFilter(r)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{r}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Staff Cards */}
        {filtered.map((s) => (
          <View key={s.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{s.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.nameText}>
                    {s.name} · <Text style={styles.mutedText}>{s.id}</Text>
                  </Text>
                  <View style={styles.activePill}>
                    <Text style={styles.activeText}>Active</Text>
                  </View>
                </View>
                <View style={styles.rolePill}>
                  <Text style={styles.roleText}>{s.role}</Text>
                </View>
                <Text style={[styles.mutedText, { marginTop: 4 }]}>{s.contact}</Text>
                <View style={styles.salesRow}>
                  <Text style={[styles.salesText, tabularStyle]}>Sales: {s.sales}</Text>
                  <Text style={styles.mutedText}>{s.active}</Text>
                </View>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <TouchableOpacity>
                <Text style={styles.viewLink}>View Activity</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Role Permissions</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Edit</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.bottomBtn} activeOpacity={0.85}>
          <Text style={styles.bottomBtnText}>Add Employee</Text>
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
  addBtn: {
    height: 36,
    paddingHorizontal: 14,
    backgroundColor: colors.royalBlue,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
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
    borderRadius: 16,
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
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '700', color: colors.royalBlue },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nameText: { fontSize: 14, fontWeight: '600', color: colors.heading },
  activePill: { backgroundColor: colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  activeText: { fontSize: 10, fontWeight: '600', color: colors.success },
  rolePill: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  roleText: { fontSize: 11, fontWeight: '600', color: colors.royalBlue },
  salesRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  salesText: { fontSize: 12, fontWeight: '600', color: colors.heading },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewLink: { fontSize: 12, fontWeight: '600', color: colors.brightBlue },
  footerLink: { fontSize: 12, fontWeight: '500', color: colors.body },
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
