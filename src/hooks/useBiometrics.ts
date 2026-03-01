import { useState, useEffect, useCallback } from 'react';
import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';

const rnBiometrics = new ReactNativeBiometrics({ allowDeviceCredentials: true });

export type BiometryType = 'FaceID' | 'TouchID' | 'Biometrics' | null;

interface BiometricsState {
  isAvailable: boolean;
  biometryType: BiometryType;
  isChecking: boolean;
}

interface AuthResult {
  success: boolean;
  error?: string;
}

export function useBiometrics() {
  const [state, setState] = useState<BiometricsState>({
    isAvailable: false,
    biometryType: null,
    isChecking: true,
  });

  useEffect(() => {
    checkAvailability();
  }, []);

  async function checkAvailability() {
    try {
      const { available, biometryType } = await rnBiometrics.isSensorAvailable();
      setState({
        isAvailable: available,
        biometryType: available ? (biometryType as BiometryType) : null,
        isChecking: false,
      });
    } catch {
      setState({ isAvailable: false, biometryType: null, isChecking: false });
    }
  }

  const authenticate = useCallback(
    async (promptMessage: string): Promise<AuthResult> => {
      if (!state.isAvailable) {
        return { success: false, error: 'Biometrics not available on this device' };
      }
      try {
        const result = await rnBiometrics.simplePrompt({ promptMessage });
        return { success: result.success };
      } catch (err: any) {
        // User cancelled or hardware error
        const msg: string = err?.message ?? 'Authentication failed';
        return { success: false, error: msg };
      }
    },
    [state.isAvailable],
  );

  /** Human-readable label: Face ID / Touch ID / Biometrics */
  const biometryLabel = (): string => {
    switch (state.biometryType) {
      case BiometryTypes.FaceID:
        return 'Face ID';
      case BiometryTypes.TouchID:
        return 'Touch ID';
      case BiometryTypes.Biometrics:
        return 'Fingerprint';
      default:
        return 'Biometrics';
    }
  };

  return {
    ...state,
    authenticate,
    biometryLabel,
  };
}
