import React, { useRef, useState, useCallback } from 'react';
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

// ── Configurable ──────────────────────────────────────────────────────────────
const USER_NAME = 'Moril Jean';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { isAvailable, biometryType, isChecking, authenticate } = useBiometrics();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const hasTriedBio = useRef(false);

  const handleSuccess = useCallback(() => {
    navigation.replace('Home');
  }, [navigation]);

  const handleContinue = useCallback(async () => {
    if (!isAvailable || isLoading) return;
    hasTriedBio.current = false;
    setIsLoading(true);
    setErrorMsg('');
    const result = await authenticate('Use your face or Face ID to unlock the app');
    setIsLoading(false);
    if (result.success) {
      handleSuccess();
    } else {
      // user cancelled or failed — just reset so they can tap again
      setErrorMsg(result.error?.includes('cancel') ? '' : (result.error ?? ''));
    }
  }, [isAvailable, isLoading, authenticate, handleSuccess]);

  const subtitle =
    biometryType === BiometryTypes.TouchID
      ? 'Use your fingerprint or Touch ID to unlock the app'
      : biometryType === BiometryTypes.Biometrics
      ? 'Use your fingerprint to unlock the app'
      : 'Use your face or Face ID to unlock the app';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>

        {/* ── Top: icon + text ── */}
        <View style={styles.topSection}>
          <Image
            source={
              biometryType === BiometryTypes.TouchID ||
              biometryType === BiometryTypes.Biometrics
                ? require('../assets/huella.png')
                : require('../assets/id-facial.png')
            }
            style={styles.biometricImage}
            resizeMode="contain"
          />

          <Text style={styles.userName}>{USER_NAME}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          {errorMsg ? (
            <Text style={styles.errorText}>{errorMsg}</Text>
          ) : null}
        </View>

        {/* ── Bottom: Continue button ── */}
        <View style={styles.bottomSection}>
          {isChecking ? (
            <ActivityIndicator size="large" color={Colors.primary} />
          ) : !isAvailable ? (
            <Text style={styles.unavailableText}>
              Biometrics not available. Set up Face ID, Touch ID or a device PIN in Settings.
            </Text>
          ) : (
            <TouchableOpacity
              style={[styles.continueBtn, isLoading && styles.continueBtnLoading]}
              onPress={handleContinue}
              disabled={isLoading}
              activeOpacity={0.85}>
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.continueBtnText}>Continue</Text>
              )}
            </TouchableOpacity>
          )}
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  container: {
    flex: 1,
    paddingHorizontal: 32,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },

  // ── Top ──────────────────────────────────────────────────────────────────
  topSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },

  biometricImage: {
    width: 120,
    height: 120,
    marginBottom: 8,
  },

  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },

  // ── Bottom ────────────────────────────────────────────────────────────────
  bottomSection: {
    paddingTop: 16,
  },
  continueBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  continueBtnLoading: { opacity: 0.7 },
  continueBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  unavailableText: {
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
