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
import { Link, useRouter } from 'expo-router';
import { colors, typography, metrics } from '../../src/theme/tokens.js';

export default function MobileLoginScreen() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSignIn = () => {
    // Wired to auth API in Phase 2
    console.log('Mobile login:', { identifier, rememberMe });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand Header */}
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoBadgeText}>GS</Text>
          </View>
          <View>
            <Text style={styles.brandTitle}>GARMENT SUITE</Text>
            <Text style={styles.brandSubtitle}>DESIGN SYSTEM V2</Text>
          </View>
        </View>

        <Text style={[typography.pageTitle, styles.heading]}>Welcome back</Text>
        <Text style={[typography.body, styles.subheading]}>
          Sign in to manage your inventory, sales, and billing
        </Text>

        {/* Email / Mobile */}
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

        {/* Password */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.muted}
              secureTextEntry={!showPassword}
              style={[styles.input, styles.passwordInput]}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeBtn}
              hitSlop={8}
            >
              <Text style={styles.eyeText}>{showPassword ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Remember & Forgot */}
        <View style={styles.rowBetween}>
          <TouchableOpacity
            onPress={() => setRememberMe((prev) => !prev)}
            style={styles.checkboxRow}
          >
            <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
              {rememberMe && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.rememberText}>Remember me</Text>
          </TouchableOpacity>

          <Link href="/(auth)/forgot-password" asChild>
            <TouchableOpacity>
              <Text style={styles.linkText}>Forgot password?</Text>
            </TouchableOpacity>
          </Link>
        </View>

        {/* Sign In */}
        <TouchableOpacity style={styles.primaryBtn} onPress={handleSignIn} activeOpacity={0.85}>
          <Text style={styles.primaryBtnText}>Sign In</Text>
        </TouchableOpacity>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Or continue with</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={styles.googleBtn} activeOpacity={0.85}>
          <Text style={styles.googleBtnText}>G  Sign in with Google</Text>
        </TouchableOpacity>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Don&apos;t have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.linkText}>Create an account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenWhite },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 56, paddingBottom: 32 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 28 },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.primaryNavy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  brandTitle: { fontSize: 15, fontWeight: '700', color: colors.primaryNavy, letterSpacing: 0.5 },
  brandSubtitle: { fontSize: 10, fontWeight: '500', color: colors.muted, letterSpacing: 0.8 },
  heading: { textAlign: 'center' },
  subheading: { textAlign: 'center', marginTop: 6, marginBottom: 24 },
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
  passwordWrap: { position: 'relative', justifyContent: 'center' },
  passwordInput: { paddingRight: 60 },
  eyeBtn: { position: 'absolute', right: 14 },
  eyeText: { fontSize: 12, fontWeight: '600', color: colors.muted },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.royalBlue, borderColor: colors.royalBlue },
  checkmark: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  rememberText: { fontSize: 13, color: colors.body },
  linkText: { fontSize: 13, fontWeight: '500', color: colors.brightBlue },
  primaryBtn: {
    height: metrics.buttonHeight,
    backgroundColor: colors.royalBlue,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { ...typography.button, color: '#FFFFFF' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { marginHorizontal: 12, fontSize: 12, color: colors.muted },
  googleBtn: {
    height: metrics.buttonHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: metrics.controlRadius,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.screenWhite,
  },
  googleBtnText: { fontSize: 14, fontWeight: '500', color: colors.heading },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  footerText: { fontSize: 13, color: colors.body },
});
