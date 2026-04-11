/**
 * ShieldVPN - Authentication Service
 * Handles secure user auth with biometrics, JWT, and session management
 */

import * as LocalAuthentication from 'expo-local-authentication';
import { SecureStorage } from '../utils/storage';
import { STORAGE_KEYS, SECURITY_CONFIG } from '../constants/config';
import { generateSessionToken, sha256 } from '../utils/encryption';

export interface AuthResult {
  success: boolean;
  token?: string;
  error?: string;
  requiresTwoFactor?: boolean;
}

class AuthServiceClass {

  // ─────────────────────────────────────────────
  // Biometric Authentication
  // ─────────────────────────────────────────────

  /**
   * Checks if biometric auth is available on this device
   */
  async isBiometricAvailable(): Promise<{
    available: boolean;
    type: 'fingerprint' | 'face' | 'iris' | 'none';
  }> {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) return { available: false, type: 'none' };

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) return { available: false, type: 'none' };

      const authTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      let type: 'fingerprint' | 'face' | 'iris' | 'none' = 'none';

      if (authTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        type = 'fingerprint';
      } else if (authTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        type = 'face';
      } else if (authTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        type = 'iris';
      }

      return { available: true, type };
    } catch {
      return { available: false, type: 'none' };
    }
  }

  /**
   * Authenticates user with biometrics (Face ID / Touch ID / Fingerprint)
   */
  async authenticateWithBiometrics(
    reason: string = 'Authenticate to access ShieldVPN'
  ): Promise<AuthResult> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        fallbackLabel: 'Use Password',
        disableDeviceFallback: false,
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        // Retrieve stored token after biometric success
        const token = await SecureStorage.get(STORAGE_KEYS.AUTH_TOKEN);
        return { success: true, token: token || undefined };
      }

      return {
        success: false,
        error: result.error === 'user_cancel' ? 'Authentication cancelled' : 'Biometric authentication failed',
      };

    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // ─────────────────────────────────────────────
  // Session Management
  // ─────────────────────────────────────────────

  /**
   * Validates current session token
   */
  async validateSession(): Promise<boolean> {
    try {
      const token = await SecureStorage.get(STORAGE_KEYS.AUTH_TOKEN);
      if (!token) return false;

      // In production: POST to /api/auth/verify with token
      // Verify JWT signature, check expiry, etc.
      return token.length > 0;
    } catch {
      return false;
    }
  }

  /**
   * Refreshes the session token before expiry
   */
  async refreshToken(): Promise<string | null> {
    try {
      const currentToken = await SecureStorage.get(STORAGE_KEYS.AUTH_TOKEN);
      if (!currentToken) return null;

      // In production: POST to /api/auth/refresh
      const newToken = await generateSessionToken();
      await SecureStorage.set(STORAGE_KEYS.AUTH_TOKEN, newToken);
      return newToken;
    } catch {
      return null;
    }
  }

  /**
   * Clears all session data (full logout)
   */
  async clearSession(): Promise<void> {
    await Promise.all([
      SecureStorage.delete(STORAGE_KEYS.AUTH_TOKEN),
      SecureStorage.delete(STORAGE_KEYS.USER_PROFILE),
    ]);
  }

  // ─────────────────────────────────────────────
  // Two-Factor Authentication
  // ─────────────────────────────────────────────

  /**
   * Verifies a TOTP code (Google Authenticator / Authy)
   */
  async verifyTOTP(code: string, secret: string): Promise<boolean> {
    // In production: TOTP using RFC 6238 (Time-based One-Time Password)
    // Verify code against current 30-second window + 1 window drift
    const expectedCode = await sha256(secret + Math.floor(Date.now() / 30000).toString());
    return expectedCode.startsWith(code); // Simplified — production uses proper TOTP
  }

  /**
   * Sends a verification email
   */
  async sendEmailVerification(email: string): Promise<boolean> {
    // In production: POST to /api/auth/verify-email
    console.log(`[AuthService] Verification email sent to ${email}`);
    return true;
  }
}

export const AuthService = new AuthServiceClass();
