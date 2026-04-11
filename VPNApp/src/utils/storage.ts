/**
 * ShieldVPN - Secure Storage Utility
 * Uses Expo SecureStore for sensitive data and AsyncStorage for non-sensitive data
 */

import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─────────────────────────────────────────────
// Secure Storage (for sensitive data)
// Backed by iOS Keychain / Android Keystore
// ─────────────────────────────────────────────

export const SecureStorage = {
  /**
   * Store a sensitive value (tokens, keys, credentials)
   */
  set: async (key: string, value: string): Promise<void> => {
    try {
      await SecureStore.setItemAsync(key, value, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    } catch (error) {
      console.error(`SecureStorage.set failed for key "${key}":`, error);
      throw error;
    }
  },

  /**
   * Retrieve a sensitive value
   */
  get: async (key: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error(`SecureStorage.get failed for key "${key}":`, error);
      return null;
    }
  },

  /**
   * Delete a sensitive value
   */
  delete: async (key: string): Promise<void> => {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error(`SecureStorage.delete failed for key "${key}":`, error);
    }
  },

  /**
   * Store a JSON object securely
   */
  setObject: async (key: string, value: object): Promise<void> => {
    await SecureStorage.set(key, JSON.stringify(value));
  },

  /**
   * Retrieve a JSON object securely
   */
  getObject: async <T>(key: string): Promise<T | null> => {
    const raw = await SecureStorage.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
};

// ─────────────────────────────────────────────
// App Storage (for non-sensitive preferences)
// ─────────────────────────────────────────────

export const AppStorage = {
  /**
   * Store a value
   */
  set: async (key: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error(`AppStorage.set failed for key "${key}":`, error);
    }
  },

  /**
   * Retrieve a value
   */
  get: async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`AppStorage.get failed for key "${key}":`, error);
      return null;
    }
  },

  /**
   * Delete a value
   */
  delete: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`AppStorage.delete failed for key "${key}":`, error);
    }
  },

  /**
   * Store a JSON object
   */
  setObject: async (key: string, value: object): Promise<void> => {
    await AppStorage.set(key, JSON.stringify(value));
  },

  /**
   * Retrieve a JSON object
   */
  getObject: async <T>(key: string): Promise<T | null> => {
    const raw = await AppStorage.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  /**
   * Clear all app storage (used on logout)
   */
  clearAll: async (): Promise<void> => {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('AppStorage.clearAll failed:', error);
    }
  },
};
