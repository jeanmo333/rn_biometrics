import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BiometryTypes } from 'react-native-biometrics';
import { useBiometrics } from '../hooks/useBiometrics';
import { Colors } from '../constants/colors';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentConfirm'>;
type Status = 'idle' | 'loading' | 'success' | 'failed';

export default function PaymentConfirmScreen({ navigation, route }: Props) {
  const { amount, recipient, currency = 'USD' } = route.params;
  const { isAvailable, biometryType, isChecking, authenticate, biometryLabel } =
    useBiometrics();

  const [status, setStatus] = useState<Status>('idle');
  const hasTriedBio = useRef(false);

  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency;

  const handleSuccess = useCallback(() => {
    setStatus('success');
    setTimeout(() => navigation.goBack(), 2200);
  }, [navigation]);

  const tryBiometrics = useCallback(async () => {
    if (!isAvailable || hasTriedBio.current) return;
    hasTriedBio.current = true;
    setStatus('loading');
    // allowDeviceCredentials: true → OS shows device PIN/passcode as fallback
    const result = await authenticate(
      `Confirm payment of ${currencySymbol}${amount} to ${recipient}`,
    );
    if (result.success) {
      handleSuccess();
    } else {
      setStatus('failed');
    }
  }, [isAvailable, authenticate, amount, recipient, currencySymbol, handleSuccess]);

  useEffect(() => {
    if (!isChecking && isAvailable) {
      tryBiometrics();
    }
  }, [isChecking, isAvailable, tryBiometrics]);

  const biometricSource =
    biometryType === BiometryTypes.TouchID || biometryType === BiometryTypes.Biometrics
      ? require('../assets/huella.png')
      : require('../assets/id-facial.png');

  // ── Success state ────────────────────────────────────────────────────────────────────────────
  if (status === 'success') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.successContainer}>
          <View style={styles.successBadge}>
            <Text style={styles.successIcon}>✅</Text>
          </View>
          <Text style={styles.successTitle}>Payment confirmed!</Text>
          <Text style={styles.successSub}>
            {currencySymbol}{amount} sent to {recipient}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Normal state ─────────────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.closeBtnText}>✕</Text>
      </TouchableOpacity>

      <View style={styles.container}>
        {/* Payment summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>You are sending</Text>
          <Text style={styles.summaryAmount}>
            {currencySymbol}{amount}
          </Text>
          <View style={styles.summaryDivider} />
          <Text style={styles.summaryRecipient}>to {recipient}</Text>
        </View>

        <Text style={styles.authTitle}>
          Confirm with {biometryLabel() || 'Biometrics'}
        </Text>

        {isChecking ? (
          <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 32 }} />
        ) : !isAvailable ? (
          <Text style={styles.errorText}>
            Biometrics / device lock not available. Please check your device settings.
          </Text>
        ) : (
          <View style={styles.bioContainer}>
            <TouchableOpacity
              style={[
                styles.biometricBtn,
                status === 'failed' && styles.biometricBtnError,
              ]}
              onPress={() => {
                hasTriedBio.current = false;
                setStatus('idle');
                tryBiometrics();
              }}
              disabled={status === 'loading'}
              activeOpacity={0.75}>
              {status === 'loading' ? (
                <ActivityIndicator color={Colors.primary} size="large" />
              ) : (
                <>
                  <Image
                    source={biometricSource}
                    style={styles.biometricIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.biometricLabel}>
                    {status === 'failed' ? 'Try again' : `Use ${biometryLabel()}`}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {status === 'failed' && (
              <Text style={styles.errorText}>Authentication failed. Tap to retry.</Text>
            )}

            <Text style={styles.hint}>
              If biometrics fail, your device will ask for your PIN / passcode
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  closeBtn: {
    alignSelf: 'flex-end',
    margin: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: { fontSize: 16, color: Colors.textSecondary, fontWeight: '600' },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryLabel: { fontSize: 13, color: Colors.textSecondary },
  summaryAmount: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -1,
    marginTop: 6,
  },
  summaryDivider: {
    width: '60%',
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 14,
  },
  summaryRecipient: { fontSize: 16, color: Colors.textSecondary, fontWeight: '500' },
  authTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 28,
  },
  bioContainer: { alignItems: 'center', width: '100%' },
  biometricBtn: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 4,
  },
  biometricBtnError: { borderColor: Colors.danger, shadowColor: Colors.danger },
  biometricIcon: { width: 64, height: 64 },
  biometricLabel: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  errorText: {
    color: Colors.danger,
    fontSize: 13,
    marginTop: 14,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  hint: {
    fontSize: 12,
    color: Colors.textDisabled,
    textAlign: 'center',
    marginTop: 24,
    paddingHorizontal: 32,
    lineHeight: 18,
  },
  // Success
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  successBadge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.success + '1A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  successIcon: { fontSize: 60 },
  successTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  successSub: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center' },
});
