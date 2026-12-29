import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';

const ITEMS = [
  { name: 'Classic Cotton Polo Shirt', sku: 'POLO-NV-02', variant: 'Size: M · Navy Blue', meta: 'Qty: 2 × ₹899 · GST 12%', total: '₹1,798.00' },
  { name: 'Slim Fit Denim Jeans', sku: 'DEN-IND-09', variant: 'Size: 32 · Indigo Blue', meta: 'Qty: 1 × ₹1,499 · Disc: ₹75 · GST 12%', total: '₹1,424.00' },
  { name: 'Linen Casual Shirt', sku: 'LIN-OLV-14', variant: 'Size: L · Olive Green', meta: 'Qty: 1 × ₹1,299 · GST 12%', total: '₹1,299.00' },
];

const HISTORY = [
  { time: '28 Dec 2026, 15:42 · Invoice Created', dot: colors.royalBlue },
  { time: '28 Dec 2026, 15:44 · Payment Received (₹5,000.00 Cash)', dot: colors.success },
  { time: '28 Dec 2026, 15:45 · Receipt Printed & WhatsApp Shared', dot: colors.royalBlue },
];

export default function MobileInvoiceDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const invoiceNo = id ? `#${id}` : '#INV-2026-8942';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={typography.sectionTitle}>Invoice Details</Text>
          <Text style={[styles.invNo, tabularStyle]}>{invoiceNo}</Text>
        </View>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, styles.okBg]}>
            <Text style={[styles.badgeText, { color: colors.success }]}>Paid</Text>
          </View>
          <View style={[styles.badge, styles.infoBg]}>
            <Text style={[styles.badgeText, { color: colors.royalBlue }]}>Completed</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Quick Action Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          <TouchableOpacity style={styles.chip}>
            <Text style={styles.chipText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip}>
            <Text style={styles.chipText}>Print Receipt</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip}>
            <Text style={styles.chipText}>PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.chip, styles.dangerChip]}
            onPress={() => router.push('/returns/new')}
          >
            <Text style={[styles.chipText, { color: colors.danger }]}>Return/Exchange</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Business & Customer */}
        <View style={styles.card}>
          <Text style={styles.navyLabel}>GARMENT SUITE · MAIN FLAGSHIP</Text>
          <Text style={styles.bodyText}>452 Fashion Boulevard, Ukkadam, Coimbatore</Text>
          <Text style={styles.mutedText}>GSTIN: 33AAAAA1111A1Z0</Text>

          <View style={styles.divider} />

          <Text style={styles.customerName}>Customer: Priya Sharma</Text>
          <Text style={styles.bodyText}>+91 98765 43210 · priya.sharma@example.com</Text>
          <Text style={styles.mutedText}>Cashier: Rohan Sharma · Terminal 01</Text>
        </View>

        {/* Items Ordered */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>ITEMS ORDERED (3 items · 4 units)</Text>
          {ITEMS.map((item) => (
            <View key={item.sku} style={styles.itemRow}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.mutedText}>{item.variant}</Text>
                <Text style={[styles.mutedText, tabularStyle]}>{item.meta}</Text>
              </View>
              <Text style={[styles.itemTotal, tabularStyle]}>{item.total}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.card}>
          <View style={styles.totalRow}>
            <Text style={styles.bodyText}>Subtotal</Text>
            <Text style={[styles.totalVal, tabularStyle]}>₹4,596.00</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.bodyText}>Total Discount</Text>
            <Text style={[styles.totalVal, tabularStyle, { color: colors.success }]}>−₹75.00</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.bodyText}>CGST (6%)</Text>
            <Text style={[styles.totalVal, tabularStyle]}>₹271.26</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.bodyText}>SGST (6%)</Text>
            <Text style={[styles.totalVal, tabularStyle]}>₹271.26</Text>
          </View>
          <View style={styles.grandBox}>
            <Text style={styles.grandLabel}>GRAND TOTAL</Text>
            <Text style={[styles.grandVal, tabularStyle]}>₹4,521.00</Text>
          </View>
        </View>

        {/* Payment Details */}
        <View style={styles.card}>
          <View style={styles.payHeader}>
            <Text style={typography.cardTitle}>Payment Method: Cash</Text>
            <View style={[styles.badge, styles.okBg]}>
              <Text style={[styles.badgeText, { color: colors.success }]}>Paid in Full</Text>
            </View>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.bodyText}>Amount Received</Text>
            <Text style={[styles.totalVal, tabularStyle]}>₹5,000.00</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.bodyText}>Change Returned</Text>
            <Text style={[styles.totalVal, tabularStyle, { color: colors.success }]}>₹479.00</Text>
          </View>
          <Text style={[styles.mutedText, { marginTop: 6 }]}>Ref: #TXN-9028471</Text>
        </View>

        {/* Transaction History */}
        <View style={styles.card}>
          <Text style={[typography.cardTitle, { marginBottom: 10 }]}>Transaction History</Text>
          {HISTORY.map((h) => (
            <View key={h.time} style={styles.timelineRow}>
              <View style={[styles.dot, { backgroundColor: h.dot }]} />
              <Text style={styles.bodyText}>{h.time}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.returnBtn}
          onPress={() => router.push('/returns/new')}
        >
          <Text style={styles.returnText}>Return / Exchange</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.printBtn} activeOpacity={0.85}>
          <Text style={styles.printText}>Print &amp; Share</Text>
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backArrow: { fontSize: 20, color: colors.heading },
  invNo: { fontSize: 12, color: colors.muted },
  badgeRow: { flexDirection: 'row', gap: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  okBg: { backgroundColor: colors.successLight },
  infoBg: { backgroundColor: colors.primaryLight },
  badgeText: { fontSize: 11, fontWeight: '600' },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 96 },
  chipRow: { flexDirection: 'row', marginBottom: 2 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 8,
    backgroundColor: colors.screenWhite,
  },
  dangerChip: { borderColor: '#FCA5A5', backgroundColor: colors.dangerLight },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.heading },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  navyLabel: { fontSize: 12, fontWeight: '700', color: colors.primaryNavy, marginBottom: 4 },
  bodyText: { fontSize: 13, color: colors.body },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 10 },
  customerName: { fontSize: 14, fontWeight: '600', color: colors.heading, marginBottom: 2 },
  sectionLabel: { fontSize: 11, fontWeight: '600', color: colors.muted, marginBottom: 8 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemName: { fontSize: 13, fontWeight: '600', color: colors.heading },
  itemTotal: { fontSize: 13, fontWeight: '700', color: colors.heading },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  totalVal: { fontSize: 13, fontWeight: '600', color: colors.heading },
  grandBox: {
    marginTop: 6,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grandLabel: { fontSize: 13, fontWeight: '700', color: colors.primaryNavy },
  grandVal: { fontSize: 18, fontWeight: '700', color: colors.primaryNavy },
  payHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.screenWhite,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  returnBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  returnText: { fontSize: 13, fontWeight: '600', color: colors.danger },
  printBtn: {
    flex: 1.2,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  printText: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
});
