import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics } from '../../src/theme/tokens.js';

const GROUPS = [
  {
    title: 'GENERAL SETTINGS',
    items: [
      { label: 'Business Profile', sub: 'Legal name, contact, address, logo' },
      { label: 'Branch Configuration', sub: '5 branches, managers & addresses', badge: '5 Active' },
      { label: 'GST & Tax Configuration', sub: 'CGST, SGST, IGST, HSN rules', badge: '12% / 18%' },
      { label: 'Payment Methods', sub: 'Cash, UPI, Cards, Credit' },
    ],
  },
  {
    title: 'BILLING & HARDWARE',
    items: [
      { label: 'Invoice Settings', sub: 'Prefixes, series, terms, auto-numbering' },
      { label: 'Invoice Templates', sub: 'Thermal 80mm, A4 format, branding' },
      { label: 'Barcode Settings', sub: 'Code 128, label sizes (50×25mm)' },
      { label: 'Printer Configuration', sub: 'Bluetooth, Wi-Fi thermal printer', badge: 'Connected', to: '/settings/printer' },
    ],
  },
  {
    title: 'ROLES & SECURITY',
    items: [
      { label: 'Employee Permissions', sub: 'Role matrix, cashiers, admin access' },
      { label: 'Account Security', sub: 'Password, 2FA authentication, sessions', badge: '2FA Active' },
      { label: 'Notification Settings', sub: 'Low stock, sales, payment alerts' },
    ],
  },
  {
    title: 'DATA & BILLING',
    items: [
      { label: 'Backup and Restore', sub: 'Cloud backup: Today 04:00 AM' },
      { label: 'Subscription Settings', sub: 'Enterprise Plan · Renews Dec 15' },
    ],
  },
];

export default function MobileSettingsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={[typography.sectionTitle, { flex: 1 }]}>Settings Centre</Text>
        <TouchableOpacity>
          <Text style={styles.saveLink}>✓ Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship ▾</Text>
        <Text style={styles.syncText}>● Synced · Active</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Business Card */}
        <View style={styles.bizCard}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>GS</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={typography.cardTitle}>Garment Suite Retail Pvt. Ltd.</Text>
            <Text style={styles.mutedText}>Trade Name: Garment Suite · GSTIN Verified ✓</Text>
            <View style={styles.planPill}>
              <Text style={styles.planText}>Enterprise V2 · 5 Branches Connected</Text>
            </View>
          </View>
        </View>

        {/* Grouped Sections */}
        {GROUPS.map((group) => (
          <View key={group.title} style={styles.groupCard}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            {group.items.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.row}
                onPress={() => item.to && router.push(item.to)}
                activeOpacity={0.75}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowLabel}>{item.label}</Text>
                  <Text style={styles.rowSub}>{item.sub}</Text>
                </View>
                {item.badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {/* Cloud Backup Strip */}
        <View style={styles.backupStrip}>
          <Text style={styles.backupText}>
            Cloud Backup: Automated (04:00 AM) · 100% Synced
          </Text>
          <TouchableOpacity style={styles.backupBtn}>
            <Text style={styles.backupBtnText}>Backup Now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} activeOpacity={0.85}>
          <Text style={styles.saveBtnText}>Save System Settings</Text>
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
    paddingBottom: 10,
  },
  backArrow: { fontSize: 20, color: colors.heading },
  saveLink: { fontSize: 13, fontWeight: '600', color: colors.royalBlue },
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
  bizCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontSize: 16, fontWeight: '700', color: colors.royalBlue },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  planPill: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  planText: { fontSize: 11, fontWeight: '600', color: colors.royalBlue },
  groupCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 12,
  },
  groupTitle: { fontSize: 11, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  rowLabel: { fontSize: 13, fontWeight: '600', color: colors.heading },
  rowSub: { fontSize: 11, color: colors.muted, marginTop: 1 },
  badge: {
    backgroundColor: colors.successLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: { fontSize: 10, fontWeight: '600', color: colors.success },
  chevron: { fontSize: 18, color: colors.muted },
  backupStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
  },
  backupText: { flex: 1, fontSize: 11, color: colors.body, marginRight: 8 },
  backupBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.screenWhite,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  backupBtnText: { fontSize: 11, fontWeight: '600', color: colors.royalBlue },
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
