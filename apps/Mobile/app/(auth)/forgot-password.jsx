import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, metrics } from '../../src/theme/tokens.js';

export default function MobileForgotPasswordScreen() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    if (!identifier.trim()) return;
    setSent(true);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoBadgeText}>GS</Text>
          </View>
          <Text style={styles.brandTitle}>GARMENT SUITE</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Text style={styles.iconText}>🔒</Text>
        </View>

        <Text style={[typography.pageTitle, styles.heading]}>Forgot password?</Text>
        <Text style={[typography.body, styles.subheading]}>
          Enter your email or mobile number to reset your password
        </Text>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Email or Mobile Number</Text>
          <TextInput
            value={identifier}
            onChangeText={setIdentifier}
            placeholder="name@store.com or +91 98765 43210"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <TouchableOpacity style={styles.primaryBtn} onPress={handleSend} activeOpacity={0.85}>
          <Text style={styles.primaryBtnText}>Send Reset Link</Text>
        </TouchableOpacity>

        {sent && (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>
              ✓ Verification link sent! Please check your email or SMS.
            </Text>
          </View>
        )}

        <TouchableOpacity
          onPress={() => router.replace('/(auth)/login')}
          style={styles.backLinkBtn}
        >
          <Text style={styles.backLinkText}>← Back to sign in</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenWhite, paddingHorizontal: 24, paddingTop: 48 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 36,
  },
  backArrow: { fontSize: 20, color: colors.heading },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoBadge: {
    width: 30,
    height: 30,
    borderRadius: 7,
    backgroundColor: colors.primaryNavy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeText: { color: '#FFFFFF', fontWeight: '700', fontSize: 11 },
  brandTitle: { fontSize: 14, fontWeight: '700', color: colors.primaryNavy },
  content: { flex: 1 },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  iconText: { fontSize: 24 },
  heading: { textAlign: 'center' },
  subheading: { textAlign: 'center', marginTop: 8, marginBottom: 28 },
  fieldGroup: { marginBottom: 16 },
  label: { ...typography.label, marginBottom: 6 },
  input: {
    height: metrics.inputHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.heading,
    backgroundColor: colors.screenWhite,
  },
  primaryBtn: {
    height: metrics.buttonHeight,
    backgroundColor: colors.royalBlue,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { ...typography.button, color: '#FFFFFF' },
  successBanner: {
    marginTop: 16,
    padding: 14,
    borderRadius: metrics.controlRadius,
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  successText: { fontSize: 13, fontWeight: '500', color: colors.success },
  backLinkBtn: { marginTop: 24, alignItems: 'center' },
  backLinkText: { fontSize: 13, fontWeight: '500', color: colors.brightBlue },
});
