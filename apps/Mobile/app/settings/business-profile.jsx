import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics, tabularStyle } from '../../src/theme/tokens.js';

export default function MobileBusinessProfileScreen() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState('Garment Suite Retail Pvt. Ltd.');
  const [ownerName, setOwnerName] = useState('Aravind V');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [email, setEmail] = useState('contact@garmentsuite.com');
  const [gstin, setGstin] = useState('33AABCA1234F1Z5');
  const [pan, setPan] = useState('AABCA1234F');
  const [address, setAddress] = useState('128 Maple Heights, Ukkadam, Coimbatore');
  const [pinCode, setPinCode] = useState('641001');

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={[typography.sectionTitle, { flex: 1 }]}>Business Profile</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.saveLink}>✓ Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.subStrip}>
        <Text style={styles.subText}>Main Flagship ▾</Text>
        <Text style={styles.syncText}>● Synced · Active</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Business Logo */}
        <View style={styles.logoCard}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>GS</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={typography.cardTitle}>Business Logo</Text>
            <Text style={styles.mutedText}>PNG or JPG, max 2MB</Text>
            <View style={styles.logoActions}>
              <TouchableOpacity style={styles.uploadBtn}>
                <Text style={styles.uploadText}>+ Upload Logo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.removeBtn}>
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Official Details */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>OFFICIAL DETAILS</Text>
          <Text style={styles.label}>Business Name *</Text>
          <TextInput value={businessName} onChangeText={setBusinessName} style={styles.input} />

          <Text style={[styles.label, { marginTop: 12 }]}>Owner Name *</Text>
          <TextInput value={ownerName} onChangeText={setOwnerName} style={styles.input} />

          <Text style={[styles.label, { marginTop: 12 }]}>Mobile Number *</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={[styles.input, tabularStyle]}
          />

          <Text style={[styles.label, { marginTop: 12 }]}>Email Address *</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        {/* Tax & Registration */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>TAX &amp; REGISTRATION</Text>
          <Text style={styles.label}>GSTIN *</Text>
          <TextInput value={gstin} onChangeText={setGstin} style={[styles.input, tabularStyle]} />

          <Text style={[styles.label, { marginTop: 12 }]}>PAN *</Text>
          <TextInput value={pan} onChangeText={setPan} style={[styles.input, tabularStyle]} />
        </View>

        {/* Address & Location */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>ADDRESS &amp; LOCATION</Text>
          <Text style={styles.label}>Registered Address *</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            multiline
            style={[styles.input, { height: 68, textAlignVertical: 'top', paddingTop: 10 }]}
          />

          <View style={styles.grid2}>
            <View style={styles.half}>
              <Text style={styles.label}>State *</Text>
              <View style={styles.selectBox}>
                <Text style={styles.selectText}>Tamil Nadu</Text>
                <Text style={styles.chevron}>▾</Text>
              </View>
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>PIN Code *</Text>
              <TextInput
                value={pinCode}
                onChangeText={setPinCode}
                keyboardType="number-pad"
                style={[styles.input, tabularStyle]}
              />
            </View>
          </View>
        </View>

        {/* Verified Banner */}
        <View style={styles.verifiedBanner}>
          <Text style={styles.verifiedTitle}>✓  Business Identity Verified · KYC Active</Text>
          <Text style={styles.verifiedSub}>Verified with tax &amp; corporate databases</Text>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.discardBtn} onPress={() => router.back()}>
          <Text style={styles.discardText}>Discard</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Text style={styles.saveText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  logoCard: {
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
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontSize: 18, fontWeight: '700', color: colors.royalBlue },
  mutedText: { fontSize: 11, color: colors.muted, marginTop: 2 },
  logoActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  uploadBtn: {
    backgroundColor: colors.royalBlue,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  uploadText: { fontSize: 11, fontWeight: '600', color: '#FFFFFF' },
  removeBtn: {
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  removeText: { fontSize: 11, fontWeight: '600', color: colors.danger },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.cardRadius,
    padding: 14,
  },
  sectionLabel: { fontSize: 11, fontWeight: '600', color: colors.muted, marginBottom: 10 },
  label: { ...typography.label, marginBottom: 6 },
  input: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.heading,
  },
  grid2: { flexDirection: 'row', gap: 10, marginTop: 12 },
  half: { flex: 1 },
  selectBox: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: { fontSize: 14, color: colors.heading },
  chevron: { fontSize: 13, color: colors.muted },
  verifiedBanner: {
    backgroundColor: colors.successLight,
    borderRadius: metrics.cardRadius,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    padding: 12,
  },
  verifiedTitle: { fontSize: 13, fontWeight: '600', color: colors.success },
  verifiedSub: { fontSize: 11, color: colors.body, marginTop: 2 },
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
  discardBtn: {
    flex: 1,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discardText: { ...typography.button, color: colors.heading },
  saveBtn: {
    flex: 1.3,
    height: metrics.buttonHeight,
    borderRadius: metrics.controlRadius,
    backgroundColor: colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { ...typography.button, color: '#FFFFFF' },
});
